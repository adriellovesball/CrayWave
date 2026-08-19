import { Track } from '../types';

export interface Artist {
  id: string;
  name: string;
  plays: string;
  avatarUrl: string;
}

export interface GenreItem {
  id: string;
  title: string;
  bgColor: string;
}

export const TOP_ARTISTS: Artist[] = [
  {
    id: 'travis',
    name: 'Travis Scott',
    plays: '44M Plays',
    avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200',
  },
  {
    id: 'billie',
    name: 'Billie Eilish',
    plays: '203M Plays',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
  },
  {
    id: 'thiskid',
    name: 'This Kid',
    plays: '63M Plays',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
  },
  {
    id: 'kanye',
    name: 'Kanye',
    plays: '15M Plays',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
  },
  {
    id: 'nicki',
    name: 'Nicki Minaj',
    plays: '180M Plays',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200',
  },
  {
    id: 'starboy',
    name: 'Starboy',
    plays: '100M Plays',
    avatarUrl: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=200',
  },
];

export const GENRES: GenreItem[] = [
  { id: '1', title: 'Dance\nBeat', bgColor: 'bg-blue-600/30 hover:bg-blue-600/40 text-blue-300 border-blue-500/30' },
  { id: '2', title: 'Electro\nPop', bgColor: 'bg-amber-700/30 hover:bg-amber-700/40 text-amber-200 border-amber-500/30' },
  { id: '3', title: 'Alternative\nIndie', bgColor: 'bg-orange-800/30 hover:bg-orange-800/40 text-orange-200 border-orange-500/30' },
  { id: '4', title: 'Hip\nHop', bgColor: 'bg-teal-700/30 hover:bg-teal-700/40 text-teal-200 border-teal-500/30' },
  { id: '5', title: 'Classical\nPeriod', bgColor: 'bg-purple-800/30 hover:bg-purple-800/40 text-purple-200 border-purple-500/30' },
  { id: '6', title: 'Hip Hop\nRap', bgColor: 'bg-indigo-700/30 hover:bg-indigo-700/40 text-indigo-200 border-indigo-500/30' },
];

export const PLAYLIST: Track[] = [
  {
    id: '1',
    title: 'In My Feelings',
    artist: 'Camila Cabello',
    album: 'Romance',
    coverUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    duration: 214,
    provider: 'featured',
    playbackType: 'audio',
    rating: 5,
    plays: '63Million Plays',
    year: '2021',
    genre: 'Pop',
    lyrics: "[00:10.00] I've got you in my feelings tonight\n[00:18.00] Shining beneath the neon light\n[00:26.00] Tell me that you will stay with me\n[00:34.00] In this endless melody"
  },
  {
    id: '2',
    title: 'Butterfly Effect',
    artist: 'Travis Scott',
    album: 'ASTROWORLD',
    coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=400',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    duration: 212,
    provider: 'featured',
    playbackType: 'audio',
    rating: 5,
    plays: '110M Plays',
    year: 'Best of 2020',
    genre: 'Hip Hop',
    lyrics: "[00:08.00] For this life, I cannot change\n[00:14.00] Hidden Hills, deep off in the main\n[00:20.00] M&M's, sweet like candy cane\n[00:27.00] Drop the top, pop it, let it bang"
  },
  {
    id: '3',
    title: 'Havana',
    artist: 'Camila Cabello',
    album: 'Camila',
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=400',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    duration: 217,
    provider: 'featured',
    playbackType: 'audio',
    rating: 5,
    plays: '420M Plays',
    year: '2018',
    genre: 'Pop'
  },
  {
    id: '4',
    title: 'Jesus Is King',
    artist: 'Kanye West',
    album: 'JESUS IS KING',
    coverUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&q=80&w=400',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    duration: 195,
    provider: 'featured',
    playbackType: 'audio',
    rating: 4,
    plays: '98M Plays',
    year: '2019',
    genre: 'Gospel Rap'
  },
  {
    id: '5',
    title: 'Closer',
    artist: 'The Chainsmokers',
    album: 'Collage',
    coverUrl: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?auto=format&fit=crop&q=80&w=400',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    duration: 245,
    provider: 'featured',
    playbackType: 'audio',
    rating: 5,
    plays: '530M Plays',
    year: '2016',
    genre: 'Electro Pop'
  },
  {
    id: '6',
    title: 'Lean On',
    artist: 'Major Lazer ft DJ Snake',
    album: 'Peace Is the Mission',
    coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=400',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
    duration: 176,
    provider: 'featured',
    playbackType: 'audio',
    rating: 5,
    plays: '680M Plays',
    year: '2015',
    genre: 'Dance Beat'
  },
  {
    id: '7',
    title: 'MMS',
    artist: 'Asake feat. Wizkid',
    album: 'Lungu Boy',
    coverUrl: 'https://img.youtube.com/vi/RmsT0A7fRkM/maxresdefault.jpg',
    audioUrl: '',
    youtubeId: 'RmsT0A7fRkM',
    duration: 212,
    provider: 'youtube',
    playbackType: 'youtube',
    rating: 5,
    plays: '45M Plays',
    year: '2024',
    genre: 'Afrobeats',
    lyrics: "[00:10.00] Life is a mystery\n[00:15.00] Many things my eye see\n[00:20.00] But I give thanks to the Almighty\n[00:25.00] Asake and the Wizzy"
  },
  {
    id: '8',
    title: 'Active',
    artist: 'Asake feat. Travis Scott',
    album: 'Lungu Boy',
    coverUrl: 'https://img.youtube.com/vi/F_fGidpX3W4/maxresdefault.jpg',
    audioUrl: '',
    youtubeId: 'F_fGidpX3W4',
    duration: 185,
    provider: 'youtube',
    playbackType: 'youtube',
    rating: 5,
    plays: '38M Plays',
    year: '2024',
    genre: 'Afrobeats'
  },
  {
    id: '9',
    title: 'Water',
    artist: 'Tyla',
    album: 'TYLA',
    coverUrl: 'https://images.unsplash.com/photo-1598327139614-aeb53f447593?auto=format&fit=crop&q=80&w=400',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3',
    duration: 200,
    provider: 'featured',
    playbackType: 'audio',
    rating: 5,
    plays: '310M Plays',
    year: '2023',
    genre: 'Amapiano'
  },
  {
    id: '10',
    title: 'City Boys',
    artist: 'Burna Boy',
    album: 'I Told Them...',
    coverUrl: 'https://images.unsplash.com/photo-1548048026-5a1a941d93d3?auto=format&fit=crop&q=80&w=400',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3',
    duration: 175,
    provider: 'featured',
    playbackType: 'audio',
    rating: 5,
    plays: '190M Plays',
    year: '2023',
    genre: 'Afrobeats'
  }
];

