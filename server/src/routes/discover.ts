import { Router, Response } from "express";
import { prisma } from "../config/prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { calculateCompatibility } from "../services/compatibility";
import type { SpotifyArtist, SpotifyTrack, AudioFeatureAverages } from "@insync/shared";

const router = Router();

// GET /api/discover - Get discovery feed of potential matches
router.get("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  const userId = req.userId!;

  // Get users already swiped on
  const existingSwipes = await prisma.swipe.findMany({
    where: { swiperId: userId },
    select: { swipedId: true },
  });
  const swipedIds = new Set(existingSwipes.map((s) => s.swipedId));

  // Get potential matches (users not yet swiped on, with music profiles)
  const candidates = await prisma.user.findMany({
    where: {
      id: { not: userId },
      musicProfile: { isNot: null },
    },
    include: { musicProfile: true },
    take: 50,
  });

  const myProfile = await prisma.musicProfile.findUnique({
    where: { userId },
  });

  if (!myProfile) {
    res.json({ success: true, data: [] });
    return;
  }

  const myData = {
    topArtists: myProfile.topArtists as unknown as SpotifyArtist[],
    topTracks: myProfile.topTracks as unknown as SpotifyTrack[],
    topGenres: myProfile.topGenres,
    audioFeatureAverages: myProfile.audioFeatureAverages as unknown as AudioFeatureAverages | null,
  };

  const feed = candidates
    .filter((c) => !swipedIds.has(c.id))
    .map((candidate) => {
      const profile = candidate.musicProfile!;
      const theirData = {
        topArtists: profile.topArtists as unknown as SpotifyArtist[],
        topTracks: profile.topTracks as unknown as SpotifyTrack[],
        topGenres: profile.topGenres,
        audioFeatureAverages: profile.audioFeatureAverages as unknown as AudioFeatureAverages | null,
      };

      const compat = calculateCompatibility(myData, theirData);

      const sharedSummary = buildSharedSummary(compat.sharedArtists, compat.sharedGenres);

      return {
        user: {
          id: candidate.id,
          displayName: candidate.displayName,
          bio: candidate.bio,
          photos: candidate.photos,
          age: candidate.age,
          location: candidate.location,
        },
        topArtists: theirData.topArtists.slice(0, 3).map((a) => ({
          id: a.id,
          name: a.name,
          imageUrl: a.imageUrl,
        })),
        topGenres: theirData.topGenres.slice(0, 5),
        compatibilityScore: compat.score,
        sharedSummary,
      };
    })
    .sort((a, b) => b.compatibilityScore - a.compatibilityScore);

  res.json({ success: true, data: feed });
});

// POST /api/discover/swipe - Record a like or pass
router.post("/swipe", authMiddleware, async (req: AuthRequest, res: Response) => {
  const userId = req.userId!;
  const { swipedId, direction } = req.body;

  if (!swipedId || !["like", "pass"].includes(direction)) {
    res.status(400).json({ success: false, error: "Invalid swipe data" });
    return;
  }

  // Record swipe
  await prisma.swipe.upsert({
    where: { swiperId_swipedId: { swiperId: userId, swipedId } },
    update: { direction },
    create: { swiperId: userId, swipedId, direction },
  });

  // Check for mutual like
  if (direction === "like") {
    const reciprocal = await prisma.swipe.findUnique({
      where: {
        swiperId_swipedId: { swiperId: swipedId, swipedId: userId },
      },
    });

    if (reciprocal?.direction === "like") {
      // Create match
      const [myProfile, theirProfile] = await Promise.all([
        prisma.musicProfile.findUnique({ where: { userId } }),
        prisma.musicProfile.findUnique({ where: { userId: swipedId } }),
      ]);

      let compatibilityScore = 0;
      let sharedArtists: SpotifyArtist[] = [];
      let sharedGenres: string[] = [];

      if (myProfile && theirProfile) {
        const compat = calculateCompatibility(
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
        compatibilityScore = compat.score;
        sharedArtists = compat.sharedArtists;
        sharedGenres = compat.sharedGenres;
      }

      const [user1Id, user2Id] = [userId, swipedId].sort();

      const match = await prisma.match.create({
        data: {
          user1Id,
          user2Id,
          compatibilityScore,
          sharedArtists: JSON.parse(JSON.stringify(sharedArtists)),
          sharedGenres,
        },
      });

      res.json({ success: true, data: { matched: true, match } });
      return;
    }
  }

  res.json({ success: true, data: { matched: false } });
});

function buildSharedSummary(sharedArtists: SpotifyArtist[], sharedGenres: string[]): string {
  const parts: string[] = [];

  if (sharedArtists.length > 0) {
    const artistNames = sharedArtists.slice(0, 2).map((a) => a.name);
    parts.push(`You both love ${artistNames.join(" and ")}`);
  }

  if (sharedGenres.length > 0 && parts.length === 0) {
    parts.push(`You both enjoy ${sharedGenres.slice(0, 2).join(" and ")}`);
  }

  return parts.join(". ") || "Check out their music taste!";
}

export default router;
