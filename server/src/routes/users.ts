import { Router, Response } from "express";
import { prisma } from "../config/prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();

// GET /api/users/me - Get current user profile
router.get("/me", authMiddleware, async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    include: { musicProfile: true },
  });

  if (!user) {
    res.status(404).json({ success: false, error: "User not found" });
    return;
  }

  res.json({ success: true, data: user });
});

// PUT /api/users/me - Update profile
router.put("/me", authMiddleware, async (req: AuthRequest, res: Response) => {
  const { displayName, bio, photos, age, location } = req.body;

  const user = await prisma.user.update({
    where: { id: req.userId },
    data: {
      ...(displayName !== undefined && { displayName }),
      ...(bio !== undefined && { bio }),
      ...(photos !== undefined && { photos }),
      ...(age !== undefined && { age }),
      ...(location !== undefined && { location }),
    },
  });

  res.json({ success: true, data: user });
});

// GET /api/users/:id - Get user public profile
router.get("/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const user = await prisma.user.findUnique({
    where: { id },
    include: { musicProfile: true },
  });

  if (!user) {
    res.status(404).json({ success: false, error: "User not found" });
    return;
  }

  // Strip sensitive fields
  const { email, spotifyId, ...publicProfile } = user;
  res.json({ success: true, data: publicProfile });
});

export default router;
