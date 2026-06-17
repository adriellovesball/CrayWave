import React from 'react';
import { cn } from '../lib/utils';
import { Play } from 'lucide-react';
import { motion } from 'motion/react';
import { Track } from '../types';

interface TrackCardProps {
  track: Track;
  index: number;
  onPlay: (track: Track) => void;
  onAddToQueue?: (track: Track) => void;
}

export const TrackCard: React.FC<TrackCardProps> = ({ track, index, onPlay, onAddToQueue }) => {
  const isPlaying = false; // placeholder, can be enhanced later
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="group flex flex-col bg-[var(--bg-tertiary)]/30 hover:bg-[var(--bg-tertiary)]/80 rounded-lg p-3 cursor-pointer transition-all border border-transparent hover:border-[var(--border-color)]"
      onClick={() => onPlay(track)}
    >
      <div className="relative w-full aspect-square mb-2 rounded-lg overflow-hidden">
        <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
        <button
          className={cn(
            "absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity",
            isPlaying && "opacity-100"
          )}
        >
          <Play className="w-8 h-8 text-[var(--accent)] fill-current" />
        </button>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate" style={{ color: 'var(--text-primary)' }}>
          {track.title}
        </p>
        <p className="text-xs text-[var(--text-secondary)] truncate" style={{ color: 'var(--text-tertiary)' }}>
          {track.artist}
        </p>
      </div>
    </motion.div>
  );
};
