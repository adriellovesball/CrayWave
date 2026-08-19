import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { PlayerState, PlaybackStatus, RepeatMode, Track, Playlist, SearchResult } from '../types';
import { PLAYLIST as INITIAL_FEATURED_TRACKS } from '../data/tracks';
import { musicService } from '../services/musicService';
import { userUploadStorage } from '../services/userUploadStorage';
import YouTubePlayer from 'youtube-player';

export type ViewType = 'explore' | 'playing' | 'artist' | 'search' | 'playlist' | 'liked' | 'uploads';
export type ThemeType = 'dark' | 'light';
export type SortType = 'title' | 'artist' | 'album' | 'rating' | 'none';
export type CategoryTab = 'MUSIC' | 'PODCAST' | 'LIVE';

interface AudioContextValue {
  state: PlayerState;
  currentTrack: Track;
  queue: Track[];
  history: Track[];
  likedTracks: Track[];
  customPlaylists: Playlist[];
  userUploads: Track[];
  view: ViewType;
  theme: ThemeType;
  searchQuery: string;
  searchResults: SearchResult;
  isSearching: boolean;
  selectedArtistName: string | null;
  selectedPlaylistId: string | null;
  showLyrics: boolean;
  showQueue: boolean;
  showFullScreen: boolean;
  activeCategory: CategoryTab;
  activeNav: string;
  errorMessage: string | null;

  // Actions
  setActiveCategory: (cat: CategoryTab) => void;
  setActiveNav: (nav: string) => void;
  setView: (view: ViewType, meta?: { artistName?: string; playlistId?: string }) => void;
  setTheme: (theme: ThemeType) => void;
  setSearchQuery: (query: string) => void;
  setShowLyrics: (show: boolean) => void;
  setShowQueue: (show: boolean) => void;
  setShowFullScreen: (show: boolean) => void;
  clearError: () => void;

  // Playback
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  next: () => void;
  previous: () => void;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setTrackIndex: (index: number) => void;
  playTrack: (track: Track, newQueue?: Track[]) => void;
  toggleShuffle: () => void;
  setRepeatMode: (mode: RepeatMode) => void;

  // Queue
  addToQueue: (track: Track) => void;
  playNextInQueue: (track: Track) => void;
  removeFromQueue: (index: number) => void;
  reorderQueue: (newQueue: Track[]) => void;
  clearQueue: () => void;

  // Liked / Favorites
  toggleLikeTrack: (track: Track) => void;
  isLiked: (trackId: string) => boolean;

  // Playlists
  createPlaylist: (title: string, description?: string) => Playlist;
  deletePlaylist: (playlistId: string) => void;
  renamePlaylist: (playlistId: string, newTitle: string) => void;
  addTrackToPlaylist: (playlistId: string, track: Track) => void;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  playPlaylist: (playlist: Playlist, shuffle?: boolean) => void;

  // Uploads
  refreshUploads: () => Promise<void>;
  deleteUpload: (trackId: string) => Promise<void>;

  audioRef: React.RefObject<HTMLAudioElement | null>;
  analyzerRef: React.RefObject<AnalyserNode | null>;
}

const AudioContext = createContext<AudioContextValue | undefined>(undefined);

const PERSISTENCE_KEY = 'craywave_player_state';
const LIKED_KEY = 'craywave_liked_tracks';
const PLAYLISTS_KEY = 'craywave_custom_playlists';
const HISTORY_KEY = 'craywave_recent_history';

