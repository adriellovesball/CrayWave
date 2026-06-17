import React from 'react';
import { useAudio } from '../contexts/AudioContext';
import { 
  Play, Pause, SkipBack, SkipForward, Repeat, Shuffle, 
  Volume2, VolumeX, Maximize2, FileText, Heart, Tv 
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
    setVolume, toggleMute, currentTrack, updateTrackRating,
    toggleShuffle, setRepeatMode, showLyrics, setShowLyrics, setView, view
  } = useAudio();

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    seek(parseFloat(e.target.value));
  };

  const handleVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(parseFloat(e.target.value));
  };

  const isLiked = currentTrack?.rating === 5;
  
  const handleLike = () => {
    if (currentTrack) {
      updateTrackRating(currentTrack.id, isLiked ? 0 : 5);
    }
  };

  if (!currentTrack) return null;

  return (
    <div 
      className="h-24 px-6 flex items-center justify-between border-t transition-colors duration-300 bg-[var(--bg-primary)]"
      style={{ borderColor: 'var(--border-color)' }}
    >
      {/* 1. Left Section: Now Playing Artwork & Details */}
      <div className="w-1/4 flex items-center gap-4 min-w-0">
        <motion.div 
          layoutId="player-artwork"
          className="w-14 h-14 rounded overflow-hidden flex-shrink-0 border shadow-md relative cursor-pointer"
          style={{ borderColor: 'var(--border-color)' }}
          onClick={() => setView('playing')}
        >
          <img src={currentTrack.coverUrl} className="w-full h-full object-cover" alt="" />
        </motion.div>
        <div className="min-w-0 flex-1">
          <h4 
            className="text-sm font-bold truncate text-white hover:underline cursor-pointer leading-tight mb-0.5"
            onClick={() => setView('playing')}
          >
            {currentTrack.title}
          </h4>
          <p 
            onClick={() => setView('artist', currentTrack.artist)}
            className="text-xs hover:text-white cursor-pointer truncate transition-colors font-medium text-[var(--text-secondary)]"
          >
            {currentTrack.artist}
          </p>
        </div>
        
        {/* Liked Heart Button */}
        <button 
          onClick={handleLike}
          className="text-[var(--text-secondary)] hover:text-white transition-colors flex-shrink-0 p-1"
          title={isLiked ? "Unlike" : "Like"}
        >
          <Heart 
            className={cn(
              "w-4.5 h-4.5 transition-all duration-200", 
              isLiked ? "text-[var(--accent)] fill-[var(--accent)] scale-110" : "text-neutral-400 hover:scale-105"
            )} 
          />
        </button>
      </div>

      {/* 2. Center Section: Playback Controls & Progress Bar */}
      <div className="flex-1 flex flex-col items-center gap-2 max-w-2xl px-4">
        {/* Buttons Row */}
        <div className="flex items-center gap-5">
          {/* Shuffle */}
          <div className="flex flex-col items-center h-7 justify-center">
            <button 
              onClick={toggleShuffle}
              className="transition-colors p-1 hover:text-white"
              style={{ color: state.isShuffle ? 'var(--accent)' : 'var(--text-secondary)' }}
              title="Shuffle"
            >
              <Shuffle className="w-4 h-4" />
            </button>
            {state.isShuffle && <div className="w-1 h-1 bg-[var(--accent)] rounded-full" />}
          </div>
          
          {/* Previous */}
          <button 
            onClick={previous} 
            className="transition-colors hover:text-white text-[var(--text-secondary)] p-1 hover:scale-105"
            title="Previous"
          >
            <SkipBack className="w-4.5 h-4.5 fill-current" />
          </button>

          {/* Play/Pause Circle */}
          <button 
            onClick={togglePlay}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow bg-white text-black"
            title={state.status === 'playing' ? 'Pause' : 'Play'}
          >
            {state.status === 'playing' ? (
              <Pause className="w-4 h-4 fill-current text-black" />
            ) : (
              <Play className="w-4 h-4 fill-current text-black translate-x-[1px]" />
            )}
          </button>

          {/* Next */}
          <button 
            onClick={next} 
            className="transition-colors hover:text-white text-[var(--text-secondary)] p-1 hover:scale-105"
            title="Next"
          >
            <SkipForward className="w-4.5 h-4.5 fill-current" />
          </button>

          {/* Repeat */}
          <div className="flex flex-col items-center h-7 justify-center">
            <button 
              onClick={() => setRepeatMode(state.repeatMode === 'off' ? 'all' : state.repeatMode === 'all' ? 'one' : 'off')}
              className="transition-colors p-1 hover:text-white relative"
              style={{ color: state.repeatMode !== 'off' ? 'var(--accent)' : 'var(--text-secondary)' }}
              title={`Repeat: ${state.repeatMode}`}
            >
              <Repeat className="w-4 h-4" />
              {state.repeatMode === 'one' && (
                <span className="absolute -top-1 -right-1 text-[7px] font-extrabold rounded-full px-0.5 bg-black text-[var(--accent)]">
                  1
                </span>
              )}
            </button>
            {state.repeatMode !== 'off' && <div className="w-1 h-1 bg-[var(--accent)] rounded-full" />}
          </div>
        </div>

        {/* Progress Bar Row */}
        <div className="w-full flex items-center gap-2">
          <span className="text-[10px] font-medium min-w-[32px] text-right text-[var(--text-tertiary)] select-none">
            {formatTime(state.currentTime)}
          </span>
          
          <div className="flex-1 relative group h-5 flex items-center">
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
                [&::-webkit-slider-thumb]:bg-white
                [&::-webkit-slider-thumb]:opacity-0 
                group-hover:[&::-webkit-slider-thumb]:opacity-100 
                transition-all"
            />
            {/* Custom slider backgrounds */}
            <div className="absolute w-full h-1 rounded-full bg-neutral-800 overflow-hidden">
               <div 
                className="h-full rounded-full transition-all duration-100 group-hover:bg-[var(--accent)]"
                style={{ 
                  width: `${(state.currentTime / (currentTrack.duration || 1)) * 100}%`, 
                  backgroundColor: 'var(--text-primary)' 
                }}
              />
            </div>
          </div>
          
          <span className="text-[10px] font-medium min-w-[32px] text-[var(--text-tertiary)] select-none">
            {formatTime(currentTrack.duration)}
          </span>
        </div>
      </div>

      {/* 3. Right Section: Extra Utility Controls */}
      <div className="w-1/4 flex items-center justify-end gap-3 text-[var(--text-secondary)]">
        {/* Toggle Immersive View */}
        <button 
          onClick={() => setView(view === 'playing' ? 'home' : 'playing')}
          className={cn("p-1.5 rounded transition-colors hover:text-white", view === 'playing' && "text-[var(--accent)]")}
          title="Toggle Immersive Player"
        >
          <Tv className="w-4.5 h-4.5" />
        </button>

        {/* Lyrics drawer toggle */}
        <button 
          onClick={() => setShowLyrics(!showLyrics)}
          className={cn(
            "p-1.5 rounded transition-colors hover:text-white",
            showLyrics ? "text-[var(--accent)]" : ""
          )}
          title="Lyrics"
        >
          <FileText className="w-4.5 h-4.5" />
        </button>

        {/* Volume controls */}
        <div className="flex items-center gap-2 w-28 group/vol relative">
          <button 
            onClick={toggleMute} 
            className="hover:text-white transition-colors p-1"
            title={state.isMuted ? "Unmute" : "Mute"}
          >
            {state.isMuted || state.volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          
          <div className="flex-1 relative h-5 flex items-center">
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
                [&::-webkit-slider-thumb]:bg-white 
                [&::-webkit-slider-thumb]:opacity-0 
                group-hover/vol:[&::-webkit-slider-thumb]:opacity-100 
                transition-all"
            />
            <div className="absolute w-full h-1 rounded-full bg-neutral-800 overflow-hidden">
              <div 
                className="h-full rounded-full transition-all duration-100 group-hover/vol:bg-[var(--accent)]"
                style={{ 
                  width: `${(state.isMuted ? 0 : state.volume) * 100}%`, 
                  backgroundColor: 'var(--text-secondary)' 
                }}
              />
            </div>
          </div>
        </div>

        {/* Maximize */}
        <button 
          onClick={() => {
            const el = document.documentElement;
            if (!document.fullscreenElement) {
              el.requestFullscreen().catch(err => console.error(err));
            } else {
              document.exitFullscreen();
            }
          }}
          className="hover:text-white transition-colors p-1"
          title="Fullscreen"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
