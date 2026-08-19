import React from 'react';
import { useAudio } from '../contexts/AudioContext';
import { X, Play, Pause, Trash2, GripVertical, Music } from 'lucide-react';
import { motion, Reorder, useDragControls } from 'motion/react';
import { cn } from '../lib/utils';
import { Track } from '../types';

export const QueueDrawer: React.FC = () => {
  const { queue, state, setTrackIndex, removeFromQueue, clearQueue, reorderQueue, setShowQueue } = useAudio();

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-80 md:w-96 bg-[#121418] border-l border-[#1e222d] shadow-2xl flex flex-col p-6 transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#1e222d]">
        <div>
          <h3 className="text-sm font-bold text-white">Play Queue</h3>
          <p className="text-[11px] text-[#8e95a5]">{queue.length} tracks in queue</p>
        </div>

        <div className="flex items-center gap-2">
          {queue.length > 1 && (
            <button
              onClick={clearQueue}
              className="text-[10px] uppercase font-bold text-[#8e95a5] hover:text-red-400 px-2 py-1 rounded transition-colors"
            >
              Clear
            </button>
          )}
          <button
            onClick={() => setShowQueue(false)}
            className="p-1.5 rounded-lg text-[#8e95a5] hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Reorderable Track List */}
      <Reorder.Group
        axis="y"
        values={queue}
        onReorder={reorderQueue}
        className="flex-1 overflow-y-auto custom-scrollbar space-y-1.5 pr-1"
      >
        {queue.map((track, idx) => {
          const isCurrent = state.currentTrackIndex === idx;
          const isPlaying = isCurrent && state.status === 'playing';

          return (
            <Reorder.Item
              key={`${track.id}-${idx}`}
              value={track}
              className={cn(
                "flex items-center gap-2.5 p-2 rounded-xl transition-all group border border-transparent",
                isCurrent ? "bg-[#191c26] border-[#272b38]" : "hover:bg-[#181b24] hover:border-[#1e222d]"
              )}
            >
              <GripVertical className="w-3.5 h-3.5 text-[#525968] cursor-grab active:cursor-grabbing shrink-0" />

              <div
                onClick={() => setTrackIndex(idx)}
                className="relative w-9 h-9 rounded-lg overflow-hidden shrink-0 cursor-pointer border border-white/5"
              >
                <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
                {isCurrent && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    {isPlaying ? <Pause className="w-3 h-3 text-white fill-current" /> : <Play className="w-3 h-3 text-white fill-current" />}
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setTrackIndex(idx)}>
                <h5 className={cn("text-xs font-semibold truncate", isCurrent ? "text-[#587bf8]" : "text-white")}>
                  {track.title}
                </h5>
                <p className="text-[10px] text-[#8e95a5] truncate">{track.artist}</p>
              </div>

              <button
                onClick={() => removeFromQueue(idx)}
                className="p-1 text-[#525968] hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                title="Remove from queue"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </Reorder.Item>
          );
        })}
      </Reorder.Group>
    </div>
  );
};