const defaultTrack: Track = INITIAL_FEATURED_TRACKS[0];

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [queue, setQueue] = useState<Track[]>(() => INITIAL_FEATURED_TRACKS);
  
  const [state, setState] = useState<PlayerState>(() => {
    try {
      const saved = localStorage.getItem(PERSISTENCE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          currentTrackIndex: 0,
          currentTime: 0,
          volume: 0.8,
          isMuted: false,
          isShuffle: false,
          repeatMode: 'off',
          ...parsed,
          status: 'paused',
          error: null
        };
      }
    } catch {}
    return {
      currentTrackIndex: 0,
      status: 'paused',
      currentTime: 0,
      volume: 0.8,
      isMuted: false,
      isShuffle: false,
      repeatMode: 'off',
      error: null
    };
  });

  const [history, setHistory] = useState<Track[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [likedTracks, setLikedTracks] = useState<Track[]>(() => {
    try {
      const saved = localStorage.getItem(LIKED_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [customPlaylists, setCustomPlaylists] = useState<Playlist[]>(() => {
    try {
      const saved = localStorage.getItem(PLAYLISTS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: 'playlist-design-flow',
        title: 'Design Flow',
        description: 'Vibes and deep focus rhythms for creating',
        coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=400',
        tracks: [INITIAL_FEATURED_TRACKS[1], INITIAL_FEATURED_TRACKS[4]],
        createdAt: Date.now() - 10000000,
        updatedAt: Date.now(),
        isCustom: true
      },
      {
        id: 'playlist-best-2020',
        title: 'Best of 2020',
        description: 'The definitive anthems of the decade turn',
        coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=400',
        tracks: [INITIAL_FEATURED_TRACKS[0], INITIAL_FEATURED_TRACKS[2]],
        createdAt: Date.now() - 5000000,
        updatedAt: Date.now(),
        isCustom: true
      }
    ];
  });

  const [userUploads, setUserUploads] = useState<Track[]>([]);
  const [view, setViewInternal] = useState<ViewType>('explore');
  const [theme, setTheme] = useState<ThemeType>(() => {
    return (localStorage.getItem('craywave_theme') as ThemeType) || 'dark';
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult>({ tracks: [], artists: [], albums: [], playlists: [] });
  const [isSearching, setIsSearching] = useState(false);
  const [selectedArtistName, setSelectedArtistName] = useState<string | null>(null);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [showLyrics, setShowLyrics] = useState(false);
  const [showQueue, setShowQueue] = useState(false);
  const [showFullScreen, setShowFullScreen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<CategoryTab>('MUSIC');
  const [activeNav, setActiveNav] = useState<string>('Explore');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytContainerRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<any>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const syncIntervalRef = useRef<any>(null);

  // Load user uploads from IndexedDB
  const refreshUploads = async () => {
    const tracks = await userUploadStorage.getAllTracks();
    setUserUploads(tracks);
  };

  useEffect(() => {
    refreshUploads();
  }, []);

  // Save liked & playlists
  useEffect(() => {
    localStorage.setItem(LIKED_KEY, JSON.stringify(likedTracks));
  }, [likedTracks]);

  useEffect(() => {
    localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(customPlaylists));
  }, [customPlaylists]);

  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 50)));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('craywave_theme', theme);
    document.documentElement.classList.toggle('light', theme === 'light');
  }, [theme]);

  // Search debounce effect
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults({ tracks: [], artists: [], albums: [], playlists: [] });
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      const results = await musicService.search(searchQuery, customPlaylists);
      setSearchResults(results);
      setIsSearching(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, customPlaylists]);

  const currentTrack: Track = queue[state.currentTrackIndex] || defaultTrack;

  const setView = (v: ViewType, meta?: { artistName?: string; playlistId?: string }) => {
    setViewInternal(v);
    if (meta?.artistName) setSelectedArtistName(meta.artistName);
    if (meta?.playlistId) setSelectedPlaylistId(meta.playlistId);
  };

  const clearError = () => {
    setErrorMessage(null);
    setState(prev => ({ ...prev, error: null }));
  };

  // Setup YouTube player instance
  useEffect(() => {
    if (ytContainerRef.current && !ytPlayerRef.current) {
      ytPlayerRef.current = YouTubePlayer(ytContainerRef.current, {
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          rel: 0,
          showinfo: 0,
        },
      });

      ytPlayerRef.current.on('stateChange', (event: any) => {
        if (event.data === 0) { // Track ended
          if (state.repeatMode === 'one') {
            ytPlayerRef.current.seekTo(0, true);
            ytPlayerRef.current.playVideo();
          } else {
            next();
          }
        }
      });

      ytPlayerRef.current.on('error', () => {
        setErrorMessage('Playback stream blocked by provider. Switching to next track...');
        setTimeout(() => next(), 1500);
      });
    }

    return () => {
      if (ytPlayerRef.current) {
        try { ytPlayerRef.current.destroy(); } catch {}
        ytPlayerRef.current = null;
      }
      if (syncIntervalRef.current) clearInterval(syncIntervalRef.current);
    };
  }, []);

  // Time and duration synchronizer
  useEffect(() => {
    if (syncIntervalRef.current) clearInterval(syncIntervalRef.current);

    if (state.status === 'playing') {
      syncIntervalRef.current = setInterval(async () => {
        if (currentTrack.youtubeId && ytPlayerRef.current) {
          try {
            const time = await ytPlayerRef.current.getCurrentTime();
            const duration = await ytPlayerRef.current.getDuration();
            setState(prev => ({ ...prev, currentTime: time }));
          } catch {}
        } else if (audioRef.current) {
          setState(prev => ({ ...prev, currentTime: audioRef.current!.currentTime }));
        }
      }, 400);
    }

    return () => {
      if (syncIntervalRef.current) clearInterval(syncIntervalRef.current);
    };
  }, [state.status, currentTrack]);

  // Audio element events
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => {
      if (state.repeatMode === 'one') {
        audio.currentTime = 0;
        audio.play();
      } else {
        next();
      }
    };

    const handleError = () => {
      if (state.status === 'playing') {
        setErrorMessage(`Unable to stream "${currentTrack.title}". Source may be restricted.`);
        setState(prev => ({ ...prev, status: 'error' }));
      }
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    return () => {
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [state.repeatMode, state.currentTrackIndex, queue]);

  const initAudioEngine = () => {
    if (!audioContextRef.current && audioRef.current) {
      try {
        const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
        const ctx = new AudioContextClass();
        audioContextRef.current = ctx;

        const analyzer = ctx.createAnalyser();
        analyzer.fftSize = 256;
        analyzerRef.current = analyzer;

        const source = ctx.createMediaElementSource(audioRef.current);
        source.connect(analyzer);
        analyzer.connect(ctx.destination);
      } catch {}
    }
  };

  const play = async () => {
    clearError();
    initAudioEngine();
    if (audioContextRef.current?.state === 'suspended') {
      await audioContextRef.current.resume();
    }

    if (currentTrack.youtubeId) {
      audioRef.current?.pause();
      try {
        await ytPlayerRef.current?.loadVideoById(currentTrack.youtubeId);
        ytPlayerRef.current?.playVideo();
      } catch {
        setErrorMessage('Failed to load YouTube stream');
      }
    } else if (audioRef.current) {
      ytPlayerRef.current?.pauseVideo();
      if (audioRef.current.src !== currentTrack.audioUrl) {
        audioRef.current.src = currentTrack.audioUrl;
      }
      try {
        await audioRef.current.play();
      } catch (err) {
        console.warn('Audio play error:', err);
      }
    }

    setState(prev => ({ ...prev, status: 'playing' }));

    // Record into listening history
    setHistory(prev => {
      const filtered = prev.filter(t => t.id !== currentTrack.id);
      return [currentTrack, ...filtered].slice(0, 50);
    });
  };

  const pause = () => {
    if (currentTrack.youtubeId) {
      ytPlayerRef.current?.pauseVideo();
    } else {
      audioRef.current?.pause();
    }
    setState(prev => ({ ...prev, status: 'paused' }));
  };

  const togglePlay = () => {
    if (state.status === 'playing') pause();
    else play();
  };

  const next = () => {
    if (queue.length === 0) return;
    let nextIndex;
    if (state.isShuffle) {
      nextIndex = Math.floor(Math.random() * queue.length);
      if (nextIndex === state.currentTrackIndex && queue.length > 1) {
        nextIndex = (nextIndex + 1) % queue.length;
      }
    } else {
      nextIndex = (state.currentTrackIndex + 1) % queue.length;
    }
    setTrackIndex(nextIndex);
  };

  const previous = () => {
    if (queue.length === 0) return;
    if (state.currentTime > 3) {
      seek(0);
      return;
    }
    const prevIndex = (state.currentTrackIndex - 1 + queue.length) % queue.length;
    setTrackIndex(prevIndex);
  };

  const seek = (time: number) => {
    if (currentTrack.youtubeId) {
      ytPlayerRef.current?.seekTo(time, true);
    } else if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
    setState(prev => ({ ...prev, currentTime: time }));
  };

  const setVolume = (volume: number) => {
    setState(prev => ({ ...prev, volume }));
    const finalVolume = state.isMuted ? 0 : volume;
    if (audioRef.current) audioRef.current.volume = finalVolume;
    if (ytPlayerRef.current) ytPlayerRef.current.setVolume(finalVolume * 100);
  };

  const toggleMute = () => {
    const nextMute = !state.isMuted;
    setState(prev => ({ ...prev, isMuted: nextMute }));
    const finalVolume = nextMute ? 0 : state.volume;
    if (audioRef.current) audioRef.current.volume = finalVolume;
    if (ytPlayerRef.current) ytPlayerRef.current.setVolume(finalVolume * 100);
  };

  const setTrackIndex = async (index: number) => {
    const targetTrack = queue[index];
    if (!targetTrack) return;

    setState(prev => ({ 
      ...prev, 
      currentTrackIndex: index, 
      currentTime: 0,
      status: 'playing',
      error: null
    }));

    if (targetTrack.youtubeId) {
      audioRef.current?.pause();
      await ytPlayerRef.current?.loadVideoById(targetTrack.youtubeId);
      ytPlayerRef.current?.playVideo();
    } else if (audioRef.current) {
      ytPlayerRef.current?.pauseVideo();
      audioRef.current.src = targetTrack.audioUrl;
      audioRef.current.play().catch(() => {});
    }

    // Save to history
    setHistory(prev => {
      const filtered = prev.filter(t => t.id !== targetTrack.id);
      return [targetTrack, ...filtered].slice(0, 50);
    });
  };

  const playTrack = (track: Track, newQueue?: Track[]) => {
    if (newQueue && newQueue.length > 0) {
      const idx = newQueue.findIndex(t => t.id === track.id);
      setQueue(newQueue);
      setTrackIndex(idx !== -1 ? idx : 0);
    } else {
      // Find if already in current queue
      const existingIdx = queue.findIndex(t => t.id === track.id);
      if (existingIdx !== -1) {
        setTrackIndex(existingIdx);
      } else {
        const nextQueue = [track, ...queue];
        setQueue(nextQueue);
        setTrackIndex(0);
      }
    }
  };

  const toggleShuffle = () => {
    setState(prev => ({ ...prev, isShuffle: !prev.isShuffle }));
  };

  const setRepeatMode = (mode: RepeatMode) => {
    setState(prev => ({ ...prev, repeatMode: mode }));
  };

  // Queue methods
  const addToQueue = (track: Track) => {
    setQueue(prev => [...prev, track]);
  };

  const playNextInQueue = (track: Track) => {
    setQueue(prev => {
      const nextQ = [...prev];
      nextQ.splice(state.currentTrackIndex + 1, 0, track);
      return nextQ;
    });
  };

  const removeFromQueue = (index: number) => {
    if (queue.length <= 1) return;
    setQueue(prev => prev.filter((_, i) => i !== index));
    if (index < state.currentTrackIndex) {
      setState(prev => ({ ...prev, currentTrackIndex: prev.currentTrackIndex - 1 }));
    }
  };

  const reorderQueue = (newQueue: Track[]) => {
    const activeId = queue[state.currentTrackIndex]?.id;
    setQueue(newQueue);
    if (activeId) {
      const nextIdx = newQueue.findIndex(t => t.id === activeId);
      if (nextIdx !== -1) setState(prev => ({ ...prev, currentTrackIndex: nextIdx }));
    }
  };

  const clearQueue = () => {
    const current = queue[state.currentTrackIndex];
    if (current) {
      setQueue([current]);
      setState(prev => ({ ...prev, currentTrackIndex: 0 }));
    }
  };

  // Likes / Favorites
  const toggleLikeTrack = (track: Track) => {
    setLikedTracks(prev => {
      const exists = prev.some(t => t.id === track.id);
      if (exists) {
        return prev.filter(t => t.id !== track.id);
      } else {
        return [{ ...track, isLiked: true, addedAt: Date.now() }, ...prev];
      }
    });
  };

  const isLiked = (trackId: string) => {
    return likedTracks.some(t => t.id === trackId);
  };

  // Playlists
  const createPlaylist = (title: string, description?: string): Playlist => {
    const newPl: Playlist = {
      id: `playlist-${Date.now()}`,
      title,
      description: description || 'User created playlist',
      coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=400',
      tracks: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isCustom: true
    };
    setCustomPlaylists(prev => [newPl, ...prev]);
    return newPl;
  };

  const deletePlaylist = (playlistId: string) => {
    setCustomPlaylists(prev => prev.filter(p => p.id !== playlistId));
    if (selectedPlaylistId === playlistId) {
      setView('explore');
    }
  };

  const renamePlaylist = (playlistId: string, newTitle: string) => {
    setCustomPlaylists(prev => prev.map(p => p.id === playlistId ? { ...p, title: newTitle, updatedAt: Date.now() } : p));
  };

  const addTrackToPlaylist = (playlistId: string, track: Track) => {
    setCustomPlaylists(prev => prev.map(p => {
      if (p.id === playlistId) {
        const exists = p.tracks.some(t => t.id === track.id);
        if (exists) return p;
        return {
          ...p,
          tracks: [...p.tracks, track],
          updatedAt: Date.now(),
          coverUrl: p.tracks.length === 0 ? track.coverUrl : p.coverUrl
        };
      }
      return p;
    }));
  };

  const removeTrackFromPlaylist = (playlistId: string, trackId: string) => {
    setCustomPlaylists(prev => prev.map(p => {
      if (p.id === playlistId) {
        return {
          ...p,
          tracks: p.tracks.filter(t => t.id !== trackId),
          updatedAt: Date.now()
        };
      }
      return p;
    }));
  };

  const playPlaylist = (playlist: Playlist, shuffle: boolean = false) => {
    if (!playlist.tracks || playlist.tracks.length === 0) return;
    const tracksToPlay = shuffle 
      ? [...playlist.tracks].sort(() => Math.random() - 0.5) 
      : playlist.tracks;
    setQueue(tracksToPlay);
    setTrackIndex(0);
  };

  // Uploads
  const deleteUpload = async (trackId: string) => {
    await userUploadStorage.deleteTrack(trackId);
    await refreshUploads();
    setQueue(prev => prev.filter(t => t.id !== trackId));
  };

  const value: AudioContextValue = {
    state,
    currentTrack,
    queue,
    history,
    likedTracks,
    customPlaylists,
    userUploads,
    view,
    theme,
    searchQuery,
    searchResults,
    isSearching,
    selectedArtistName,
    selectedPlaylistId,
    showLyrics,
    showQueue,
    showFullScreen,
    activeCategory,
    activeNav,
    errorMessage,

    setActiveCategory,
    setActiveNav,
    setView,
    setTheme,
    setSearchQuery,
    setShowLyrics,
    setShowQueue,
    setShowFullScreen,
    clearError,

    play,
    pause,
    togglePlay,
    next,
    previous,
    seek,
    setVolume,
    toggleMute,
    setTrackIndex,
    playTrack,
    toggleShuffle,
    setRepeatMode,

    addToQueue,
    playNextInQueue,
    removeFromQueue,
    reorderQueue,
    clearQueue,

    toggleLikeTrack,
    isLiked,

    createPlaylist,
    deletePlaylist,
    renamePlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    playPlaylist,

    refreshUploads,
    deleteUpload,

    audioRef,
    analyzerRef
  };

  return (
    <AudioContext.Provider value={value}>
      <audio 
        ref={audioRef} 
        src={currentTrack.youtubeId ? undefined : currentTrack.audioUrl} 
        preload="metadata" 
      />
      <div 
        ref={ytContainerRef} 
        id="youtube-player" 
        className="fixed -left-full -top-full opacity-0 pointer-events-none"
      />
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) throw new Error('useAudio must be used within an AudioProvider');
  return context;
};


