import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { PlayerState, PlaybackStatus, RepeatMode, Track } from '../types';
import { PLAYLIST } from '../data/tracks';
import YouTubePlayer from 'youtube-player';

export type ViewType = 'home' | 'search' | 'playing' | 'artist';
export type ThemeType = 'dark' | 'light';
export type SortType = 'title' | 'artist' | 'album' | 'rating' | 'none';

interface AudioContextValue {
  state: PlayerState;
  currentTrack: Track;
  playlist: Track[];
  filteredPlaylist: Track[];
  view: ViewType;
  theme: ThemeType;
  searchQuery: string;
  sortBy: SortType;
  selectedArtistName: string | null;
  showLyrics: boolean;
  setView: (view: ViewType, artistName?: string) => void;
  setTheme: (theme: ThemeType) => void;
  setSearchQuery: (query: string) => void;
  setSortBy: (sort: SortType) => void;
  setShowLyrics: (show: boolean) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  next: () => void;
  previous: () => void;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setTrack: (index: number) => void;
  toggleShuffle: () => void;
  setRepeatMode: (mode: RepeatMode) => void;
  addTracks: (tracks: Track[]) => void;
  clearQueue: () => void;
  refreshLibrary: () => void;
  savePlaylist: (name: string) => void;
  updateTrackRating: (id: string, rating: number) => void;
  reorderPlaylist: (newPlaylist: Track[]) => void;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  analyzerRef: React.RefObject<AnalyserNode | null>;
  youtubeApiKey: string;
  setYoutubeApiKey: (key: string) => void;
  playTrackNow: (track: Track) => void;
}

const AudioContext = createContext<AudioContextValue | undefined>(undefined);

const PERSISTENCE_KEY = 'sonicstream_player_state';
const PLAYLIST_PERSISTENCE_KEY = 'sonicstream_playlist';

