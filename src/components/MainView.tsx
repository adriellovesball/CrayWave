import React, { useEffect, useState } from 'react';
import { useAudio } from '../contexts/AudioContext';
import { LyricsView } from './LyricsView';
import { TOP_ARTISTS, GENRES } from '../data/tracks';
import { jamendoProvider } from '../services/jamendoProvider';
import { musicService } from '../services/musicService';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, Heart, Plus, Clock, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';
import { Track } from '../types';

function formatDuration(seconds: number) {
  if (!seconds || isNaN(seconds)) return '3:45';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const MainView: React.FC = () => {
  const { 
    currentTrack, state, queue, playTrack, togglePlay, 
    showLyrics, setShowLyrics, setView, toggleLikeTrack, isLiked,
    history, likedTracks, addToQueue
  } = useAudio();

  const [trendingTracks, setTrendingTracks] = useState<Track[]>([]);
  const [recommendedTracks, setRecommendedTracks] = useState<Track[]>([]);
  const [selectedGenreTracks, setSelectedGenreTracks] = useState<{ genre: string; tracks: Track[] } | null>(null);
  const [isLoadingGenre, setIsLoadingGenre] = useState(false);

  // Load live trending & recommendations from Jamendo on mount
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const [trending, recs] = await Promise.all([
          jamendoProvider.getTrendingTracks(8),
          musicService.getRecommendations(likedTracks, history),
        ]);
        if (isMounted) {
          if (trending.length > 0) setTrendingTracks(trending);
          if (recs.length > 0) setRecommendedTracks(recs);
        }
      } catch (err) {
        console.warn('Failed to load discovery tracks:', err);
      }
    })();

    return () => { isMounted = false; };
  }, [likedTracks.length, history.length]);

  const handleGenreClick = async (genreName: string) => {
    setIsLoadingGenre(true);
    const cleanName = genreName.replace('\n', ' ');
    const tracks = await jamendoProvider.getTracksByGenre(cleanName, 8);
    setSelectedGenreTracks({ genre: cleanName, tracks });
    setIsLoadingGenre(false);
  };

  const heroTrack = trendingTracks[0] || queue[0] || currentTrack;
  const isHeroPlaying = currentTrack.id === heroTrack.id && state.status === 'playing';

  return (
    <div 
      className="flex-1 h-full relative overflow-y-auto custom-scrollbar flex flex-col p-6 xl:p-8 space-y-8 transition-colors duration-300 select-none"
      style={{ backgroundColor: 'var(--bg-app)' }}
    >
      <AnimatePresence>
        {showLyrics && <LyricsView key="lyrics" onClose={() => setShowLyrics(false)} />}
      </AnimatePresence>

      {/* 1. Hero Feature Banner: Trending New Hits */}
      <section className="relative w-full rounded-3xl overflow-hidden bg-gradient-to-r from-[#121419] via-[#151821] to-[#0c0d11] border border-[#1e222d] min-h-[220px] lg:min-h-[240px] flex items-center p-7 lg:p-9 shadow-lg group">
        <div className="relative z-10 max-w-md">
          <p className="text-[11px] font-semibold text-[#8e95a5] uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#587bf8]" />
            <span>Trending New Hits</span>
          </p>
          <h1 className="text-3xl lg:text-4xl font-extrabold text-white tracking-tight mb-2 truncate">
            {heroTrack.title}
          </h1>
          <p className="text-xs text-[#8e95a5] font-medium mb-6">
            <span 
              onClick={() => setView('artist', { artistName: heroTrack.artist })} 
              className="text-white hover:text-[#587bf8] cursor-pointer transition-colors font-semibold mr-2"
            >
              {heroTrack.artist}
            </span>
            <span className="text-[#525968]">•</span>
            <span className="ml-2 font-mono text-[11px] text-[#8e95a5]">{heroTrack.plays || '100k+ Plays'}</span>
          </p>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => {
                if (currentTrack.id === heroTrack.id) togglePlay();
                else playTrack(heroTrack, trendingTracks.length > 0 ? trendingTracks : queue);
              }}
              className="bg-[#587bf8] hover:bg-[#4a6ee8] text-white px-6 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 shadow-md shadow-[#587bf8]/20 transition-all hover:scale-105 active:scale-95"
            >
              {isHeroPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>Listen Now</span>
            </button>
            <button 
              onClick={() => toggleLikeTrack(heroTrack)}
              className={cn(
                "w-9 h-9 rounded-full border border-[#272b38] bg-[#161821]/80 backdrop-blur-md flex items-center justify-center transition-all hover:scale-105 active:scale-95",
                isLiked(heroTrack.id) ? "text-[#587bf8] border-[#587bf8]" : "text-[#8e95a5] hover:text-white"
              )}
            >
              <Heart className={cn("w-4 h-4", isLiked(heroTrack.id) ? "fill-current" : "")} />
            </button>
          </div>
        </div>

        {/* Hero Background Artist Image Blend */}
        <div className="absolute right-0 top-0 bottom-0 w-1/2 lg:w-3/5 overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-[#121419] via-[#121419]/40 to-transparent z-10" />
          <img 
            src={heroTrack.coverUrl} 
            alt={heroTrack.artist} 
            className="w-full h-full object-cover object-center scale-105 group-hover:scale-110 transition-transform duration-1000 opacity-80"
          />
        </div>
      </section>

      {/* 2. Recently Played Section (if user has history) */}
      {history.length > 0 && (
        <section className="w-full">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#587bf8]" />
              <span>Recently Played</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {history.slice(0, 6).map((track) => (
              <div
                key={track.id}
                onClick={() => playTrack(track, history)}
                className="bg-[#14161d] hover:bg-[#191c26] border border-[#1e222d] hover:border-[#272b38] rounded-xl p-3 cursor-pointer transition-all duration-200 group"
              >
                <div className="w-full aspect-square rounded-lg overflow-hidden mb-2.5 border border-white/10 shadow-md relative">
                  <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  {currentTrack.id === track.id && state.status === 'playing' && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <Pause className="w-4 h-4 text-white fill-current" />
                    </div>
                  )}
                </div>
                <h4 className="text-xs font-semibold text-white truncate w-full group-hover:text-[#587bf8] transition-colors">
                  {track.title}
                </h4>
                <p className="text-[10px] text-[#8e95a5] truncate mt-0.5 w-full">
                  {track.artist}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. Recommended For You Section */}
      {recommendedTracks.length > 0 && (
        <section className="w-full">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-sm font-bold text-white tracking-wide">Recommended For You</h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {recommendedTracks.slice(0, 6).map((track) => (
              <div
                key={track.id}
                onClick={() => playTrack(track, recommendedTracks)}
                className="bg-[#14161d] hover:bg-[#191c26] border border-[#1e222d] hover:border-[#272b38] rounded-xl p-3 cursor-pointer transition-all duration-200 group"
              >
                <div className="w-full aspect-square rounded-lg overflow-hidden mb-2.5 border border-white/10 shadow-md relative">
                  <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  {currentTrack.id === track.id && state.status === 'playing' && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <Pause className="w-4 h-4 text-white fill-current" />
                    </div>
                  )}
                </div>
                <h4 className="text-xs font-semibold text-white truncate w-full group-hover:text-[#587bf8] transition-colors">
                  {track.title}
                </h4>
                <p className="text-[10px] text-[#8e95a5] truncate mt-0.5 w-full">
                  {track.artist}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. Top Artists Section */}
      <section className="w-full">
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-sm font-bold text-white tracking-wide">Top Artists</h2>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {TOP_ARTISTS.map((artist) => (
            <div
              key={artist.id}
              onClick={() => setView('artist', { artistName: artist.name })}
              className="bg-[#14161d] hover:bg-[#191c26] border border-[#1e222d] hover:border-[#272b38] rounded-xl p-3 flex flex-col items-center text-center cursor-pointer transition-all duration-200 group"
            >
              <div className="w-14 h-14 rounded-full overflow-hidden mb-2.5 border border-white/10 group-hover:border-[#587bf8] transition-colors relative shadow-md">
                <img 
                  src={artist.avatarUrl} 
                  alt={artist.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                />
              </div>
              <h4 className="text-xs font-semibold text-white truncate w-full group-hover:text-[#587bf8] transition-colors">
                {artist.name}
              </h4>
              <p className="text-[10px] text-[#525968] font-mono mt-0.5 truncate w-full">
                {artist.plays}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Lower Section: Genres (Left) & Top Charts (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Genres Grid */}
        <section className="lg:col-span-5 bg-[#14161d] border border-[#1e222d] rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white tracking-wide">Genres</h3>
            {selectedGenreTracks && (
              <button 
                onClick={() => setSelectedGenreTracks(null)} 
                className="text-[10px] text-[#587bf8] hover:underline"
              >
                Clear filter
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {GENRES.map((genre) => (
              <div
                key={genre.id}
                onClick={() => handleGenreClick(genre.title)}
                className={cn(
                  "rounded-xl p-3.5 border transition-all cursor-pointer font-bold text-xs whitespace-pre-line flex flex-col justify-end min-h-[70px] shadow-sm hover:scale-[1.02] active:scale-[0.98]",
                  genre.bgColor
                )}
              >
                <span>{genre.title}</span>
              </div>
            ))}
          </div>

          {/* Genre tracks drawer when a genre is clicked */}
          {selectedGenreTracks && (
            <div className="mt-4 pt-4 border-t border-[#1e222d] space-y-1.5">
              <h4 className="text-xs font-bold text-white mb-2">
                Top {selectedGenreTracks.genre} Tracks
              </h4>
              {selectedGenreTracks.tracks.map((t) => (
                <div
                  key={t.id}
                  onClick={() => playTrack(t, selectedGenreTracks.tracks)}
                  className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-white/5 cursor-pointer text-xs"
                >
                  <img src={t.coverUrl} className="w-7 h-7 rounded object-cover" alt="" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white truncate">{t.title}</p>
                    <p className="text-[10px] text-[#8e95a5] truncate">{t.artist}</p>
                  </div>
                  <Play className="w-3 h-3 text-[#587bf8]" />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Top Charts Table */}
        <section className="lg:col-span-7 bg-[#14161d] border border-[#1e222d] rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white tracking-wide">Top Charts</h3>
          </div>

          <div className="space-y-1.5">
            {(trendingTracks.length > 0 ? trendingTracks.slice(0, 6) : queue.slice(0, 6)).map((track, idx) => {
              const isCurrent = currentTrack.id === track.id;
              const isPlaying = isCurrent && state.status === 'playing';
              const rank = (idx + 1).toString().padStart(2, '0');

              return (
                <div
                  key={track.id}
                  onClick={() => playTrack(track, trendingTracks.length > 0 ? trendingTracks : queue)}
                  className={cn(
                    "flex items-center gap-3.5 px-3 py-2 rounded-xl transition-all group cursor-pointer border border-transparent",
                    isCurrent 
                      ? "bg-[#191c26] border-[#272b38]" 
                      : "hover:bg-[#181b24] hover:border-[#1e222d]"
                  )}
                >
                  {/* Rank Number */}
                  <span className="text-[11px] font-mono text-[#525968] w-5 text-center shrink-0">
                    {rank}
                  </span>

                  {/* Compact Cover Thumbnail */}
                  <div className="relative w-9 h-9 rounded-lg overflow-hidden shrink-0 border border-white/5">
                    <img 
                      src={track.coverUrl} 
                      alt={track.title} 
                      className="w-full h-full object-cover" 
                    />
                    {isCurrent && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        {isPlaying ? (
                          <Pause className="w-3 h-3 text-white fill-current" />
                        ) : (
                          <Play className="w-3 h-3 text-white fill-current" />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Title & Artist */}
                  <div className="flex-1 min-w-0">
                    <h5 className={cn(
                      "text-xs font-semibold truncate transition-colors",
                      isCurrent ? "text-[#587bf8]" : "text-white group-hover:text-[#587bf8]"
                    )}>
                      {track.title}
                    </h5>
                    <p className="text-[10px] text-[#8e95a5] truncate">
                      {track.artist}
                    </p>
                  </div>

                  {/* Duration */}
                  <span className="text-[11px] font-mono text-[#525968] shrink-0">
                    {formatDuration(track.duration)}
                  </span>

                  {/* Action Icons */}
                  <div className="flex items-center gap-1 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={(e) => { e.stopPropagation(); toggleLikeTrack(track); }}
                      className={cn(
                        "p-1 rounded hover:text-white transition-colors",
                        isLiked(track.id) ? "text-[#587bf8] opacity-100" : "text-[#8e95a5]"
                      )}
                      title="Like"
                    >
                      <Heart className={cn("w-3.5 h-3.5", isLiked(track.id) ? "fill-current" : "")} />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); addToQueue(track); }}
                      className="p-1 text-[#8e95a5] hover:text-white transition-colors"
                      title="Add to queue"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};


