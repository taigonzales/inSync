import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

interface MatchItem {
  id: string;
  compatibilityScore: number;
  createdAt: string;
  otherUser: {
    id: string;
    displayName: string;
    photos: string[];
    bio: string | null;
  };
  lastMessage: {
    content: string;
    createdAt: string;
  } | null;
}

export default function Matches() {
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMatches();
  }, []);

  async function loadMatches() {
    try {
      const res = await api.get("/matches");
      setMatches(res.data.data);
    } catch (err) {
      console.error("Failed to load matches:", err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 pt-6 px-4">
      <h1 className="text-2xl font-bold mb-6">Matches</h1>

      {matches.length === 0 ? (
        <div className="text-center text-gray-400 mt-20">
          <p className="text-xl mb-2">No matches yet</p>
          <p className="text-sm">Keep discovering to find your match</p>
        </div>
      ) : (
        <div className="space-y-3">
          {matches.map((match) => (
            <Link
              key={match.id}
              to={`/chat/${match.id}`}
              className="flex items-center gap-3 bg-gray-900 rounded-xl p-3 hover:bg-gray-800 transition-colors"
            >
              <div className="w-14 h-14 rounded-full bg-gray-800 overflow-hidden flex-shrink-0">
                {match.otherUser.photos[0] ? (
                  <img
                    src={match.otherUser.photos[0]}
                    alt={match.otherUser.displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-500 text-xl">
                    {match.otherUser.displayName[0]}
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold truncate">{match.otherUser.displayName}</h3>
                  <span className="text-primary-500 text-sm font-medium">
                    {match.compatibilityScore}%
                  </span>
                </div>
                <p className="text-sm text-gray-400 truncate">
                  {match.lastMessage?.content || "Start a conversation!"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
