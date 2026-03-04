import type { DiscoverCard } from "@insync/shared";

interface MatchCardProps {
  card: DiscoverCard;
  onLike: () => void;
  onPass: () => void;
}

export default function MatchCard({ card, onLike, onPass }: MatchCardProps) {
  return (
    <div className="bg-gray-900 rounded-2xl overflow-hidden max-w-sm mx-auto shadow-xl">
      {/* Photo */}
      <div className="aspect-[3/4] bg-gray-800 relative">
        {card.user.photos[0] ? (
          <img
            src={card.user.photos[0]}
            alt={card.user.displayName}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl text-gray-600">
            {card.user.displayName[0]}
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
          <h2 className="text-2xl font-bold">
            {card.user.displayName}
            {card.user.age && <span className="font-normal text-lg ml-2">{card.user.age}</span>}
          </h2>
          {card.user.location && (
            <p className="text-gray-300 text-sm">{card.user.location}</p>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <span className="text-primary-500 font-bold text-xl">
            {card.compatibilityScore}%
          </span>
          <span className="text-gray-400 text-sm">compatible</span>
        </div>

        <p className="text-sm text-gray-300">{card.sharedSummary}</p>

        <div className="flex flex-wrap gap-2">
          {card.topArtists.map((artist) => (
            <span
              key={artist.id}
              className="text-xs bg-gray-800 text-gray-300 px-2 py-1 rounded-full"
            >
              {artist.name}
            </span>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            onClick={onPass}
            className="flex-1 py-3 rounded-xl bg-gray-800 text-gray-400 font-medium hover:bg-gray-700 transition-colors"
          >
            Pass
          </button>
          <button
            onClick={onLike}
            className="flex-1 py-3 rounded-xl bg-primary-500 text-white font-medium hover:bg-primary-600 transition-colors"
          >
            Like
          </button>
        </div>
      </div>
    </div>
  );
}