const initialState: PlayerState = {
  currentTrackIndex: 0,
  status: 'paused',
  currentTime: 0,
  volume: 0.8,
  isMuted: false,
  isShuffle: false,
  repeatMode: 'off',
};

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PlayerState>(() => {
    const saved = localStorage.getItem(PERSISTENCE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...initialState, ...parsed, status: 'paused' };
      } catch (e) {
        return initialState;
      }
    }
    return initialState;
  });

  const [playlist, setPlaylist] = useState<Track[]>(() => {
    const saved = localStorage.getItem(PLAYLIST_PERSISTENCE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Track[];
        
        // Merge with global PLAYLIST to pick up new additions
        const merged = [...parsed];
        PLAYLIST.forEach(sourceTrack => {
          const index = merged.findIndex(t => t.id === sourceTrack.id);
          if (index !== -1) {
            // Update existing track metadata if it changed in the source file
            merged[index] = { ...merged[index], ...sourceTrack };
          } else {
            // Addition: New tracks from the source file are added to the end of the current queue
            merged.push(sourceTrack);
          }
        });
        return merged;
      } catch (e) {
        return PLAYLIST;
      }
    }
    return PLAYLIST;
  });

  const refreshLibrary = () => {
    setPlaylist(PLAYLIST);
    setState(prev => ({ ...prev, currentTrackIndex: 0 }));
    alert('Library refreshed!');
  };

  const [view, setViewInternal] = useState<ViewType>('home');
  const [theme, setTheme] = useState<ThemeType>(() => {
    return (localStorage.getItem('sonicstream_theme') as ThemeType) || 'dark';
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortType>('none');
  const [selectedArtistName, setSelectedArtistName] = useState<string | null>(null);
  const [showLyrics, setShowLyrics] = useState(false);

  const [youtubeApiKey, setYoutubeApiKeyState] = useState<string>(() => {
    return localStorage.getItem('craywave_yt_api_key') || (import.meta as any).env?.VITE_YOUTUBE_API_KEY || '';
  });

  const setYoutubeApiKey = (key: string) => {
    setYoutubeApiKeyState(key);
    localStorage.setItem('craywave_yt_api_key', key);
  };

  useEffect(() => {
    localStorage.setItem('sonicstream_theme', theme);
    document.documentElement.classList.toggle('light', theme === 'light');
  }, [theme]);

  const setView = (v: ViewType, artistName?: string) => {
    setViewInternal(v);
    if (artistName) setSelectedArtistName(artistName);
  };

  const filteredPlaylist = React.useMemo(() => {
    let result = [...playlist];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(t => 
        t.title.toLowerCase().includes(q) || 
        t.artist.toLowerCase().includes(q) || 
        t.album.toLowerCase().includes(q)
      );
    }

    if (sortBy !== 'none') {
      result.sort((a, b) => {
        if (sortBy === 'rating') {
          return (b.rating || 0) - (a.rating || 0);
        }
        const valA = a[sortBy] as string;
        const valB = b[sortBy] as string;
        return valA.localeCompare(valB);
      });
    }

    return result;
  }, [playlist, searchQuery, sortBy]);

  const clearQueue = () => {
    if (playlist.length > 0) {
      const current = playlist[state.currentTrackIndex];
      setPlaylist([current]);
      setState(prev => ({ ...prev, currentTrackIndex: 0 }));
    }
  };

  const savePlaylist = (name: string) => {
    const savedPlaylists = JSON.parse(localStorage.getItem('sonicstream_saved_playlists') || '[]');
    savedPlaylists.push({ name, tracks: playlist, id: Date.now().toString() });
    localStorage.setItem('sonicstream_saved_playlists', JSON.stringify(savedPlaylists));
    alert(`Playlist "${name}" saved!`);
  };

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytContainerRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<any>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const syncIntervalRef = useRef<any>(null);

  const currentTrack = playlist[state.currentTrackIndex];

  useEffect(() => {
    // Initialize YouTube Player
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
        // YT states: -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 cued
        if (event.data === 0) { // Ended
          if (state.repeatMode === 'one') {
            ytPlayerRef.current.seekTo(0, true);
            ytPlayerRef.current.playVideo();
          } else {
            next();
          }
        }
      });
    }

    return () => {
      if (ytPlayerRef.current) {
        ytPlayerRef.current.destroy();
        ytPlayerRef.current = null;
      }
      if (syncIntervalRef.current) clearInterval(syncIntervalRef.current);
    };
  }, []);

  useEffect(() => {
    // Save state to localStorage on changes
    localStorage.setItem(PERSISTENCE_KEY, JSON.stringify({
      currentTrackIndex: state.currentTrackIndex,
      currentTime: state.currentTime,
      volume: state.volume,
      isMuted: state.isMuted,
      isShuffle: state.isShuffle,
      repeatMode: state.repeatMode
    }));
  }, [state]);

  useEffect(() => {
    localStorage.setItem(PLAYLIST_PERSISTENCE_KEY, JSON.stringify(playlist));
  }, [playlist]);

  // Sync volume
  useEffect(() => {
    const finalVolume = state.isMuted ? 0 : state.volume;
    if (audioRef.current) {
      audioRef.current.volume = finalVolume;
    }
    if (ytPlayerRef.current) {
      ytPlayerRef.current.setVolume(finalVolume * 100);
    }
  }, [state.volume, state.isMuted]);

  // Sync playback time
  useEffect(() => {
    if (syncIntervalRef.current) clearInterval(syncIntervalRef.current);

    if (state.status === 'playing') {
      syncIntervalRef.current = setInterval(async () => {
        if (currentTrack.youtubeId && ytPlayerRef.current) {
          const time = await ytPlayerRef.current.getCurrentTime();
          const duration = await ytPlayerRef.current.getDuration();
          if (duration > 0 && currentTrack.duration === 0) {
            // Update playlist item duration if unknown
            setPlaylist(prev => prev.map(t => t.id === currentTrack.id ? { ...t, duration } : t));
          }
          setState(prev => ({ ...prev, currentTime: time }));
        } else if (audioRef.current) {
          setState(prev => ({ ...prev, currentTime: audioRef.current!.currentTime }));
        }
      }, 500);
    }

    return () => {
      if (syncIntervalRef.current) clearInterval(syncIntervalRef.current);
    };
  }, [state.status, currentTrack]);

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

    audio.addEventListener('ended', handleEnded);
    return () => audio.removeEventListener('ended', handleEnded);
  }, [state.repeatMode, state.currentTrackIndex, playlist]);

  const initAudioEngine = () => {
    if (!audioContextRef.current && audioRef.current) {
      const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
      const ctx = new AudioContextClass();
      audioContextRef.current = ctx;

      const analyzer = ctx.createAnalyser();
      analyzer.fftSize = 256;
      analyzerRef.current = analyzer;

      const source = ctx.createMediaElementSource(audioRef.current);
      source.connect(analyzer);
      analyzer.connect(ctx.destination);
    }
  };

  const play = async () => {
    initAudioEngine();
    if (audioContextRef.current?.state === 'suspended') {
      await audioContextRef.current.resume();
    }

    if (currentTrack.youtubeId) {
      audioRef.current?.pause();
      await ytPlayerRef.current?.loadVideoById(currentTrack.youtubeId);
      ytPlayerRef.current?.playVideo();
    } else {
      ytPlayerRef.current?.pauseVideo();
      audioRef.current?.play();
    }
    
    setState(prev => ({ ...prev, status: 'playing' }));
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
    let nextIndex;
    if (state.isShuffle) {
      nextIndex = Math.floor(Math.random() * playlist.length);
      if (nextIndex === state.currentTrackIndex && playlist.length > 1) {
        nextIndex = (nextIndex + 1) % playlist.length;
      }
    } else {
      nextIndex = (state.currentTrackIndex + 1) % playlist.length;
    }
    setTrack(nextIndex);
  };

  const previous = () => {
    const prevIndex = (state.currentTrackIndex - 1 + playlist.length) % playlist.length;
    setTrack(prevIndex);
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
  };

  const toggleMute = () => {
    setState(prev => ({ ...prev, isMuted: !prev.isMuted }));
  };

  const setTrack = async (index: number) => {
    const wasPlaying = state.status === 'playing';
    const nextTrack = playlist[index];
    
    setState(prev => ({ 
      ...prev, 
      currentTrackIndex: index, 
      currentTime: 0,
      status: wasPlaying ? 'playing' : 'paused' 
    }));
    
    if (nextTrack.youtubeId) {
      audioRef.current?.pause();
      if (wasPlaying) {
        await ytPlayerRef.current?.loadVideoById(nextTrack.youtubeId);
        ytPlayerRef.current?.playVideo();
      } else {
        ytPlayerRef.current?.cueVideoById(nextTrack.youtubeId);
      }
    } else if (audioRef.current) {
      ytPlayerRef.current?.pauseVideo();
      audioRef.current.src = nextTrack.audioUrl;
      if (wasPlaying) {
        audioRef.current.play();
      }
    }
  };

  const toggleShuffle = () => {
    setState(prev => ({ ...prev, isShuffle: !prev.isShuffle }));
  };

  const setRepeatMode = (mode: RepeatMode) => {
    setState(prev => ({ ...prev, repeatMode: mode }));
  };

  const addTracks = (newTracks: Track[]) => {
    setPlaylist(prev => [...prev, ...newTracks]);
  };

  const playTrackNow = (track: Track) => {
    // Check if track is already in the playlist
    const existingIndex = playlist.findIndex(t => t.id === track.id || (t.youtubeId && t.youtubeId === track.youtubeId));
    if (existingIndex !== -1) {
      setTrack(existingIndex);
      setState(prev => ({ ...prev, status: 'playing' }));
      setTimeout(() => {
        play();
      }, 50);
    } else {
      const nextIndex = playlist.length ? state.currentTrackIndex + 1 : 0;
      const newPlaylist = [...playlist];
      newPlaylist.splice(nextIndex, 0, track);
      setPlaylist(newPlaylist);
      setTrack(nextIndex);
      setState(prev => ({ ...prev, status: 'playing' }));
      setTimeout(() => {
        play();
      }, 50);
    }
  };

  const updateTrackRating = (id: string, rating: number) => {
    setPlaylist(prev => prev.map(track => 
      track.id === id ? { ...track, rating } : track
    ));
  };

  const reorderPlaylist = (newPlaylist: Track[]) => {
    const currentTrackId = playlist[state.currentTrackIndex]?.id;
    setPlaylist(newPlaylist);
    
    // Find new index of current track to maintain playback
    if (currentTrackId) {
      const newIndex = newPlaylist.findIndex(t => t.id === currentTrackId);
      if (newIndex !== -1 && newIndex !== state.currentTrackIndex) {
        setState(prev => ({ ...prev, currentTrackIndex: newIndex }));
      }
    }
  };

  const value: AudioContextValue = {
    state,
    currentTrack,
    playlist,
    filteredPlaylist,
    view,
    theme,
    searchQuery,
    sortBy,
    selectedArtistName,
    showLyrics,
    setView,
    setTheme,
    setSearchQuery,
    setSortBy,
    setShowLyrics,
    play,
    pause,
    togglePlay,
    next,
    previous,
    seek,
    setVolume,
    toggleMute,
    setTrack,
    toggleShuffle,
    setRepeatMode,
    addTracks,
    clearQueue,
    refreshLibrary,
    savePlaylist,
    updateTrackRating,
    reorderPlaylist,
    audioRef,
    analyzerRef,
    youtubeApiKey,
    setYoutubeApiKey,
    playTrackNow
  };

  return (
    <AudioContext.Provider value={value}>
      <audio ref={audioRef} src={currentTrack.youtubeId ? undefined : currentTrack.audioUrl} preload="metadata" />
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

