import type { Message } from "@insync/shared";

interface ChatMessageProps {
  message: Message;
  isOwn: boolean;
}

export default function ChatMessage({ message, isOwn }: ChatMessageProps) {
  return (
    <div className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-2`}>
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-2 ${
          isOwn
            ? "bg-primary-500 text-white rounded-br-sm"
            : "bg-gray-800 text-gray-100 rounded-bl-sm"
        }`}
      >
        {message.messageType === "song" && message.spotifyUri && (
          <div className="mb-1">
            <iframe
              src={`https://open.spotify.com/embed/track/${message.spotifyUri.split(":").pop()}`}
              width="100%"
              height="80"
              allow="encrypted-media"
              className="rounded-lg"
            />
          </div>
        )}
        <p className="text-sm">{message.content}</p>
        <span className="text-xs opacity-60 mt-1 block">
          {new Date(message.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
    </div>
  );
}
