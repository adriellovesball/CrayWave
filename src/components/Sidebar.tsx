import React from 'react';
import { useAudio } from '../contexts/AudioContext';
import { Home, Search, Music, Play, Pause, ListMusic, GripVertical, Star, Trash2, FolderPlus, RefreshCcw, SortAsc, Youtube } from 'lucide-react';
import { motion, Reorder, useDragControls } from 'motion/react';
import { cn } from '../lib/utils';
import { Track } from '../types';
import { SortType } from '../contexts/AudioContext';

export const Sidebar: React.FC = () => {
  const { 
    state, setTrack, playlist, filteredPlaylist, reorderPlaylist, 
    clearQueue, savePlaylist, refreshLibrary, sortBy, setSortBy, 
    view, setView 
  } = useAudio();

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

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'playing', label: 'Immersive Player', icon: Music },
  ] as const;

  return (
    <div className="w-72 h-full flex flex-col gap-2 transition-all duration-300 overflow-hidden bg-transparent">
      
      {/* Navigation Card */}
      <div 
        className="rounded-lg p-5 flex flex-col border"
        style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
      >
        {/* Logo section */}
        <div className="flex items-center gap-3 mb-6 px-1">
          <div className="flex items-center gap-[2px] h-5">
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
                className="w-1 rounded-full"
                style={{ backgroundColor: 'var(--accent)' }}
              />
            ))}
          </div>
          <span className="font-bold text-xl tracking-tight" style={{ color: 'var(--text-primary)' }}>CRAYWAVE</span>
        </div>

        {/* Nav Links */}
        <div className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = view === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={cn(
                  "w-full flex items-center gap-4 py-3 px-3 rounded-lg font-bold text-sm transition-all duration-200 hover:text-[var(--text-primary)]",
                  isActive 
                    ? "text-[var(--text-primary)]" 
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]"
                )}
                style={isActive ? { backgroundColor: 'var(--bg-tertiary)' } : {}}
              >
                <Icon 
                  className="w-5 h-5 transition-colors duration-200" 
                  style={{ color: isActive ? 'var(--accent)' : 'inherit' }}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Library/Queue Card */}
      <div 
        className="flex-1 rounded-lg p-5 flex flex-col border overflow-hidden"
        style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
      >
        <div className="flex flex-col gap-4 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              <ListMusic className="w-4 h-4 text-[var(--accent)]" />
              <span>Play Queue</span>
            </div>
            <span className="text-[10px] font-mono" style={{ color: 'var(--text-tertiary)' }}>{filteredPlaylist.length} tracks</span>
          </div>

          <div className="flex items-center gap-2 px-1">
            <SortAsc className="w-3.5 h-3.5" style={{ color: 'var(--text-tertiary)' }} />
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortType)}
              className="flex-1 text-[10px] uppercase font-bold tracking-wider bg-transparent border-none outline-none cursor-pointer text-[var(--text-secondary)]"
            >
              {sortOptions.map(opt => (
                <option key={opt.value} value={opt.value} className="bg-[#18181b] text-white">{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <button 
            onClick={clearQueue}
            className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all text-[10px] uppercase tracking-wider font-bold border hover:bg-[var(--bg-tertiary)]"
            style={{ 
              backgroundColor: 'var(--bg-secondary)', 
              borderColor: 'var(--border-color)',
              color: 'var(--text-secondary)'
            }}
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
          <button 
            onClick={handleSave}
            className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all text-[10px] uppercase tracking-wider font-bold border hover:bg-[var(--bg-tertiary)]"
            style={{ 
              backgroundColor: 'var(--bg-secondary)', 
              borderColor: 'var(--border-color)',
              color: 'var(--text-secondary)'
            }}
          >
            <FolderPlus className="w-3.5 h-3.5" />
            Save
          </button>
          <button 
            onClick={refreshLibrary}
            className="w-10 h-8 flex items-center justify-center rounded-lg transition-all border hover:bg-[var(--bg-tertiary)]"
            style={{ 
              backgroundColor: 'var(--bg-secondary)', 
              borderColor: 'var(--border-color)',
              color: 'var(--text-secondary)'
            }}
            title="Refresh Library"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Scrollable track list */}
        <Reorder.Group 
          axis="y" 
          values={filteredPlaylist} 
          onReorder={reorderPlaylist}
          className="flex-1 overflow-y-auto space-y-1 pr-1 custom-scrollbar"
        >
          {filteredPlaylist.map((track) => {
            const originalIndex = playlist.findIndex(t => t.id === track.id);
            return <TrackItem key={track.id} track={track} index={originalIndex} />;
          })}
        </Reorder.Group>
      </div>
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
        "group relative flex items-center gap-3 p-2 rounded-lg transition-all duration-200 border border-transparent",
        isActive 
          ? "bg-[var(--bg-tertiary)] border-[var(--border-color)] shadow-sm" 
          : "hover:bg-[var(--bg-tertiary)] opacity-85 hover:opacity-100"
      )}
    >
      {/* Drag handle */}
      <div 
        onPointerDown={(e) => controls.start(e)}
        className="transition-colors cursor-grab active:cursor-grabbing p-0.5 opacity-40 group-hover:opacity-100"
        style={{ color: 'var(--text-tertiary)' }}
      >
        <GripVertical className="w-3.5 h-3.5" />
      </div>

      {/* Album cover / Play button */}
      <div 
        className="relative w-10 h-10 flex-shrink-0 cursor-pointer"
        onClick={() => setTrack(index)}
      >
        <img 
          src={track.coverUrl} 
          alt={track.title} 
          className={cn(
            "w-full h-full object-cover rounded transition-transform duration-500",
            isActive ? "scale-105" : "group-hover:scale-105"
          )}
        />
        <div className={cn(
          "absolute inset-0 bg-black/40 rounded flex items-center justify-center transition-opacity duration-200",
          isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        )}>
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5 text-white fill-current animate-pulse" />
          ) : (
            <Play className="w-3.5 h-3.5 text-white fill-current translate-x-[1px]" />
          )}
        </div>
      </div>
      
      {/* Details */}
      <div className="flex-1 min-w-0">
        <p 
          onClick={() => setTrack(index)}
          className={cn(
            "text-sm font-semibold truncate cursor-pointer transition-colors",
            isActive ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]"
          )}
          style={isActive ? { color: 'var(--accent)' } : {}}
        >
          {track.title}
        </p>
        <div className="flex items-center gap-2">
          <p 
            onClick={() => setView('artist', track.artist)}
            className="text-[10px] truncate font-medium hover:text-[var(--accent)] cursor-pointer transition-colors flex items-center gap-1"
            style={{ color: 'var(--text-tertiary)' }}
          >
            <span className="truncate">{track.artist}</span>
            {track.youtubeId && <Youtube className="w-3 h-3 text-rose-500 flex-shrink-0" />}
          </p>
          {track.rating && (
            <div className="flex items-center text-amber-500/80 scale-75 origin-left flex-shrink-0">
              <Star className="w-2.5 h-2.5 fill-current" />
              <span className="text-[10px] ml-0.5">{track.rating}</span>
            </div>
          )}
        </div>
      </div>

      {/* Playing state wave indicator */}
      {isActive && isPlaying && (
        <div className="flex items-end gap-[1.5px] h-3 ml-1 flex-shrink-0">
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
              className="w-[2px] rounded-full"
              style={{ backgroundColor: 'var(--accent)' }}
            />
          ))}
        </div>
      )}
    </Reorder.Item>
  );
};
