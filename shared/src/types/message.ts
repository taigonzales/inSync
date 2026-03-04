export type MessageType = "text" | "song" | "playlist";

export interface Message {
  id: string;
  matchId: string;
  senderId: string;
  content: string;
  messageType: MessageType;
  spotifyUri: string | null;
  readAt: Date | null;
  createdAt: Date;
}

export interface SendMessageInput {
  content: string;
  messageType: MessageType;
  spotifyUri?: string;
}
