import { Router, Response } from "express";
import { prisma } from "../config/prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();

// GET /api/matches - Get all matches
router.get("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  const userId = req.userId!;

  const matches = await prisma.match.findMany({
    where: {
      OR: [{ user1Id: userId }, { user2Id: userId }],
    },
    include: {
      user1: { select: { id: true, displayName: true, photos: true, bio: true } },
      user2: { select: { id: true, displayName: true, photos: true, bio: true } },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const result = matches.map((match) => {
    const otherUser = match.user1Id === userId ? match.user2 : match.user1;
    return {
      id: match.id,
      user1Id: match.user1Id,
      user2Id: match.user2Id,
      compatibilityScore: match.compatibilityScore,
      sharedArtists: match.sharedArtists,
      sharedGenres: match.sharedGenres,
      createdAt: match.createdAt,
      otherUser,
      lastMessage: match.messages[0] || null,
    };
  });

  res.json({ success: true, data: result });
});

// GET /api/matches/:id - Get match details
router.get("/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
  const userId = req.userId!;

  const matchId = req.params.id as string;
  const match = await prisma.match.findFirst({
    where: {
      id: matchId,
      OR: [{ user1Id: userId }, { user2Id: userId }],
    },
    include: {
      user1: { include: { musicProfile: true } },
      user2: { include: { musicProfile: true } },
    },
  });

  if (!match) {
    res.status(404).json({ success: false, error: "Match not found" });
    return;
  }

  res.json({ success: true, data: match });
});

export default router;
