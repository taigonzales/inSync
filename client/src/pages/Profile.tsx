import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import MusicProfileCard from "../components/MusicProfileCard";
import type { MusicProfile } from "@insync/shared";

export default function Profile() {
  const { user, logout } = useAuth();
  const [musicProfile, setMusicProfile] = useState<MusicProfile | null>(null);
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState(user?.bio || "");

  useEffect(() => {
    loadMusicProfile();
  }, []);

  async function loadMusicProfile() {
    try {
      const res = await api.get("/music/profile");
      setMusicProfile(res.data.data);
    } catch {
      // No music profile yet
    }
  }

  async function saveBio() {
    try {
      await api.put("/users/me", { bio });
      setEditing(false);
    } catch (err) {
      console.error("Failed to update bio:", err);
    }
  }

  if (!user) return null;

  return (
    <div className="min-h-screen pb-20 pt-6 px-4 max-w-lg mx-auto">
      {/* Profile Header */}
      <div className="text-center mb-6">
        <div className="w-24 h-24 rounded-full bg-gray-800 mx-auto mb-3 overflow-hidden">
          {user.photos[0] ? (
            <img
              src={user.photos[0]}
              alt={user.displayName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-3xl text-gray-500">
              {user.displayName[0]}
            </div>
          )}
        </div>
        <h1 className="text-2xl font-bold">{user.displayName}</h1>
        {user.location && (
          <p className="text-gray-400 text-sm">{user.location}</p>
        )}
      </div>

      {/* Bio */}
      <div className="bg-gray-900 rounded-xl p-4 mb-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold">About</h3>
          <button
            onClick={() => (editing ? saveBio() : setEditing(true))}
            className="text-primary-500 text-sm"
          >
            {editing ? "Save" : "Edit"}
          </button>
        </div>
        {editing ? (
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full bg-gray-800 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            rows={3}
            placeholder="Tell others about yourself..."
          />
        ) : (
          <p className="text-gray-400 text-sm">
            {user.bio || "No bio yet. Tap edit to add one."}
          </p>
        )}
      </div>

      {/* Music Profile */}
      {musicProfile && (
        <div className="bg-gray-900 rounded-xl p-4 mb-6">
          <h3 className="font-semibold mb-4">Your Music</h3>
          <MusicProfileCard profile={musicProfile} />
        </div>
      )}

      {/* Actions */}
      <button
        onClick={logout}
        className="w-full py-3 text-red-400 bg-gray-900 rounded-xl hover:bg-gray-800 transition-colors"
      >
        Log Out
      </button>
    </div>
  );
}
