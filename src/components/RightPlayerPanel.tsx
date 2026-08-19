import React from 'react';
import { useAudio } from '../contexts/AudioContext';
import { 
  Play, Pause, SkipBack, SkipForward, Shuffle, Repeat,
  ListMusic, ChevronUp, ChevronDown, Volume2, VolumeX, Maximize2, AlertCircle
} from 'lucide-react';
import { Visualizer } from './Visualizer';
import { cn } from '../lib/utils';

function formatTime(seconds: number) {
  if (!seconds || isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const RightPlayerPanel: React.FC = () => {
  const { 
    currentTrack, state, togglePlay, next, previous, seek,
    toggleShuffle, setRepeatMode, showLyrics, setShowLyrics,
    setVolume, toggleMute, setView, showQueue, setShowQueue,
    setShowFullScreen, errorMessage, clearError
  } = useAudio();

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    seek(parseFloat(e.target.value));
  };

  const progressPercent = currentTrack.duration > 0 
    ? (state.currentTime / currentTrack.duration) * 100 
    : 0;

  return (
    <aside className="w-[300px] xl:w-[320px] h-full flex flex-col justify-between p-5 border-l shrink-0 transition-colors duration-300 relative select-none"
           style={{ 
             backgroundColor: 'var(--bg-card)', 
             borderColor: 'var(--border-color)' 
           }}>
      {/* Top Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold tracking-wide text-white">Player</h3>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setShowQueue(!showQueue)}
            className={cn(
              "p-1.5 rounded-md transition-colors",
              showQueue ? "bg-[#587bf8]/20 text-[#587bf8]" : "text-white/50 hover:text-white hover:bg-white/5"
            )}
            title="Queue"
          >
            <ListMusic className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setShowFullScreen(true)}
            className="p-1.5 rounded-md text-white/50 hover:text-white hover:bg-white/5 transition-colors"
            title="Full Screen Player"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Error notification banner if stream fails */}
      {errorMessage && (
        <div className="mb-3 p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-[11px] flex items-center justify-between">
          <div className="flex items-center gap-1.5 min-w-0">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{errorMessage}</span>
          </div>
          <button onClick={clearError} className="text-white/60 hover:text-white ml-2 text-xs">&times;</button>
        </div>
      )}

      {/* Main Track Display Area */}
      <div className="flex-1 flex flex-col items-center justify-center min-h-0 py-2">
        {/* Cover Artwork - Compact and rounded */}
        <div className="relative w-44 h-44 sm:w-48 sm:h-48 rounded-2xl overflow-hidden shadow-2xl mb-5 group border border-white/5">
          <img 
            src={currentTrack.coverUrl} 
            alt={currentTrack.title} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          {state.status === 'playing' && (
            <div className="absolute top-2 right-2 flex items-end gap-[2px] h-4 bg-black/40 backdrop-blur-md px-1.5 py-1 rounded-full">
              <span className="w-1 bg-white rounded-full animate-pulse h-3" />
              <span className="w-1 bg-white rounded-full animate-pulse h-2 delay-75" />
              <span className="w-1 bg-white rounded-full animate-pulse h-3.5 delay-150" />
            </div>
          )}
        </div>

        {/* Track Title & Artist */}
        <div className="text-center w-full px-2">
          <h4 className="text-lg font-bold text-white truncate leading-snug">
            {currentTrack.title}
          </h4>
          <p 
            onClick={() => setView('artist', { artistName: currentTrack.artist })}
            className="text-xs text-white/60 hover:text-white cursor-pointer font-medium truncate mt-0.5 transition-colors"
          >
            {currentTrack.artist}
          </p>
          <p className="text-[11px] text-white/30 truncate mt-0.5 font-mono">
            {currentTrack.year || currentTrack.album || 'CrayWave Music'}
          </p>
        </div>

        {/* Progress Bar & Timers */}
        <div className="w-full mt-6 px-1">
          <div className="flex items-center justify-between text-[10px] font-mono text-white/40 mb-1.5">
            <span>{formatTime(state.currentTime)}</span>
            <span>{formatTime(currentTrack.duration)}</span>
          </div>

          <div className="relative group h-4 flex items-center">
            <input 
              type="range"
              min={0}
              max={currentTrack.duration || 100}
              step={0.1}
              value={state.currentTime}
              onChange={handleSeek}
              className="absolute w-full h-1 appearance-none bg-transparent rounded-full cursor-pointer z-20
                [&::-webkit-slider-thumb]:appearance-none 
                [&::-webkit-slider-thumb]:w-2.5 
                [&::-webkit-slider-thumb]:h-2.5 
                [&::-webkit-slider-thumb]:rounded-full 
                [&::-webkit-slider-thumb]:bg-white
                [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(255,255,255,0.8)]
                [&::-webkit-slider-thumb]:opacity-0 
                group-hover:[&::-webkit-slider-thumb]:opacity-100 
                transition-all"
            />
            <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-white rounded-full transition-all duration-100"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Blue Player Control Container */}
      <div className="w-full bg-[#587bf8] rounded-2xl p-4 flex flex-col items-center justify-between shadow-lg text-white mt-3">
        <div className="w-full flex items-center justify-between px-2 mb-2">
          {/* Shuffle */}
          <button 
            onClick={toggleShuffle}
            className={cn(
              "p-1.5 transition-colors",
              state.isShuffle ? "text-white opacity-100 scale-110" : "text-white/60 hover:text-white"
            )}
            title="Shuffle"
          >
            <Shuffle className="w-4 h-4" />
          </button>

          {/* Previous */}
          <button 
            onClick={previous}
            className="p-1.5 text-white/80 hover:text-white hover:scale-110 transition-all"
            title="Previous Track"
          >
            <SkipBack className="w-4 h-4 fill-current" />
          </button>

          {/* Play/Pause Main Circle */}
          <button 
            onClick={togglePlay}
            className="w-11 h-11 rounded-full bg-white text-[#587bf8] flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-md"
            title={state.status === 'playing' ? 'Pause' : 'Play'}
          >
            {state.status === 'playing' ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current translate-x-[1px]" />
            )}
          </button>

          {/* Next */}
          <button 
            onClick={next}
            className="p-1.5 text-white/80 hover:text-white hover:scale-110 transition-all"
            title="Next Track"
          >
            <SkipForward className="w-4 h-4 fill-current" />
          </button>

          {/* Repeat */}
          <button 
            onClick={() => setRepeatMode(state.repeatMode === 'off' ? 'all' : state.repeatMode === 'all' ? 'one' : 'off')}
            className={cn(
              "p-1.5 transition-colors relative",
              state.repeatMode !== 'off' ? "text-white opacity-100" : "text-white/60 hover:text-white"
            )}
            title="Repeat"
          >
            <Repeat className="w-4 h-4" />
            {state.repeatMode === 'one' && (
              <span className="absolute -top-1 -right-1 text-[8px] font-bold bg-white text-[#587bf8] rounded-full px-1">1</span>
            )}
          </button>
        </div>

        {/* LYRICS Toggle Button */}
        <button 
          onClick={() => setShowLyrics(!showLyrics)}
          className="w-full flex items-center justify-center gap-1 text-[11px] font-semibold tracking-wider uppercase text-white/80 hover:text-white pt-1 transition-colors"
        >
          {showLyrics ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          <span>Lyrics</span>
        </button>
      </div>

      {/* Mini Visualizer / Volume footer */}
      <div className="flex items-center justify-between gap-3 mt-3 pt-2 border-t border-white/5 px-1">
        <div className="w-24">
          <Visualizer />
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={toggleMute} 
            className="text-white/40 hover:text-white transition-colors"
            title="Mute / Unmute"
          >
            {state.isMuted || state.volume === 0 ? (
              <VolumeX className="w-3.5 h-3.5" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
          </button>
          <input 
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={state.isMuted ? 0 : state.volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-16 h-1 accent-[#587bf8] bg-white/10 rounded-full cursor-pointer"
          />
        </div>
      </div>
    </aside>
  );
};

