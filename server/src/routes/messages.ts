import { Router, Response } from "express";
import { prisma } from "../config/prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();

// GET /api/messages/:matchId - Get messages for a match
router.get("/:matchId", authMiddleware, async (req: AuthRequest, res: Response) => {
  const userId = req.userId!;
  const matchId = req.params.matchId as string;

  // Verify user is part of this match
  const match = await prisma.match.findFirst({
    where: {
      id: matchId,
      OR: [{ user1Id: userId }, { user2Id: userId }],
    },
  });

  if (!match) {
    res.status(404).json({ success: false, error: "Match not found" });
    return;
  }

  const messages = await prisma.message.findMany({
    where: { matchId },
    orderBy: { createdAt: "asc" },
  });

  // Mark unread messages as read
  await prisma.message.updateMany({
    where: {
      matchId,
      senderId: { not: userId },
      readAt: null,
    },
    data: { readAt: new Date() },
  });

  res.json({ success: true, data: messages });
});

// POST /api/messages/:matchId - Send a message
router.post("/:matchId", authMiddleware, async (req: AuthRequest, res: Response) => {
  const userId = req.userId!;
  const matchId = req.params.matchId as string;

  // Verify user is part of this match
  const match = await prisma.match.findFirst({
    where: {
      id: matchId,
      OR: [{ user1Id: userId }, { user2Id: userId }],
    },
  });

  if (!match) {
    res.status(404).json({ success: false, error: "Match not found" });
    return;
  }

  const { content, messageType = "text", spotifyUri } = req.body;

  if (!content) {
    res.status(400).json({ success: false, error: "Message content is required" });
    return;
  }

  const message = await prisma.message.create({
    data: {
      matchId,
      senderId: userId,
      content,
      messageType,
      spotifyUri: spotifyUri || null,
    },
  });

  // Emit via Socket.io if available
  const io = req.app.get("io");
  if (io) {
    io.to(`match:${matchId}`).emit("message_received", message);
  }

  res.json({ success: true, data: message });
});

export default router;
