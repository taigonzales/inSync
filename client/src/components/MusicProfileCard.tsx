import type { MusicProfile } from "@insync/shared";

interface MusicProfileCardProps {
  profile: MusicProfile;
}

export default function MusicProfileCard({ profile }: MusicProfileCardProps) {
  const artists = profile.topArtists as { id: string; name: string; imageUrl: string | null }[];
  const tracks = profile.topTracks as { id: string; name: string; artistName: string; albumImageUrl: string | null }[];

  return (
    <div className="space-y-6">
      {/* Top Artists */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Top Artists</h3>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {artists.slice(0, 8).map((artist) => (
            <div key={artist.id} className="flex-shrink-0 text-center w-20">
              <div className="w-16 h-16 rounded-full bg-gray-800 mx-auto overflow-hidden">
                {artist.imageUrl ? (
                  <img src={artist.imageUrl} alt={artist.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-500 text-xl">
                    {artist.name[0]}
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-300 mt-1 truncate">{artist.name}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Top Genres */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Top Genres</h3>
        <div className="flex flex-wrap gap-2">
          {profile.topGenres.slice(0, 10).map((genre) => (
            <span
              key={genre}
              className="text-xs bg-primary-500/20 text-primary-400 px-3 py-1 rounded-full"
            >
              {genre}
            </span>
          ))}
        </div>
      </div>

      {/* Top Tracks */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Top Tracks</h3>
        <div className="space-y-2">
          {tracks.slice(0, 5).map((track) => (
            <div key={track.id} className="flex items-center gap-3 bg-gray-800/50 rounded-lg p-2">
              <div className="w-10 h-10 rounded bg-gray-700 overflow-hidden flex-shrink-0">
                {track.albumImageUrl && (
                  <img src={track.albumImageUrl} alt={track.name} className="w-full h-full object-cover" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{track.name}</p>
                <p className="text-xs text-gray-400 truncate">{track.artistName}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
