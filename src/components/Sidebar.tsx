import React from 'react';
import { useAudio } from '../contexts/AudioContext';
import { Music, Play, Pause, ListMusic, GripVertical, Star, Trash2, FolderPlus, RefreshCcw, SortAsc, Youtube } from 'lucide-react';
import { motion, Reorder, useDragControls } from 'motion/react';
import { cn } from '../lib/utils';
import { Track } from '../types';
import { SortType } from '../contexts/AudioContext';

export const Sidebar: React.FC = () => {
  const { state, setTrack, playlist, filteredPlaylist, reorderPlaylist, clearQueue, savePlaylist, refreshLibrary, addTracks, sortBy, setSortBy } = useAudio();

  const handleSave = () => {
    const name = prompt('Enter playlist name:');
    if (name) savePlaylist(name);
  };

  const sortOptions: { label: string; value: SortType }[] = [
    { label: 'None', value: 'none' },
    { label: 'Title', value: 'title' },
    { label: 'Artist', value: 'artist' },
    { label: 'Album', value: 'album' },
    { label: 'Rating', value: 'rating' },
  ];

  return (
    <div className="w-64 h-full border-r flex flex-col p-6 transition-all duration-300 overflow-hidden"
         style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-color)' }}>
      {/* ... logo section ... */}
      <div className="flex items-center gap-3 mb-8">
        <div className="flex items-center gap-[2px] h-5 px-1">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <motion.div
              key={i}
              animate={{ 
                height: ["20%", "100%", "40%", "80%", "20%"]
              }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                delay: i * 0.1,
                ease: "easeInOut",
              }}
              className="w-1 bg-rose-500 rounded-full"
            />
          ))}
        </div>
        <span className="font-bold text-xl tracking-tight" style={{ color: 'var(--text-primary)' }}>CRAYWAVE</span>
      </div>

      <div className="flex flex-col gap-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--text-tertiary)' }}>
            <ListMusic className="w-3 h-3" />
            <span>Queue</span>
          </div>
          <span className="text-[10px] font-mono" style={{ color: 'var(--text-tertiary)' }}>{filteredPlaylist.length} tracks</span>
        </div>

        <div className="flex items-center gap-2">
          <SortAsc className="w-3 h-3" style={{ color: 'var(--text-tertiary)' }} />
          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortType)}
            className="flex-1 text-[10px] uppercase font-bold tracking-wider bg-transparent border-none outline-none cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            {sortOptions.map(opt => (
              <option key={opt.value} value={opt.value} className="bg-black text-white">{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-6">
        <button 
          onClick={clearQueue}
          className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all text-[10px] uppercase tracking-wider font-bold border"
          style={{ 
            backgroundColor: 'var(--bg-secondary)', 
            borderColor: 'var(--border-color)',
            color: 'var(--text-secondary)'
          }}
        >
          <Trash2 className="w-3 h-3" />
          Clear
        </button>
        <button 
          onClick={handleSave}
          className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all text-[10px] uppercase tracking-wider font-bold border"
          style={{ 
            backgroundColor: 'var(--bg-secondary)', 
            borderColor: 'var(--border-color)',
            color: 'var(--text-secondary)'
          }}
        >
          <FolderPlus className="w-3 h-3" />
          Save
        </button>
        <button 
          onClick={refreshLibrary}
          className="w-10 h-8 flex items-center justify-center rounded-lg transition-all border"
          style={{ 
            backgroundColor: 'var(--bg-secondary)', 
            borderColor: 'var(--border-color)',
            color: 'var(--text-secondary)'
          }}
          title="Refresh Library"
        >
          <RefreshCcw className="w-3 h-3" />
        </button>
      </div>

      <Reorder.Group 
        axis="y" 
        values={filteredPlaylist} 
        onReorder={reorderPlaylist}
        className="flex-1 overflow-y-auto space-y-1 pr-2 custom-scrollbar"
      >
        {filteredPlaylist.map((track) => {
          // Find original index for playback compatibility
          const originalIndex = playlist.findIndex(t => t.id === track.id);
          return <TrackItem key={track.id} track={track} index={originalIndex} />;
        })}
      </Reorder.Group>
    </div>
  );
};

const TrackItem: React.FC<{ track: Track; index: number }> = ({ track, index }) => {
  const { state, setTrack, setView } = useAudio();
  const controls = useDragControls();
  const isActive = state.currentTrackIndex === index;
  const isPlaying = isActive && state.status === 'playing';

  return (
    <Reorder.Item
      value={track}
      dragListener={false}
      dragControls={controls}
      className={cn(
        "group relative flex items-center gap-3 p-2 rounded-lg transition-all duration-200",
        isActive ? "bg-[var(--bg-secondary)] border border-[var(--border-color)] shadow-sm" : "hover:bg-[var(--bg-secondary)] opacity-80 hover:opacity-100"
      )}
    >
      <div 
        onPointerDown={(e) => controls.start(e)}
        className="transition-colors cursor-grab active:cursor-grabbing p-1"
        style={{ color: 'var(--text-tertiary)' }}
      >
        <GripVertical className="w-3 h-3" />
      </div>

      <div 
        className="relative w-10 h-10 flex-shrink-0 cursor-pointer"
        onClick={() => setTrack(index)}
      >
        <img 
          src={track.coverUrl} 
          alt={track.title} 
          className={cn(
            "w-full h-full object-cover rounded-md transition-transform duration-500",
            isActive ? "scale-105" : "group-hover:scale-105"
          )}
        />
        {isActive && (
          <div className="absolute inset-0 bg-black/40 rounded-md flex items-center justify-center">
            {isPlaying ? (
              <Pause className="w-3 h-3 text-white fill-current" />
            ) : (
              <Play className="w-3 h-3 text-white fill-current" />
            )}
          </div>
        )}
      </div>
      
      <div 
        className="flex-1 min-w-0"
      >
        <p 
          onClick={() => setTrack(index)}
          className={cn(
            "text-sm font-medium truncate cursor-pointer transition-colors",
            isActive ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]"
          )}
        >
          {track.title}
        </p>
        <div className="flex items-center gap-2">
          <p 
            onClick={() => setView('artist', track.artist)}
            className="text-[10px] truncate uppercase tracking-wider font-mono hover:text-[var(--accent)] cursor-pointer transition-colors flex items-center gap-1.5"
            style={{ color: 'var(--text-tertiary)' }}
          >
            {track.artist}
            {track.youtubeId && <Youtube className="w-2.5 h-2.5 text-rose-500" />}
          </p>
          {track.rating && (
            <div className="flex items-center text-rose-500/60 scale-75 origin-left">
              <Star className="w-2 h-2 fill-current" />
              <span className="text-[10px] ml-0.5">{track.rating}</span>
            </div>
          )}
        </div>
      </div>

      {isActive && isPlaying && (
         <div className="flex items-end gap-[1px] h-3 ml-2">
           {[...Array(3)].map((_, i) => (
             <motion.div
               key={i}
               animate={{ height: [3, 10, 3] }}
               transition={{ 
                 duration: 0.6, 
                 repeat: Infinity, 
                 delay: i * 0.1,
                 ease: "easeInOut"
               }}
               className="w-[1.5px] bg-rose-500 rounded-full"
             />
           ))}
         </div>
      )}
    </Reorder.Item>
  );
};
