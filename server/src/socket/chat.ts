import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { prisma } from "../config/prisma";

export function setupSocketHandlers(io: Server): void {
  // Auth middleware for socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    try {
      const decoded = jwt.verify(token, env.jwtSecret) as { userId: string };
      socket.data.userId = decoded.userId;
      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket: Socket) => {
    const userId = socket.data.userId;
    console.log(`User connected: ${userId}`);

    // Join user's personal room
    socket.join(`user:${userId}`);

    // Join a match room for real-time chat
    socket.on("join_match", async (matchId: string) => {
      const match = await prisma.match.findFirst({
        where: {
          id: matchId,
          OR: [{ user1Id: userId }, { user2Id: userId }],
        },
      });

      if (match) {
        socket.join(`match:${matchId}`);
      }
    });

    // Handle sending messages via socket
    socket.on("send_message", async (data: {
      matchId: string;
      content: string;
      messageType?: string;
      spotifyUri?: string;
    }) => {
      const match = await prisma.match.findFirst({
        where: {
          id: data.matchId,
          OR: [{ user1Id: userId }, { user2Id: userId }],
        },
      });

      if (!match) return;

      const message = await prisma.message.create({
        data: {
          matchId: data.matchId,
          senderId: userId,
          content: data.content,
          messageType: data.messageType || "text",
          spotifyUri: data.spotifyUri || null,
        },
      });

      io.to(`match:${data.matchId}`).emit("message_received", message);
    });

    // Mark messages as read
    socket.on("mark_read", async (matchId: string) => {
      await prisma.message.updateMany({
        where: {
          matchId,
          senderId: { not: userId },
          readAt: null,
        },
        data: { readAt: new Date() },
      });

      io.to(`match:${matchId}`).emit("messages_read", { matchId, readBy: userId });
    });

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${userId}`);
    });
  });
}
