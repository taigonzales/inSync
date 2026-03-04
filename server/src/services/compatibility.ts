import type { AudioFeatureAverages, CompatibilityResult, SpotifyArtist, SpotifyTrack } from "@insync/shared";

const WEIGHTS = {
  sharedArtists: 0.3,
  sharedGenres: 0.25,
  audioFeatureSimilarity: 0.25,
  sharedTracks: 0.2,
};

export function calculateCompatibility(
  userA: {
    topArtists: SpotifyArtist[];
    topTracks: SpotifyTrack[];
    topGenres: string[];
    audioFeatureAverages: AudioFeatureAverages | null;
  },
  userB: {
    topArtists: SpotifyArtist[];
    topTracks: SpotifyTrack[];
    topGenres: string[];
    audioFeatureAverages: AudioFeatureAverages | null;
  }
): CompatibilityResult {
  const sharedArtists = findSharedArtists(userA.topArtists, userB.topArtists);
  const sharedGenres = findSharedGenres(userA.topGenres, userB.topGenres);
  const sharedTracks = findSharedTracks(userA.topTracks, userB.topTracks);

  const sharedArtistsScore = calculateArtistScore(sharedArtists.length, userA.topArtists.length, userB.topArtists.length);
  const sharedGenresScore = calculateGenreScore(sharedGenres.length, userA.topGenres.length, userB.topGenres.length);
  const audioFeatureSimilarityScore = calculateAudioFeatureScore(userA.audioFeatureAverages, userB.audioFeatureAverages);
  const sharedTracksScore = calculateTrackScore(sharedTracks.length, userA.topTracks.length, userB.topTracks.length);

  const score = Math.round(
    sharedArtistsScore * WEIGHTS.sharedArtists * 100 +
    sharedGenresScore * WEIGHTS.sharedGenres * 100 +
    audioFeatureSimilarityScore * WEIGHTS.audioFeatureSimilarity * 100 +
    sharedTracksScore * WEIGHTS.sharedTracks * 100
  );

  return {
    score: Math.min(100, Math.max(0, score)),
    sharedArtists,
    sharedGenres,
    sharedTracks,
    breakdown: {
      sharedArtistsScore: Math.round(sharedArtistsScore * 100),
      sharedGenresScore: Math.round(sharedGenresScore * 100),
      audioFeatureSimilarityScore: Math.round(audioFeatureSimilarityScore * 100),
      sharedTracksScore: Math.round(sharedTracksScore * 100),
    },
  };
}

function findSharedArtists(a: SpotifyArtist[], b: SpotifyArtist[]): SpotifyArtist[] {
  const bIds = new Set(b.map((artist) => artist.id));
  return a.filter((artist) => bIds.has(artist.id));
}

function findSharedGenres(a: string[], b: string[]): string[] {
  const bSet = new Set(b);
  return a.filter((genre) => bSet.has(genre));
}

function findSharedTracks(a: SpotifyTrack[], b: SpotifyTrack[]): SpotifyTrack[] {
  const bIds = new Set(b.map((track) => track.id));
  return a.filter((track) => bIds.has(track.id));
}

function calculateArtistScore(shared: number, totalA: number, totalB: number): number {
  const maxPossible = Math.min(totalA, totalB);
  if (maxPossible === 0) return 0;
  return Math.min(1, (shared / maxPossible) * 3);
}

function calculateGenreScore(shared: number, totalA: number, totalB: number): number {
  const maxPossible = Math.min(totalA, totalB);
  if (maxPossible === 0) return 0;
  return Math.min(1, (shared / maxPossible) * 2);
}

function calculateTrackScore(shared: number, totalA: number, totalB: number): number {
  const maxPossible = Math.min(totalA, totalB);
  if (maxPossible === 0) return 0;
  return Math.min(1, (shared / maxPossible) * 5);
}

function calculateAudioFeatureScore(
  a: AudioFeatureAverages | null,
  b: AudioFeatureAverages | null
): number {
  if (!a || !b) return 0.5;

  const features: (keyof AudioFeatureAverages)[] = [
    "energy",
    "danceability",
    "valence",
    "acousticness",
    "instrumentalness",
  ];

  let totalDiff = 0;
  for (const feature of features) {
    totalDiff += Math.abs(a[feature] - b[feature]);
  }

  const avgDiff = totalDiff / features.length;
  return 1 - avgDiff;
}
