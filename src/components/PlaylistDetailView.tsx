import React from 'react';
import { useAudio } from '../contexts/AudioContext';
import { Play, Shuffle, Trash2, Heart, Plus, Music, Clock } from 'lucide-react';
import { cn } from '../lib/utils';

export const PlaylistDetailView: React.FC = () => {
  const { 
    selectedPlaylistId, customPlaylists, deletePlaylist, 
    playPlaylist, playTrack, currentTrack, state, removeTrackFromPlaylist,
    toggleLikeTrack, isLiked, addToQueue
  } = useAudio();

  const playlist = customPlaylists.find(p => p.id === selectedPlaylistId);

  if (!playlist) {
    return (
      <div className="flex-1 h-full flex flex-col items-center justify-center p-12 text-center text-[#8e95a5]">
        <Music className="w-12 h-12 mb-3 text-[#525968]" />
        <h3 className="text-lg font-bold text-white mb-1">Playlist not found</h3>
        <p className="text-xs">The playlist you selected may have been removed.</p>
      </div>
    );
  }

  const totalDuration = playlist.tracks.reduce((acc, t) => acc + (t.duration || 0), 0);
  const totalMins = Math.floor(totalDuration / 60);

  return (
    <div className="flex-1 h-full overflow-y-auto custom-scrollbar p-6 xl:p-8 space-y-8">
      {/* Playlist Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6 bg-gradient-to-b from-[#181b24] to-[#121419] p-6 lg:p-8 rounded-3xl border border-[#1e222d] shadow-xl">
        <div className="w-36 h-36 lg:w-44 lg:h-44 rounded-2xl overflow-hidden shadow-2xl shrink-0 border border-white/10">
          <img src={playlist.coverUrl} alt={playlist.title} className="w-full h-full object-cover" />
        </div>

        <div className="flex-1 min-w-0">
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#587bf8] bg-[#587bf8]/10 px-2 py-0.5 rounded-full mb-2 inline-block">
            Playlist
          </span>
          <h1 className="text-3xl lg:text-5xl font-extrabold text-white tracking-tight truncate mb-2">
            {playlist.title}
          </h1>
          <p className="text-xs text-[#8e95a5] max-w-lg mb-3">
            {playlist.description || 'Created in CrayWave'}
          </p>
          <div className="flex items-center gap-3 text-xs text-[#525968] font-mono">
            <span>{playlist.tracks.length} tracks</span>
            <span>•</span>
            <span>{totalMins} mins</span>
          </div>
        </div>

        {/* Delete Playlist Button */}
        <button
          onClick={() => {
            if (confirm(`Delete playlist "${playlist.title}"?`)) {
              deletePlaylist(playlist.id);
            }
          }}
          className="p-2.5 rounded-xl border border-red-500/20 text-red-400/60 hover:text-red-400 hover:bg-red-500/10 transition-colors"
          title="Delete playlist"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => playPlaylist(playlist, false)}
          disabled={playlist.tracks.length === 0}
          className="px-6 py-3 rounded-full bg-[#587bf8] hover:bg-[#4a6ee8] disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-[#587bf8]/20 transition-all hover:scale-105 active:scale-95"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Play All</span>
        </button>

        <button
          onClick={() => playPlaylist(playlist, true)}
          disabled={playlist.tracks.length === 0}
          className="px-5 py-3 rounded-full border border-[#272b38] bg-[#161821] hover:bg-white/5 disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all hover:scale-105"
        >
          <Shuffle className="w-4 h-4" />
          <span>Shuffle</span>
        </button>
      </div>

      {/* Tracks Table */}
      <div className="bg-[#14161d] border border-[#1e222d] rounded-2xl p-5 shadow-sm">
        {playlist.tracks.length === 0 ? (
          <div className="py-12 text-center text-[#8e95a5]">
            <Music className="w-10 h-10 mx-auto mb-2 text-[#525968]" />
            <p className="text-xs font-semibold text-white">This playlist is empty</p>
            <p className="text-[11px] text-[#525968] mt-1">Search for songs and add them to this playlist!</p>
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

            {playlist.tracks.map((track, idx) => {
              const isCurrent = currentTrack.id === track.id;
              const isPlaying = isCurrent && state.status === 'playing';

              return (
                <div
                  key={`${track.id}-${idx}`}
                  onClick={() => playTrack(track, playlist.tracks)}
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
                        {isPlaying ? <Play className="w-3.5 h-3.5 text-white fill-current" /> : <Play className="w-3.5 h-3.5 text-white fill-current" />}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h5 className={cn("text-xs font-semibold truncate", isCurrent ? "text-[#587bf8]" : "text-white group-hover:text-[#587bf8]")}>
                      {track.title}
                    </h5>
                    <p className="text-[10px] text-[#8e95a5] truncate">{track.artist}</p>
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
                      className={cn("p-1.5 rounded hover:text-white transition-colors", isLiked(track.id) ? "text-[#587bf8] opacity-100" : "text-[#8e95a5]")}
                      title="Like"
                    >
                      <Heart className={cn("w-3.5 h-3.5", isLiked(track.id) ? "fill-current" : "")} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); removeTrackFromPlaylist(playlist.id, track.id); }}
                      className="p-1.5 text-red-400/60 hover:text-red-400 transition-colors"
                      title="Remove from playlist"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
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
