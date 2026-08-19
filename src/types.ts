export type ProviderType = 'jamendo' | 'youtube' | 'local' | 'featured';
export type PlaybackType = 'audio' | 'youtube' | 'blob';

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  coverUrl: string;
  audioUrl: string;
  duration: number; // in seconds
  provider: ProviderType;
  providerId?: string;
  playbackType?: PlaybackType;
  youtubeId?: string;
  rating?: number; // 0-5
  lyrics?: string;
  plays?: string;
  year?: string;
  genre?: string;
  isLiked?: boolean;
  addedAt?: number;
}

export interface ArtistInfo {
  id: string;
  name: string;
  plays?: string;
  avatarUrl: string;
  bio?: string;
  genres?: string[];
  topTracks?: Track[];
  albums?: AlbumInfo[];
}

export interface AlbumInfo {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
  releaseDate?: string;
  trackCount?: number;
  tracks?: Track[];
}

export interface Playlist {
  id: string;
  title: string;
  description?: string;
  coverUrl?: string;
  tracks: Track[];
  createdAt: number;
  updatedAt: number;
  isCustom?: boolean;
}

export interface SearchResult {
  tracks: Track[];
  artists: ArtistInfo[];
  albums: AlbumInfo[];
  playlists: Playlist[];
}

export type PlaybackStatus = 'playing' | 'paused' | 'stopped' | 'loading' | 'error';
export type RepeatMode = 'off' | 'one' | 'all';

export interface PlayerState {
  currentTrackIndex: number;
  status: PlaybackStatus;
  currentTime: number;
  volume: number;
  isMuted: boolean;
  isShuffle: boolean;
  repeatMode: RepeatMode;
  error?: string | null;
}

