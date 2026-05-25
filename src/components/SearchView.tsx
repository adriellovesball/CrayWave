import React, { useEffect, useState } from 'react';
import { useAudio } from '../contexts/AudioContext';
import { searchYouTube } from '../lib/youtube';
import { Track } from '../types';
import { Play, Pause, Plus, ListMusic, Music, AlertCircle, HelpCircle } from 'lucide-react';
import { cn } from '../lib/utils';

const CATEGORIES = [
  { id: '1', title: 'Pop', query: 'Pop hits', gradient: 'from-pink-500 to-violet-600', img: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=200' },
  { id: '2', title: 'Hip-Hop', query: 'Hip hop music', gradient: 'from-orange-500 to-rose-600', img: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?auto=format&fit=crop&q=80&w=200' },
  { id: '3', title: 'Electronic', query: 'Dance electronic music', gradient: 'from-emerald-500 to-teal-600', img: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=200' },
  { id: '4', title: 'Rock', query: 'Rock classics', gradient: 'from-zinc-700 to-red-700', img: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&q=80&w=200' },
  { id: '5', title: 'Chill', query: 'Chill study beats lofi', gradient: 'from-cyan-500 to-blue-600', img: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&q=80&w=200' },
  { id: '6', title: 'Afrobeats', query: 'Afrobeats current hits', gradient: 'from-amber-500 to-yellow-600', img: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=200' },
  { id: '7', title: 'R&B', query: 'R&B tracks', gradient: 'from-fuchsia-500 to-indigo-700', img: 'https://images.unsplash.com/photo-1487180142328-0c4e37023af5?auto=format&fit=crop&q=80&w=200' },
  { id: '8', title: 'Acoustic', query: 'Acoustic guitar instrumental', gradient: 'from-lime-500 to-green-600', img: 'https://images.unsplash.com/photo-1510915228340-29c85a43dcfe?auto=format&fit=crop&q=80&w=200' },
];

const RowSkeleton = () => (
  <div className="grid grid-cols-[auto_1fr_1fr_auto] gap-4 px-4 py-3 rounded-lg items-center border border-[var(--border-color)] animate-pulse bg-[var(--bg-tertiary)]/10">
    <div className="w-10 h-5 bg-[var(--bg-tertiary)] rounded" />
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 bg-[var(--bg-tertiary)] rounded flex-shrink-0" />
      <div className="space-y-1.5 w-40">
        <div className="h-4 bg-[var(--bg-tertiary)] rounded w-full" />
        <div className="h-3 bg-[var(--bg-tertiary)] rounded w-2/3" />
      </div>
    </div>
    <div className="h-4 bg-[var(--bg-tertiary)] rounded w-32" />
    <div className="w-20 h-8 bg-[var(--bg-tertiary)] rounded" />
  </div>
);

export const SearchView: React.FC = () => {
  const { 
    searchQuery, setSearchQuery, youtubeApiKey, playTrackNow, 
    currentTrack, state, togglePlay, addTracks 
  } = useAudio();
  
  const [results, setResults] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(false);

    const delayDebounce = setTimeout(() => {
      searchYouTube(searchQuery, youtubeApiKey)
        .then((data) => {
          setResults(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setError(true);
          setLoading(false);
        });
    }, 450); // 450ms debounce

    return () => clearTimeout(delayDebounce);
  }, [searchQuery, youtubeApiKey]);

  const handleQueueTrack = (e: React.MouseEvent, track: Track) => {
    e.stopPropagation();
    addTracks([track]);
    alert(`"${track.title}" added to queue.`);
  };

  return (
    <div 
      className="flex-1 h-full overflow-y-auto custom-scrollbar p-6 md:p-8"
      style={{ backgroundColor: 'var(--bg-secondary)' }}
    >
      
      {/* 1. Browse Categories (When search is empty) */}
      {!searchQuery && (
        <div className="animate-in fade-in duration-300">
          <h2 className="text-2xl font-extrabold text-white tracking-tight mb-6">Browse all</h2>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                onClick={() => setSearchQuery(cat.query)}
                className={cn(
                  "h-40 relative rounded-lg p-4 overflow-hidden cursor-pointer bg-gradient-to-br transition-all hover:scale-[1.02] shadow-md border border-white/5",
                  cat.gradient
                )}
              >
                <span className="text-xl font-bold text-white leading-tight block select-none">
                  {cat.title}
                </span>
                <img 
                  src={cat.img} 
                  alt="" 
                  className="w-16 h-16 rounded shadow-xl object-cover absolute bottom-0 right-0 rotate-25 translate-x-4 translate-y-3"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Search Results Panel */}
      {searchQuery && (
        <div className="animate-in fade-in duration-300">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-extrabold text-white tracking-tight">
              Search results for "{searchQuery}"
            </h2>
            <button 
              onClick={() => setSearchQuery('')}
              className="text-xs text-[var(--text-secondary)] hover:text-white underline cursor-pointer"
            >
              Clear Search
            </button>
          </div>

          {loading ? (
            <div className="space-y-2">
              {[...Array(6)].map((_, idx) => (
                <RowSkeleton key={idx} />
              ))}
            </div>
          ) : error ? (
            <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-8 text-center max-w-xl mx-auto my-6">
              <AlertCircle className="w-10 h-10 text-red-500/80 mx-auto mb-3" />
              <h3 className="font-bold text-white text-sm mb-1">Search request failed</h3>
              <p className="text-xs text-[var(--text-secondary)]">Could not retrieve results from YouTube/Invidious. Check your API settings or fallback connectivity.</p>
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-16">
              <HelpCircle className="w-12 h-12 text-[var(--text-tertiary)] mx-auto mb-3" />
              <p className="text-sm font-semibold text-white">No results found</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">Please double-check your spelling or enter different keywords.</p>
            </div>
          ) : (
            <div className="space-y-1">
              
              {/* Table header */}
              <div className="grid grid-cols-[auto_1fr_1fr_auto] gap-4 px-4 py-2 border-b border-[var(--border-color)] text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] select-none">
                <span className="w-10 text-center">#</span>
                <span>Title</span>
                <span>Source</span>
                <span className="w-20 text-right">Actions</span>
              </div>

              {/* Rows */}
              {results.map((track, index) => {
                const isCurrent = currentTrack?.youtubeId === track.youtubeId;
                const isPlaying = isCurrent && state.status === 'playing';

                return (
                  <div
                    key={track.id}
                    onClick={() => playTrackNow(track)}
                    className="grid grid-cols-[auto_1fr_1fr_auto] gap-4 px-4 py-3 rounded-lg items-center hover:bg-[var(--bg-tertiary)] group cursor-pointer border border-transparent transition-all duration-150"
                  >
                    {/* Index or Play overlay */}
                    <div className="w-10 flex items-center justify-center font-mono text-sm text-[var(--text-tertiary)]">
                      {isCurrent ? (
                        isPlaying ? (
                          <div className="flex items-end gap-[1.5px] h-3">
                            {[...Array(3)].map((_, i) => (
                              <div
                                key={i}
                                className="w-[1.5px] bg-[var(--accent)] animate-[bounce_0.6s_infinite] rounded-full"
                                style={{ animationDelay: `${i * 0.1}s`, height: '10px' }}
                              />
                            ))}
                          </div>
                        ) : (
                          <Play className="w-3.5 h-3.5 text-[var(--accent)] fill-current" />
                        )
                      ) : (
                        <span className="group-hover:hidden">{index + 1}</span>
                      )}
                      <Play className={cn("w-3.5 h-3.5 text-white fill-current hidden group-hover:block", isCurrent && "text-[var(--accent)]")} />
                    </div>

                    {/* Artwork & title */}
                    <div className="flex items-center gap-3 min-w-0">
                      <img 
                        src={track.coverUrl} 
                        alt="" 
                        className="w-10 h-10 object-cover rounded shadow flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <p className={cn("font-semibold text-sm truncate", isCurrent ? "text-[var(--accent)]" : "text-white")}>
                          {track.title}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">
                          {track.artist}
                        </p>
                      </div>
                    </div>

                    {/* Album / Channel */}
                    <span className="text-sm text-[var(--text-secondary)] truncate pr-4">
                      {track.album}
                    </span>

                    {/* Action buttons */}
                    <div className="w-20 flex items-center justify-end gap-3 text-[var(--text-secondary)] pr-1">
                      <button
                        onClick={(e) => handleQueueTrack(e, track)}
                        className="p-1 rounded-full hover:bg-[var(--bg-secondary)] hover:text-white transition-colors"
                        title="Add to queue"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          playTrackNow(track);
                        }}
                        className="p-1.5 rounded-full bg-white hover:scale-105 text-black flex items-center justify-center transition-transform duration-200"
                        title="Play song"
                      >
                        <Play className="w-3 h-3 fill-current translate-x-[0.5px]" />
                      </button>
                    </div>
                  </div>
                );
              })}

            </div>
          )}
        </div>
      )}

    </div>
  );
};
