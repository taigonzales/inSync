import { useState, useEffect } from "react";
import api from "../services/api";
import MatchCard from "../components/MatchCard";
import type { DiscoverCard } from "@insync/shared";

export default function Discover() {
  const [cards, setCards] = useState<DiscoverCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [matchAlert, setMatchAlert] = useState(false);

  useEffect(() => {
    loadFeed();
  }, []);

  async function loadFeed() {
    try {
      const res = await api.get("/discover");
      setCards(res.data.data);
    } catch (err) {
      console.error("Failed to load discover feed:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSwipe(direction: "like" | "pass") {
    const card = cards[currentIndex];
    if (!card) return;

    try {
      const res = await api.post("/discover/swipe", {
        swipedId: card.user.id,
        direction,
      });

      if (res.data.data.matched) {
        setMatchAlert(true);
        setTimeout(() => setMatchAlert(false), 3000);
      }
    } catch (err) {
      console.error("Swipe failed:", err);
    }

    setCurrentIndex((prev) => prev + 1);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  const currentCard = cards[currentIndex];

  return (
    <div className="min-h-screen pb-20 pt-6 px-4">
      <h1 className="text-2xl font-bold text-center mb-6">Discover</h1>

      {matchAlert && (
        <div className="fixed top-4 left-4 right-4 bg-primary-500 text-white text-center py-3 rounded-xl z-50 animate-bounce">
          It's a match! Check your matches.
        </div>
      )}

      {currentCard ? (
        <MatchCard
          card={currentCard}
          onLike={() => handleSwipe("like")}
          onPass={() => handleSwipe("pass")}
        />
      ) : (
        <div className="text-center text-gray-400 mt-20">
          <p className="text-xl mb-2">No more profiles</p>
          <p className="text-sm">Check back later for new people</p>
        </div>
      )}
    </div>
  );
}
