export interface User {
  id: string;
  spotifyId: string;
  email: string;
  displayName: string;
  bio: string | null;
  photos: string[];
  age: number | null;
  location: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile extends User {
  musicProfile: MusicProfile | null;
}

export interface UpdateUserInput {
  displayName?: string;
  bio?: string;
  photos?: string[];
  age?: number;
  location?: string;
}

import type { MusicProfile } from "./music";
