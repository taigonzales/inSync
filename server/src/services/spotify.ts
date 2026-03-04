import SpotifyWebApi from "spotify-web-api-node";
import { env } from "../config/env";
import type { SpotifyArtist, SpotifyTrack, AudioFeatureAverages } from "@insync/shared";

export function createSpotifyClient(accessToken?: string): SpotifyWebApi {
  const client = new SpotifyWebApi({
    clientId: env.spotify.clientId,
    clientSecret: env.spotify.clientSecret,
    redirectUri: env.spotify.redirectUri,
  });

  if (accessToken) {
    client.setAccessToken(accessToken);
  }

  return client;
}

export const SPOTIFY_SCOPES = [
  "user-read-private",
  "user-read-email",
  "user-top-read",
  "user-library-read",
  "playlist-read-private",
];

export async function fetchTopArtists(
  client: SpotifyWebApi
): Promise<SpotifyArtist[]> {
  const [shortTerm, mediumTerm] = await Promise.all([
    client.getMyTopArtists({ time_range: "short_term", limit: 20 }),
    client.getMyTopArtists({ time_range: "medium_term", limit: 30 }),
  ]);

  const artistMap = new Map<string, SpotifyArtist>();

  for (const artist of [...shortTerm.body.items, ...mediumTerm.body.items]) {
    if (!artistMap.has(artist.id)) {
      artistMap.set(artist.id, {
        id: artist.id,
        name: artist.name,
        genres: artist.genres,
        imageUrl: artist.images?.[0]?.url || null,
      });
    }
  }

  return Array.from(artistMap.values());
}

export async function fetchTopTracks(
  client: SpotifyWebApi
): Promise<SpotifyTrack[]> {
  const [shortTerm, mediumTerm] = await Promise.all([
    client.getMyTopTracks({ time_range: "short_term", limit: 20 }),
    client.getMyTopTracks({ time_range: "medium_term", limit: 30 }),
  ]);

  const trackMap = new Map<string, SpotifyTrack>();

  for (const track of [...shortTerm.body.items, ...mediumTerm.body.items]) {
    if (!trackMap.has(track.id)) {
      trackMap.set(track.id, {
        id: track.id,
        name: track.name,
        artistName: track.artists[0]?.name || "Unknown",
        albumName: track.album.name,
        albumImageUrl: track.album.images?.[0]?.url || null,
        uri: track.uri,
      });
    }
  }

  return Array.from(trackMap.values());
}

export async function fetchAudioFeatures(
  client: SpotifyWebApi,
  trackIds: string[]
): Promise<AudioFeatureAverages | null> {
  if (trackIds.length === 0) return null;

  const batchSize = 100;
  const batches: string[][] = [];
  for (let i = 0; i < trackIds.length; i += batchSize) {
    batches.push(trackIds.slice(i, i + batchSize));
  }

  const allFeatures: SpotifyApi.AudioFeaturesObject[] = [];

  for (const batch of batches) {
    const response = await client.getAudioFeaturesForTracks(batch);
    allFeatures.push(
      ...response.body.audio_features.filter(
        (f): f is SpotifyApi.AudioFeaturesObject => f !== null
      )
    );
  }

  if (allFeatures.length === 0) return null;

  const sum = allFeatures.reduce(
    (acc, f) => ({
      energy: acc.energy + f.energy,
      danceability: acc.danceability + f.danceability,
      valence: acc.valence + f.valence,
      acousticness: acc.acousticness + f.acousticness,
      instrumentalness: acc.instrumentalness + f.instrumentalness,
      tempo: acc.tempo + f.tempo,
    }),
    { energy: 0, danceability: 0, valence: 0, acousticness: 0, instrumentalness: 0, tempo: 0 }
  );

  const count = allFeatures.length;

  return {
    energy: sum.energy / count,
    danceability: sum.danceability / count,
    valence: sum.valence / count,
    acousticness: sum.acousticness / count,
    instrumentalness: sum.instrumentalness / count,
    tempo: sum.tempo / count,
  };
}

export function extractGenres(artists: SpotifyArtist[]): string[] {
  const genreCount = new Map<string, number>();

  for (const artist of artists) {
    for (const genre of artist.genres) {
      genreCount.set(genre, (genreCount.get(genre) || 0) + 1);
    }
  }

  return Array.from(genreCount.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([genre]) => genre);
}
