export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  limit: number;
}

export interface DiscoverCard {
  user: {
    id: string;
    displayName: string;
    bio: string | null;
    photos: string[];
    age: number | null;
    location: string | null;
  };
  topArtists: { id: string; name: string; imageUrl: string | null }[];
  topGenres: string[];
  compatibilityScore: number;
  sharedSummary: string;
}
