import { Router, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { prisma } from "../config/prisma";
import {
  createSpotifyClient,
  SPOTIFY_SCOPES,
  fetchTopArtists,
  fetchTopTracks,
  fetchAudioFeatures,
  extractGenres,
} from "../services/spotify";

const router = Router();

// GET /auth/spotify - Redirect to Spotify OAuth
router.get("/spotify", (_req: Request, res: Response) => {
  const client = createSpotifyClient();
  const authorizeUrl = client.createAuthorizeURL(SPOTIFY_SCOPES, "state");
  res.redirect(authorizeUrl);
});

// GET /auth/callback - Handle Spotify OAuth callback
router.get("/callback", async (req: Request, res: Response) => {
  const { code } = req.query;

  if (!code || typeof code !== "string") {
    res.redirect(`${env.clientUrl}/login?error=no_code`);
    return;
  }

  try {
    const client = createSpotifyClient();
    const tokenData = await client.authorizationCodeGrant(code);

    client.setAccessToken(tokenData.body.access_token);
    client.setRefreshToken(tokenData.body.refresh_token);

    // Fetch Spotify profile
    const profile = await client.getMe();
    const spotifyUser = profile.body;

    // Upsert user
    const user = await prisma.user.upsert({
      where: { spotifyId: spotifyUser.id },
      update: {
        email: spotifyUser.email || "",
        displayName: spotifyUser.display_name || spotifyUser.id,
        photos: spotifyUser.images?.map((img) => img.url) || [],
      },
      create: {
        spotifyId: spotifyUser.id,
        email: spotifyUser.email || "",
        displayName: spotifyUser.display_name || spotifyUser.id,
        photos: spotifyUser.images?.map((img) => img.url) || [],
      },
    });

    // Sync music data in background
    syncMusicProfile(client, user.id).catch(console.error);

    // Generate JWT
    const token = jwt.sign({ userId: user.id }, env.jwtSecret, {
      expiresIn: "7d",
    });

    res.redirect(`${env.clientUrl}/auth/callback?token=${token}`);
  } catch (error) {
    console.error("Auth callback error:", error);
    res.redirect(`${env.clientUrl}/login?error=auth_failed`);
  }
});

// POST /auth/refresh - Refresh Spotify access token
router.post("/refresh", async (req: Request, res: Response) => {
  // TODO: Implement token refresh with stored refresh tokens
  res.json({ success: true, data: { message: "Token refresh not yet implemented" } });
});

// POST /auth/logout - Logout user
router.post("/logout", (_req: Request, res: Response) => {
  res.json({ success: true, data: { message: "Logged out" } });
});

async function syncMusicProfile(
  client: ReturnType<typeof createSpotifyClient>,
  userId: string
): Promise<void> {
  const [topArtists, topTracks] = await Promise.all([
    fetchTopArtists(client),
    fetchTopTracks(client),
  ]);

  const topGenres = extractGenres(topArtists);
  const trackIds = topTracks.map((t) => t.id);
  const audioFeatureAverages = await fetchAudioFeatures(client, trackIds);

  await prisma.musicProfile.upsert({
    where: { userId },
    update: {
      topArtists: JSON.parse(JSON.stringify(topArtists)),
      topTracks: JSON.parse(JSON.stringify(topTracks)),
      topGenres,
      audioFeatureAverages: audioFeatureAverages
        ? JSON.parse(JSON.stringify(audioFeatureAverages))
        : null,
      lastSyncedAt: new Date(),
    },
    create: {
      userId,
      topArtists: JSON.parse(JSON.stringify(topArtists)),
      topTracks: JSON.parse(JSON.stringify(topTracks)),
      topGenres,
      audioFeatureAverages: audioFeatureAverages
        ? JSON.parse(JSON.stringify(audioFeatureAverages))
        : null,
    },
  });
}

export default router;
