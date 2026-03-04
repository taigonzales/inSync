import type { User } from "./user";
import type { SpotifyArtist } from "./music";

export interface Match {
  id: string;
  user1Id: string;
  user2Id: string;
  compatibilityScore: number;
  sharedArtists: SpotifyArtist[];
  sharedGenres: string[];
  createdAt: Date;
}

export interface MatchWithUser extends Match {
  otherUser: User;
  lastMessage: Message | null;
}

export type SwipeDirection = "like" | "pass";

export interface Swipe {
  id: string;
  swiperId: string;
  swipedId: string;
  direction: SwipeDirection;
  createdAt: Date;
}

export interface SwipeInput {
  swipedId: string;
  direction: SwipeDirection;
}

import type { Message } from "./message";
