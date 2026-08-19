import React from 'react';
import { useAudio } from '../contexts/AudioContext';
import { Visualizer } from './Visualizer';
import { Rating } from './Rating';
import { 
  X, Play, Pause, SkipBack, SkipForward, Shuffle, Repeat,
  Volume2, VolumeX, Heart, ListMusic, FileText, Share2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

function formatTime(seconds: number) {
  if (!seconds || isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const FullScreenPlayer: React.FC = () => {
  const { 
    currentTrack, state, togglePlay, next, previous, seek, 
    setVolume, toggleMute, toggleShuffle, setRepeatMode, 
    toggleLikeTrack, isLiked, showLyrics, setShowLyrics, 
    setShowFullScreen, setShowQueue 
  } = useAudio();

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    seek(parseFloat(e.target.value));
  };

  const progressPercent = currentTrack.duration > 0 
    ? (state.currentTime / currentTrack.duration) * 100 
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 z-50 bg-[#090a0d] flex flex-col justify-between p-8 md:p-14 overflow-hidden select-none"
    >
      {/* Background artwork blur */}
      <div 
        className="absolute inset-0 bg-cover bg-center blur-[120px] opacity-20 scale-125 pointer-events-none"
        style={{ backgroundImage: `url(${currentTrack.coverUrl})` }}
      />

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-[#587bf8] animate-pulse" />
          <span className="text-[11px] font-mono uppercase tracking-widest text-[#8e95a5]">
            Playing from {currentTrack.album || 'CrayWave Library'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowLyrics(!showLyrics)}
            className={cn(
              "px-3.5 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition-all",
              showLyrics ? "bg-[#587bf8] text-white border-[#587bf8]" : "border-white/10 text-[#8e95a5] hover:text-white"
            )}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Lyrics</span>
          </button>

          <button
            onClick={() => setShowFullScreen(false)}
            className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 text-[#8e95a5] hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center Artwork & Visualizer */}
      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-20 my-auto py-6">
        {/* Artwork */}
        <div className="relative group">
          <div className="w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 rounded-3xl overflow-hidden shadow-2xl border border-white/10">
            <img src={currentTrack.coverUrl} alt={currentTrack.title} className="w-full h-full object-cover" />
          </div>
        </div>

        {/* Info & Spectrum */}
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left max-w-lg w-full">
          <span className="text-xs font-mono uppercase tracking-widest text-[#587bf8] px-2 py-0.5 bg-[#587bf8]/10 rounded-full mb-3 inline-block">
            {currentTrack.provider} audio
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-2 truncate w-full">
            {currentTrack.title}
          </h2>
          <p className="text-base text-[#8e95a5] font-semibold mb-6">
            {currentTrack.artist} • <span className="text-[#525968] font-normal">{currentTrack.album}</span>
          </p>

          <div className="w-full max-w-md my-4">
            <Visualizer />
          </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="relative z-10 max-w-2xl mx-auto w-full flex flex-col items-center gap-4">
        {/* Seeker */}
        <div className="w-full">
          <div className="flex items-center justify-between text-xs font-mono text-[#8e95a5] mb-2">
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
              className="absolute w-full h-1.5 appearance-none bg-transparent rounded-full cursor-pointer z-20
                [&::-webkit-slider-thumb]:appearance-none
                [&::-webkit-slider-thumb]:w-3.5
                [&::-webkit-slider-thumb]:h-3.5
                [&::-webkit-slider-thumb]:rounded-full
                [&::-webkit-slider-thumb]:bg-white
                [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(255,255,255,0.8)]
                transition-all"
            />
            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-[#587bf8] rounded-full" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-8">
          <button
            onClick={toggleShuffle}
            className={cn("p-2 transition-colors", state.isShuffle ? "text-[#587bf8]" : "text-[#8e95a5] hover:text-white")}
            title="Shuffle"
          >
            <Shuffle className="w-5 h-5" />
          </button>

          <button onClick={previous} className="text-[#8e95a5] hover:text-white hover:scale-110 transition-all">
            <SkipBack className="w-6 h-6 fill-current" />
          </button>

          <button
            onClick={togglePlay}
            className="w-14 h-14 rounded-full bg-[#587bf8] text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xl shadow-[#587bf8]/30"
          >
            {state.status === 'playing' ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current translate-x-[1px]" />}
          </button>

          <button onClick={next} className="text-[#8e95a5] hover:text-white hover:scale-110 transition-all">
            <SkipForward className="w-6 h-6 fill-current" />
          </button>

          <button
            onClick={() => setRepeatMode(state.repeatMode === 'off' ? 'all' : state.repeatMode === 'all' ? 'one' : 'off')}
            className={cn("p-2 transition-colors relative", state.repeatMode !== 'off' ? "text-[#587bf8]" : "text-[#8e95a5] hover:text-white")}
            title="Repeat"
          >
            <Repeat className="w-5 h-5" />
            {state.repeatMode === 'one' && <span className="absolute -top-1 -right-1 text-[8px] font-bold bg-[#587bf8] text-white rounded-full px-1">1</span>}
          </button>
        </div>
      </div>
    </motion.div>
  );
};
