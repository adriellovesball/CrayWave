import React from 'react';
import { useAudio } from '../contexts/AudioContext';
import { Track } from '../types';
import { Play, Pause, Heart, Plus, Music, User, Disc, ListMusic, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';

export const SearchResultsView: React.FC = () => {
  const { 
    searchQuery, searchResults, isSearching, currentTrack, state, 
    playTrack, toggleLikeTrack, isLiked, addToQueue, setView, customPlaylists, addTrackToPlaylist 
  } = useAudio();

  const [playlistMenuTrack, setPlaylistMenuTrack] = React.useState<Track | null>(null);

  if (isSearching) {
    return (
      <div className="flex-1 h-full flex flex-col items-center justify-center p-10 text-[#8e95a5]">
        <Loader2 className="w-8 h-8 animate-spin text-[#587bf8] mb-3" />
        <p className="text-sm font-medium">Searching for "{searchQuery}" across music providers...</p>
      </div>
    );
  }

  const { tracks, artists, albums, playlists } = searchResults;
  const hasResults = tracks.length > 0 || artists.length > 0 || albums.length > 0 || playlists.length > 0;

  if (!hasResults && searchQuery.trim()) {
    return (
      <div className="flex-1 h-full flex flex-col items-center justify-center p-12 text-center">
        <div className="w-16 h-16 rounded-full bg-[#181b22] flex items-center justify-center text-[#525968] mb-4">
          <Music className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-white mb-1">No results found</h3>
        <p className="text-xs text-[#8e95a5] max-w-sm">
          We couldn't find matches for "{searchQuery}". Try searching for another artist, song title, or genre.
        </p>
      </div>
    );
  }

  const topTrack = tracks[0];

  return (
    <div className="flex-1 h-full overflow-y-auto custom-scrollbar p-6 xl:p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Search Results</h1>
        <p className="text-xs text-[#8e95a5] mt-1 font-medium">Showing top matches for "{searchQuery}"</p>
      </div>

      {/* Top Result & Songs Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top Result Card */}
        {topTrack && (
          <div className="lg:col-span-4 bg-[#14161d] border border-[#1e222d] rounded-2xl p-6 flex flex-col justify-between group relative overflow-hidden">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#525968] block mb-4">
                Top Result
              </span>
              <div className="w-24 h-24 rounded-xl overflow-hidden mb-4 shadow-lg border border-white/10">
                <img src={topTrack.coverUrl} alt={topTrack.title} className="w-full h-full object-cover" />
              </div>
              <h3 className="text-xl font-bold text-white truncate">{topTrack.title}</h3>
              <p className="text-xs text-[#8e95a5] mt-1 font-medium">
                <span className="text-[#587bf8] uppercase text-[10px] font-bold mr-1.5 px-1.5 py-0.5 bg-[#587bf8]/10 rounded">
                  {topTrack.provider}
                </span>
                {topTrack.artist}
              </p>
            </div>

            <div className="flex items-center gap-3 mt-6">
              <button
                onClick={() => playTrack(topTrack, tracks)}
                className="w-11 h-11 rounded-full bg-[#587bf8] text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-md shadow-[#587bf8]/30"
              >
                {currentTrack.id === topTrack.id && state.status === 'playing' ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current translate-x-[1px]" />
                )}
              </button>
              <button
                onClick={() => toggleLikeTrack(topTrack)}
                className={cn(
                  "p-2.5 rounded-full border border-[#272b38] bg-[#161821] transition-all hover:scale-105",
                  isLiked(topTrack.id) ? "text-[#587bf8] border-[#587bf8]" : "text-[#8e95a5] hover:text-white"
                )}
              >
                <Heart className={cn("w-4 h-4", isLiked(topTrack.id) ? "fill-current" : "")} />
              </button>
            </div>
          </div>
        )}

        {/* Songs List */}
        <div className={cn(topTrack ? "lg:col-span-8" : "lg:col-span-12", "bg-[#14161d] border border-[#1e222d] rounded-2xl p-5")}>
          <h3 className="text-sm font-bold text-white tracking-wide mb-3">Songs</h3>
          <div className="space-y-1">
            {tracks.slice(0, 6).map((track) => {
              const isCurrent = currentTrack.id === track.id;
              const isPlaying = isCurrent && state.status === 'playing';

              return (
                <div
                  key={track.id}
                  onClick={() => playTrack(track, tracks)}
                  className={cn(
                    "flex items-center gap-3.5 px-3 py-2 rounded-xl transition-all group cursor-pointer border border-transparent",
                    isCurrent ? "bg-[#191c26] border-[#272b38]" : "hover:bg-[#181b24] hover:border-[#1e222d]"
                  )}
                >
                  <div className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-white/5">
                    <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
                    {isCurrent && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        {isPlaying ? <Pause className="w-3.5 h-3.5 text-white fill-current" /> : <Play className="w-3.5 h-3.5 text-white fill-current" />}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h5 className={cn("text-xs font-semibold truncate", isCurrent ? "text-[#587bf8]" : "text-white group-hover:text-[#587bf8]")}>
                      {track.title}
                    </h5>
                    <p className="text-[10px] text-[#8e95a5] truncate">
                      <span className="text-[9px] uppercase font-mono text-[#525968] mr-1.5">[{track.provider}]</span>
                      {track.artist}
                    </p>
                  </div>

                  <span className="text-[11px] font-mono text-[#525968] shrink-0">
                    {Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, '0')}
                  </span>

                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleLikeTrack(track); }}
                      className={cn("p-1.5 rounded hover:text-white transition-colors", isLiked(track.id) ? "text-[#587bf8] opacity-100" : "text-[#8e95a5]")}
                      title="Like"
                    >
                      <Heart className={cn("w-3.5 h-3.5", isLiked(track.id) ? "fill-current" : "")} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); addToQueue(track); }}
                      className="p-1.5 text-[#8e95a5] hover:text-white transition-colors"
                      title="Add to queue"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Artists Section */}
      {artists.length > 0 && (
        <section>
          <h3 className="text-sm font-bold text-white tracking-wide mb-3">Artists</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {artists.map((artist) => (
              <div
                key={artist.id}
                onClick={() => setView('artist', { artistName: artist.name })}
                className="bg-[#14161d] hover:bg-[#191c26] border border-[#1e222d] hover:border-[#272b38] rounded-xl p-3 flex flex-col items-center text-center cursor-pointer transition-all group"
              >
                <div className="w-14 h-14 rounded-full overflow-hidden mb-2.5 border border-white/10 group-hover:border-[#587bf8] transition-colors relative shadow-md">
                  <img src={artist.avatarUrl} alt={artist.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                </div>
                <h4 className="text-xs font-semibold text-white truncate w-full group-hover:text-[#587bf8] transition-colors">
                  {artist.name}
                </h4>
                <p className="text-[10px] text-[#525968] font-mono mt-0.5 truncate w-full">
                  Artist
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Albums Section */}
      {albums.length > 0 && (
        <section>
          <h3 className="text-sm font-bold text-white tracking-wide mb-3">Albums</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {albums.map((album) => (
              <div
                key={album.id}
                onClick={() => {}}
                className="bg-[#14161d] hover:bg-[#191c26] border border-[#1e222d] hover:border-[#272b38] rounded-xl p-3 cursor-pointer transition-all group"
              >
                <div className="w-full aspect-square rounded-lg overflow-hidden mb-2.5 border border-white/10 shadow-md">
                  <img src={album.coverUrl} alt={album.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <h4 className="text-xs font-semibold text-white truncate group-hover:text-[#587bf8] transition-colors">
                  {album.title}
                </h4>
                <p className="text-[10px] text-[#8e95a5] truncate mt-0.5">
                  {album.artist}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
