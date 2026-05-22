import React from 'react';
import { useAudio } from '../contexts/AudioContext';
import { 
  Play, Pause, SkipBack, SkipForward, Repeat, Shuffle, 
  Volume2, VolumeX, Maximize2, FileText 
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const PlayerControls: React.FC = () => {
  const { 
    state, togglePlay, next, previous, seek, 
    setVolume, toggleMute, currentTrack,
    toggleShuffle, setRepeatMode, showLyrics, setShowLyrics, setView
  } = useAudio();

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    seek(parseFloat(e.target.value));
  };

  const handleVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(parseFloat(e.target.value));
  };

  return (
    <div className="h-24 backdrop-blur-xl border-t px-8 flex items-center justify-between transition-colors duration-300"
         style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
      {/* Current track info */}
      <div className="w-1/4 flex items-center gap-4">
        <motion.div 
          layoutId="player-artwork"
          className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 border shadow-lg"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <img src={currentTrack.coverUrl} className="w-full h-full object-cover" alt="" />
        </motion.div>
        <div className="min-w-0">
          <h4 className="text-sm font-bold truncate leading-tight mb-0.5" style={{ color: 'var(--text-primary)' }}>{currentTrack.title}</h4>
          <p 
            onClick={() => setView('artist', currentTrack.artist)}
            className="text-xs hover:text-[var(--accent)] cursor-pointer truncate transition-colors"
            style={{ color: 'var(--text-secondary)' }}
          >
            {currentTrack.artist}
          </p>
        </div>
      </div>

      {/* Main player controls */}
      <div className="flex-1 flex flex-col items-center gap-2 max-w-xl">
        <div className="flex items-center gap-6">
          <button 
            onClick={toggleShuffle}
            className={`transition-colors p-1 ${state.isShuffle ? '' : 'hover:scale-110'}`}
            style={{ color: state.isShuffle ? 'var(--accent)' : 'var(--text-tertiary)' }}
          >
            <Shuffle className="w-4 h-4" />
          </button>
          
          <button onClick={previous} className="transition-colors hover:scale-110" style={{ color: 'var(--text-secondary)' }}>
            <SkipBack className="w-5 h-5 fill-current" />
          </button>

          <button 
            onClick={togglePlay}
            className="w-12 h-12 rounded-full flex items-center justify-center hover:scale-105 transition-all shadow-md"
            style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-primary)' }}
          >
            {state.status === 'playing' ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current translate-x-[2px]" />
            )}
          </button>

          <button onClick={next} className="transition-colors hover:scale-110" style={{ color: 'var(--text-secondary)' }}>
            <SkipForward className="w-5 h-5 fill-current" />
          </button>

          <button 
            onClick={() => setRepeatMode(state.repeatMode === 'off' ? 'all' : state.repeatMode === 'all' ? 'one' : 'off')}
            className={`transition-colors p-1 ${state.repeatMode !== 'off' ? '' : 'hover:scale-110'}`}
            style={{ color: state.repeatMode !== 'off' ? 'var(--accent)' : 'var(--text-tertiary)' }}
          >
            <Repeat className="w-4 h-4" />
            {state.repeatMode === 'one' && <span className="absolute text-[8px] font-bold rounded-full px-0.5" style={{ color: 'var(--accent)', backgroundColor: 'var(--bg-primary)' }}>1</span>}
          </button>
        </div>

        <div className="w-full flex items-center gap-3">
          <span className="text-[10px] font-mono w-10 text-right" style={{ color: 'var(--text-tertiary)' }}>
            {formatTime(state.currentTime)}
          </span>
          <div className="flex-1 relative group h-6 flex items-center">
            <input 
              type="range"
              min={0}
              max={currentTrack.duration || 100}
              step={0.1}
              value={state.currentTime}
              onChange={handleSeek}
              className="absolute w-full h-1 appearance-none bg-transparent rounded-full cursor-pointer z-20
                [&::-webkit-slider-thumb]:appearance-none 
                [&::-webkit-slider-thumb]:w-3 
                [&::-webkit-slider-thumb]:h-3 
                [&::-webkit-slider-thumb]:rounded-full 
                [&::-webkit-slider-thumb]:bg-[var(--text-primary)]
                [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(0,0,0,0.2)]
                [&::-webkit-slider-thumb]:opacity-0 
                group-hover:[&::-webkit-slider-thumb]:opacity-100 
                transition-all"
            />
            <div className="absolute w-full h-1 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border-color)' }}>
               <div 
                className="h-full rounded-full transition-all duration-100"
                style={{ width: `${(state.currentTime / (currentTrack.duration || 1)) * 100}%`, backgroundColor: 'var(--accent)' }}
              />
            </div>
          </div>
          <span className="text-[10px] font-mono w-10" style={{ color: 'var(--text-tertiary)' }}>
            {formatTime(currentTrack.duration)}
          </span>
        </div>
      </div>

      {/* Volume and extra controls */}
      <div className="w-1/4 flex items-center justify-end gap-6" style={{ color: 'var(--text-tertiary)' }}>
        <div className="flex items-center gap-3 w-32 group">
          <button onClick={toggleMute} className="hover:text-[var(--text-primary)] transition-colors flex-shrink-0">
            {state.isMuted || state.volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <div className="flex-1 relative h-6 flex items-center">
             <input 
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={state.isMuted ? 0 : state.volume}
              onChange={handleVolume}
              className="absolute w-full h-1 appearance-none bg-transparent rounded-full cursor-pointer z-20
                [&::-webkit-slider-thumb]:appearance-none 
                [&::-webkit-slider-thumb]:w-3 
                [&::-webkit-slider-thumb]:h-3 
                [&::-webkit-slider-thumb]:rounded-full 
                [&::-webkit-slider-thumb]:bg-[var(--text-primary)]
                [&::-webkit-slider-thumb]:opacity-0 
                group-hover:[&::-webkit-slider-thumb]:opacity-100 
                transition-all"
            />
            <div className="absolute w-full h-1 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border-color)' }}>
              <div 
                className="h-full rounded-full transition-all duration-100"
                style={{ width: `${(state.isMuted ? 0 : state.volume) * 100}%`, backgroundColor: 'var(--text-secondary)' }}
              />
            </div>
          </div>
        </div>
        <button 
          onClick={() => setShowLyrics(!showLyrics)}
          className={cn(
            "p-2 rounded-lg transition-all",
            showLyrics ? "bg-rose-500/10 text-rose-500" : "hover:text-[var(--text-primary)]"
          )}
        >
          <FileText className="w-4 h-4" />
        </button>
        <button className="hover:text-[var(--text-primary)] transition-colors">
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
