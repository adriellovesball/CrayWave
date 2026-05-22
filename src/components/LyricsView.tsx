import React, { useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAudio } from '../contexts/AudioContext';

interface LyricLine {
  time: number;
  text: string;
}

export const LyricsView: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { currentTrack, state, seek } = useAudio();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const lines = useMemo(() => {
    if (!currentTrack.lyrics) return [];
    
    return currentTrack.lyrics.split('\n').map(line => {
      const match = line.match(/\[(\d+):(\d+\.\d+)\](.*)/);
      if (match) {
        const mins = parseInt(match[1]);
        const secs = parseFloat(match[2]);
        return {
          time: mins * 60 + secs,
          text: match[3].trim()
        };
      }
      return { time: 0, text: line };
    }).filter(l => l.text);
  }, [currentTrack.lyrics]);

  const activeIndex = useMemo(() => {
    const idx = lines.findIndex((line, i) => {
      const nextLine = lines[i + 1];
      return state.currentTime >= line.time && (!nextLine || state.currentTime < nextLine.time);
    });
    return idx;
  }, [lines, state.currentTime]);

  useEffect(() => {
    if (activeIndex !== -1) {
      const element = document.getElementById(`lyric-line-${activeIndex}`);
      if (element) {
        // We only scroll if the active element is not already mostly in view
        const container = scrollContainerRef.current;
        if (container) {
          const rect = element.getBoundingClientRect();
          const containerRect = container.getBoundingClientRect();
          const isVisible = rect.top >= containerRect.top && rect.bottom <= containerRect.bottom;
          
          if (!isVisible) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      }
    }
  }, [activeIndex]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 50 }}
      className="absolute inset-0 z-50 backdrop-blur-2xl flex flex-col p-10 overflow-hidden transition-colors duration-300"
      style={{ backgroundColor: 'rgba(var(--bg-primary-rgb, 10, 11, 13), 0.95)' }}
    >
      <div className="flex justify-between items-center mb-10">
        <div className="flex items-center gap-4">
          <img src={currentTrack.coverUrl} className="w-12 h-12 rounded-lg object-cover" alt="" />
          <div>
            <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>{currentTrack.title}</h3>
            <p className="text-xs font-mono uppercase tracking-widest" style={{ color: 'var(--text-tertiary)' }}>{currentTrack.artist}</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="w-10 h-10 rounded-full flex items-center justify-center transition-colors border shadow-lg"
          style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
        >
          &times;
        </button>
      </div>

      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto custom-scrollbar flex flex-col items-center gap-8 py-20 px-10 text-center"
      >
        {lines.length > 0 ? (
          lines.map((line, i) => (
            <motion.p
              key={i}
              id={`lyric-line-${i}`}
              animate={{ 
                opacity: activeIndex === i ? 1 : 0.3,
                scale: activeIndex === i ? 1.05 : 1,
              }}
              style={{ color: activeIndex === i ? 'var(--accent)' : 'var(--text-primary)' }}
              onClick={() => seek(line.time)}
              className="text-4xl font-bold cursor-pointer transition-all duration-500 hover:opacity-100"
            >
              {line.text}
            </motion.p>
          ))
        ) : (
          <p className="italic" style={{ color: 'var(--text-tertiary)' }}>No lyrics available for this track.</p>
        )}
      </div>

      <div className="h-20 flex items-center justify-center text-[10px] font-mono tracking-widest uppercase"
           style={{ color: 'var(--text-tertiary)', opacity: 0.5 }}>
        CRAYWAVE Dynamics Lyrics Engine
      </div>
    </motion.div>
  );
};
