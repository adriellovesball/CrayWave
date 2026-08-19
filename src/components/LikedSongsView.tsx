import React from 'react';
import { useAudio } from '../contexts/AudioContext';
import { Heart, Play, Pause, Music, Clock, Plus } from 'lucide-react';
import { cn } from '../lib/utils';

export const LikedSongsView: React.FC = () => {
  const { likedTracks, playTrack, currentTrack, state, toggleLikeTrack, isLiked, addToQueue } = useAudio();

  const totalDuration = likedTracks.reduce((acc, t) => acc + (t.duration || 0), 0);
  const totalMins = Math.floor(totalDuration / 60);

  return (
    <div className="flex-1 h-full overflow-y-auto custom-scrollbar p-6 xl:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6 bg-gradient-to-b from-[#2a1b3d] to-[#121419] p-6 lg:p-8 rounded-3xl border border-[#3b2854]/40 shadow-xl">
        <div className="w-36 h-36 lg:w-44 lg:h-44 rounded-2xl bg-gradient-to-br from-[#7928ca] to-[#ff0080] flex items-center justify-center shadow-2xl shrink-0">
          <Heart className="w-16 h-16 text-white fill-current" />
        </div>

        <div className="flex-1 min-w-0">
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#ff0080] bg-[#ff0080]/10 px-2 py-0.5 rounded-full mb-2 inline-block">
            Auto Playlist
          </span>
          <h1 className="text-3xl lg:text-5xl font-extrabold text-white tracking-tight truncate mb-2">
            Liked Songs
          </h1>
          <p className="text-xs text-[#8e95a5] max-w-lg mb-3">
            Your personal collection of favorite tracks across all providers.
          </p>
          <div className="flex items-center gap-3 text-xs text-[#525968] font-mono">
            <span>{likedTracks.length} tracks</span>
            <span>•</span>
            <span>{totalMins} mins</span>
          </div>
        </div>
      </div>

      {/* Play All Button */}
      {likedTracks.length > 0 && (
        <button
          onClick={() => playTrack(likedTracks[0], likedTracks)}
          className="px-6 py-3 rounded-full bg-[#587bf8] hover:bg-[#4a6ee8] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-[#587bf8]/20 transition-all hover:scale-105 active:scale-95"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Play All</span>
        </button>
      )}

      {/* Tracks List */}
      <div className="bg-[#14161d] border border-[#1e222d] rounded-2xl p-5 shadow-sm">
        {likedTracks.length === 0 ? (
          <div className="py-16 text-center text-[#8e95a5]">
            <Heart className="w-12 h-12 mx-auto mb-3 text-[#525968]" />
            <p className="text-sm font-semibold text-white">No liked songs yet</p>
            <p className="text-xs text-[#525968] mt-1">Tap the heart icon on any song to save it here.</p>
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex items-center gap-3.5 px-3 py-2 text-[10px] uppercase font-bold tracking-widest text-[#525968] border-b border-[#1e222d]">
              <span className="w-5 text-center">#</span>
              <span className="flex-1">Title</span>
              <span className="hidden md:inline w-40">Album</span>
              <span className="w-16 text-right"><Clock className="w-3.5 h-3.5 inline" /></span>
              <span className="w-16"></span>
            </div>

            {likedTracks.map((track, idx) => {
              const isCurrent = currentTrack.id === track.id;
              const isPlaying = isCurrent && state.status === 'playing';

              return (
                <div
                  key={track.id}
                  onClick={() => playTrack(track, likedTracks)}
                  className={cn(
                    "flex items-center gap-3.5 px-3 py-2.5 rounded-xl transition-all group cursor-pointer border border-transparent",
                    isCurrent ? "bg-[#191c26] border-[#272b38]" : "hover:bg-[#181b24] hover:border-[#1e222d]"
                  )}
                >
                  <span className="text-[11px] font-mono text-[#525968] w-5 text-center shrink-0">
                    {(idx + 1).toString().padStart(2, '0')}
                  </span>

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

                  <span className="hidden md:inline w-40 text-xs text-[#525968] truncate">
                    {track.album}
                  </span>

                  <span className="text-[11px] font-mono text-[#525968] w-16 text-right shrink-0">
                    {Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, '0')}
                  </span>

                  <div className="flex items-center justify-end gap-1 w-16 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleLikeTrack(track); }}
                      className="p-1.5 text-[#ff0080] hover:text-white transition-colors"
                      title="Unlike"
                    >
                      <Heart className="w-3.5 h-3.5 fill-current" />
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
        )}
      </div>
    </div>
  );
};
