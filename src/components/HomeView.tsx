import React, { useEffect, useState } from 'react';
import { useAudio } from '../contexts/AudioContext';
import { getTrendingYouTubeMusic } from '../lib/youtube';
import { Track } from '../types';
import { Play, Pause, Youtube, Key, AlertCircle, RefreshCw } from 'lucide-react';
import { PLAYLIST } from '../data/tracks';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

const CardSkeleton = () => (
  <div className="bg-[var(--bg-tertiary)]/20 p-4 rounded-xl border border-[var(--border-color)] animate-pulse">
    <div className="w-full aspect-square bg-[var(--bg-tertiary)] rounded-lg mb-4" />
    <div className="h-4 bg-[var(--bg-tertiary)] rounded w-3/4 mb-2" />
    <div className="h-3 bg-[var(--bg-tertiary)] rounded w-1/2" />
  </div>
);

export const HomeView: React.FC = () => {
  const { youtubeApiKey, setYoutubeApiKey, playTrackNow, currentTrack, state, togglePlay } = useAudio();
  const [trending, setTrending] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [keyInput, setKeyInput] = useState(youtubeApiKey);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const loadTrending = () => {
    setLoading(true);
    setError(false);
    getTrendingYouTubeMusic(youtubeApiKey)
      .then((data) => {
        setTrending(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError(true);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadTrending();
  }, [youtubeApiKey]);

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    setYoutubeApiKey(keyInput.trim());
    alert('YouTube API Key saved!');
  };

  const quickTracks = PLAYLIST.slice(0, 6);

  return (
    <div 
      className="flex-1 h-full overflow-y-auto custom-scrollbar p-6 md:p-8 relative"
      style={{ backgroundColor: 'var(--bg-secondary)', backgroundImage: 'linear-gradient(to bottom, rgba(29, 185, 84, 0.05), transparent 300px)' }}
    >
      
      {/* Greetings */}
      <h1 className="text-3xl font-extrabold tracking-tight text-white mb-6 animate-in fade-in slide-in-from-top-4 duration-300">
        {getGreeting()}
      </h1>

      {/* Quick Access Grid (2x3 on desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {quickTracks.map((track) => {
          const isCurrent = currentTrack?.id === track.id;
          const isPlaying = isCurrent && state.status === 'playing';

          return (
            <div
              key={track.id}
              onClick={() => playTrackNow(track)}
              className="bg-[var(--bg-tertiary)]/50 hover:bg-[var(--bg-tertiary)] rounded-md flex items-center overflow-hidden transition-all duration-300 relative group cursor-pointer border border-transparent hover:border-white/5"
            >
              <img 
                src={track.coverUrl} 
                alt={track.title} 
                className="w-20 h-20 object-cover flex-shrink-0"
              />
              <div className="p-4 pr-16 min-w-0 flex-1">
                <p className="font-bold text-sm text-white truncate">{track.title}</p>
                <p className="text-xs text-[var(--text-secondary)] truncate mt-1">{track.artist}</p>
              </div>

              {/* Hover Play Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (isCurrent) {
                    togglePlay();
                  } else {
                    playTrackNow(track);
                  }
                }}
                className={cn(
                  "absolute right-4 w-11 h-11 bg-[var(--accent)] rounded-full flex items-center justify-center shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 text-black hover:scale-105 hover:bg-[var(--accent-hover)]",
                  isCurrent && "opacity-100 translate-y-0"
                )}
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current translate-x-[1px]" />
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Trending on YouTube Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2">
            <Youtube className="w-5 h-5 text-red-500" />
            <h2 className="text-2xl font-bold text-white tracking-tight">Trending on YouTube</h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">Real-time trending music streamed directly into CrayWave</p>
        </div>
        
        {error && (
          <button 
            onClick={loadTrending} 
            className="flex items-center gap-1.5 px-3 py-1 text-xs rounded-full border border-[var(--border-color)] hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)]"
          >
            <RefreshCw className="w-3 h-3" /> Retry
          </button>
        )}
      </div>

      {/* Grid of Trending Songs */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[...Array(6)].map((_, idx) => (
            <CardSkeleton key={idx} />
          ))}
        </div>
      ) : error ? (
        <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-8 text-center max-w-xl mx-auto my-6">
          <AlertCircle className="w-10 h-10 text-red-500/80 mx-auto mb-3" />
          <h3 className="font-bold text-white text-sm mb-1">Failed to fetch YouTube feed</h3>
          <p className="text-xs text-[var(--text-secondary)]">Public Invidious instances are currently rate-limited. Add an official Google YouTube API Key for maximum speed and reliability.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-12">
          {trending.map((track) => {
            const isCurrent = currentTrack?.youtubeId === track.youtubeId;
            const isPlaying = isCurrent && state.status === 'playing';

            return (
              <div
                key={track.id}
                onClick={() => playTrackNow(track)}
                className="bg-[var(--bg-tertiary)]/30 hover:bg-[var(--bg-tertiary)]/80 p-4 rounded-xl border border-[var(--border-color)] hover:border-white/5 transition-all duration-300 relative group cursor-pointer"
              >
                {/* Artwork and play overlay */}
                <div className="relative aspect-square w-full rounded-lg overflow-hidden mb-4 shadow-md bg-[var(--bg-tertiary)]">
                  <img 
                    src={track.coverUrl} 
                    alt={track.title} 
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  {/* Circular Hover Play Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isCurrent) {
                        togglePlay();
                      } else {
                        playTrackNow(track);
                      }
                    }}
                    className={cn(
                      "absolute right-3 bottom-3 w-11 h-11 bg-[var(--accent)] rounded-full flex items-center justify-center shadow-2xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 text-black hover:scale-105 hover:bg-[var(--accent-hover)] z-10",
                      isCurrent && "opacity-100 translate-y-0"
                    )}
                  >
                    {isPlaying ? (
                      <Pause className="w-5 h-5 fill-current" />
                    ) : (
                      <Play className="w-5 h-5 fill-current translate-x-[1px]" />
                    )}
                  </button>
                </div>

                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-white truncate leading-tight mb-1" title={track.title}>{track.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)] truncate">{track.artist}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* YouTube API Config Panel */}
      <div 
        className="rounded-xl p-6 border flex flex-col md:flex-row items-center justify-between gap-6"
        style={{ 
          backgroundColor: 'var(--bg-tertiary)', 
          borderColor: 'var(--border-color)',
        }}
      >
        <div className="flex items-start gap-4 max-w-xl">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 flex-shrink-0">
            <Key className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">Add Official YouTube API Key</h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
              Unlock fast, official search and trending updates from YouTube. Get a free API Key from the Google Cloud Console (YouTube Data API v3). Your key is stored securely in your browser's local storage and never shared.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveKey} className="w-full md:w-auto flex flex-col sm:flex-row gap-2 flex-shrink-0">
          <input 
            type="password"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="AIzaSy..."
            className="px-4 py-2 text-xs rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-white focus:outline-none focus:ring-1 focus:ring-[var(--accent)] w-full sm:w-64"
          />
          <button 
            type="submit"
            className="px-4 py-2 text-xs font-bold rounded-lg bg-white text-black hover:bg-neutral-200 transition-colors uppercase tracking-wider whitespace-nowrap"
          >
            Save Key
          </button>
        </form>
      </div>

    </div>
  );
};
