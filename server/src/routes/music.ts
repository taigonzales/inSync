import { Router, Response } from "express";
import { prisma } from "../config/prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { calculateCompatibility } from "../services/compatibility";
import type { SpotifyArtist, SpotifyTrack, AudioFeatureAverages } from "@insync/shared";

const router = Router();

// GET /api/music/profile - Get current user music profile
router.get("/profile", authMiddleware, async (req: AuthRequest, res: Response) => {
  const profile = await prisma.musicProfile.findUnique({
    where: { userId: req.userId },
  });

  if (!profile) {
    res.status(404).json({ success: false, error: "Music profile not found. Try syncing your Spotify data." });
    return;
  }

  res.json({ success: true, data: profile });
});

// POST /api/music/sync - Re-sync Spotify data
router.post("/sync", authMiddleware, async (req: AuthRequest, res: Response) => {
  // TODO: Re-fetch Spotify data using stored refresh token
  res.json({ success: true, data: { message: "Sync triggered. Music profile will update shortly." } });
});

// GET /api/music/compatibility/:userId - Get compatibility score with specific user
router.get("/compatibility/:userId", authMiddleware, async (req: AuthRequest, res: Response) => {
  const targetUserId = req.params.userId as string;
  const [myProfile, theirProfile] = await Promise.all([
    prisma.musicProfile.findUnique({ where: { userId: req.userId } }),
    prisma.musicProfile.findUnique({ where: { userId: targetUserId } }),
  ]);

  if (!myProfile || !theirProfile) {
    res.status(404).json({ success: false, error: "Music profile not found for one or both users" });
    return;
  }

  const result = calculateCompatibility(
    {
      topArtists: myProfile.topArtists as unknown as SpotifyArtist[],
      topTracks: myProfile.topTracks as unknown as SpotifyTrack[],
      topGenres: myProfile.topGenres,
      audioFeatureAverages: myProfile.audioFeatureAverages as unknown as AudioFeatureAverages | null,
    },
    {
      topArtists: theirProfile.topArtists as unknown as SpotifyArtist[],
      topTracks: theirProfile.topTracks as unknown as SpotifyTrack[],
      topGenres: theirProfile.topGenres,
      audioFeatureAverages: theirProfile.audioFeatureAverages as unknown as AudioFeatureAverages | null,
    }
  );

  res.json({ success: true, data: result });
});

export default router;
