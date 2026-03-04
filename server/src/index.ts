import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import { env } from "./config/env";
import { setupSocketHandlers } from "./socket/chat";

import authRoutes from "./routes/auth";
import userRoutes from "./routes/users";
import musicRoutes from "./routes/music";
import discoverRoutes from "./routes/discover";
import matchRoutes from "./routes/matches";
import messageRoutes from "./routes/messages";

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: env.clientUrl,
    methods: ["GET", "POST"],
  },
});

// Make io accessible to routes
app.set("io", io);

// Middleware
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json());

// Routes
app.use("/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/music", musicRoutes);
app.use("/api/discover", discoverRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/messages", messageRoutes);

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Socket.io
setupSocketHandlers(io);

httpServer.listen(env.port, () => {
  console.log(`Server running on ${env.serverUrl}`);
});
