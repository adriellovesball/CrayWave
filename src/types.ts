export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  coverUrl: string;
  audioUrl: string;
  youtubeId?: string;
  duration: number; // in seconds
  rating?: number; // 0-5
  lyrics?: string;
}

export type PlaybackStatus = 'playing' | 'paused' | 'stopped';
export type RepeatMode = 'off' | 'one' | 'all';

export interface PlayerState {
  currentTrackIndex: number;
  status: PlaybackStatus;
  currentTime: number;
  volume: number;
  isMuted: boolean;
  isShuffle: boolean;
  repeatMode: RepeatMode;
}
