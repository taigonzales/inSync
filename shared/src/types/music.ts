export interface SpotifyArtist {
  id: string;
  name: string;
  genres: string[];
  imageUrl: string | null;
}

export interface SpotifyTrack {
  id: string;
  name: string;
  artistName: string;
  albumName: string;
  albumImageUrl: string | null;
  uri: string;
}

export interface AudioFeatureAverages {
  energy: number;
  danceability: number;
  valence: number;
  acousticness: number;
  instrumentalness: number;
  tempo: number;
}

export interface MusicProfile {
  id: string;
  userId: string;
  topArtists: SpotifyArtist[];
  topTracks: SpotifyTrack[];
  topGenres: string[];
  audioFeatureAverages: AudioFeatureAverages | null;
  lastSyncedAt: Date;
}

export interface CompatibilityResult {
  score: number;
  sharedArtists: SpotifyArtist[];
  sharedGenres: string[];
  sharedTracks: SpotifyTrack[];
  breakdown: {
    sharedArtistsScore: number;
    sharedGenresScore: number;
    audioFeatureSimilarityScore: number;
    sharedTracksScore: number;
  };
}
