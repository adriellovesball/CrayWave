import { Track } from '../types';

const INVIDIOUS_INSTANCES = [
  'https://invidious.lunar.icu',
  'https://invidious.projectsegfau.lt',
  'https://yewtu.be',
  'https://invidious.flokinet.to'
];

export const STATIC_TRENDING_FALLBACK: Track[] = [
  {
    id: 'yt-fallback-1',
    title: 'Die With A Smile',
    artist: 'Bruno Mars & Lady Gaga',
    album: 'Single',
    coverUrl: 'https://img.youtube.com/vi/kPa7bsKwL-c/maxresdefault.jpg',
    audioUrl: '',
    youtubeId: 'kPa7bsKwL-c',
    duration: 251,
    rating: 5
  },
  {
    id: 'yt-fallback-2',
    title: 'Espresso',
    artist: 'Sabrina Carpenter',
    album: 'Short n\' Sweet',
    coverUrl: 'https://img.youtube.com/vi/eVli-tstM5E/maxresdefault.jpg',
    audioUrl: '',
    youtubeId: 'eVli-tstM5E',
    duration: 175,
    rating: 5
  },
  {
    id: 'yt-fallback-3',
    title: 'BIRDS OF A FEATHER',
    artist: 'Billie Eilish',
    album: 'HIT ME HARD AND SOFT',
    coverUrl: 'https://img.youtube.com/vi/d5gp5c4DKOM/maxresdefault.jpg',
    audioUrl: '',
    youtubeId: 'd5gp5c4DKOM',
    duration: 210,
    rating: 5
  },
  {
    id: 'yt-fallback-4',
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    album: 'After Hours',
    coverUrl: 'https://img.youtube.com/vi/4NRXx6U8ABQ/maxresdefault.jpg',
    audioUrl: '',
    youtubeId: '4NRXx6U8ABQ',
    duration: 200,
    rating: 5
  },
  {
    id: 'yt-fallback-5',
    title: 'Not Like Us',
    artist: 'Kendrick Lamar',
    album: 'Single',
    coverUrl: 'https://img.youtube.com/vi/T6eK-mI2wuU/maxresdefault.jpg',
    audioUrl: '',
    youtubeId: 'T6eK-mI2wuU',
    duration: 277,
    rating: 5
  },
  {
    id: 'yt-fallback-6',
    title: 'Houdini',
    artist: 'Dua Lipa',
    album: 'Radical Optimism',
    coverUrl: 'https://img.youtube.com/vi/ns8_I1G1yqo/maxresdefault.jpg',
    audioUrl: '',
    youtubeId: 'ns8_I1G1yqo',
    duration: 185,
    rating: 4
  },
  {
    id: 'yt-fallback-7',
    title: 'Beautiful Things',
    artist: 'Benson Boone',
    album: 'Fireworks & Rollerblades',
    coverUrl: 'https://img.youtube.com/vi/yvZtS2t49hM/maxresdefault.jpg',
    audioUrl: '',
    youtubeId: 'yvZtS2t49hM',
    duration: 180,
    rating: 5
  },
  {
    id: 'yt-fallback-8',
    title: 'I Had Some Help',
    artist: 'Post Malone feat. Morgan Wallen',
    album: 'F-1Trillion',
    coverUrl: 'https://img.youtube.com/vi/t7bQwwqW-Hc/maxresdefault.jpg',
    audioUrl: '',
    youtubeId: 't7bQwwqW-Hc',
    duration: 178,
    rating: 4
  },
  {
    id: 'yt-fallback-9',
    title: 'MILLION DOLLAR BABY',
    artist: 'Tommy Richman',
    album: 'Single',
    coverUrl: 'https://img.youtube.com/vi/55c9tGgQ-W8/maxresdefault.jpg',
    audioUrl: '',
    youtubeId: '55c9tGgQ-W8',
    duration: 155,
    rating: 5
  },
  {
    id: 'yt-fallback-10',
    title: 'Starboy',
    artist: 'The Weeknd feat. Daft Punk',
    album: 'Starboy',
    coverUrl: 'https://img.youtube.com/vi/34Na4j8AVgA/maxresdefault.jpg',
    audioUrl: '',
    youtubeId: '34Na4j8AVgA',
    duration: 230,
    rating: 5
  }
];

// Helper to clean video titles (remove "Official Video", "MV", etc.)
function cleanTitle(title: string): { title: string; artist: string } {
  // Decode HTML entities if present
  let clean = title
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

  // Remove common YouTube title fluff
  clean = clean
    .replace(/\[Official (Video|Music Video|Audio|Lyrics|Visualizer)\]/gi, '')
    .replace(/\(Official (Video|Music Video|Audio|Lyrics|Visualizer)\)/gi, '')
    .replace(/\((Official\s+)?(MV|Music Video|Lyric Video|Visualizer|HD|4K)\)/gi, '')
    .replace(/\[(Official\s+)?(MV|Music Video|Lyric Video|Visualizer|HD|4K)\]/gi, '')
    .replace(/\(lyrics\)/gi, '')
    .replace(/\[lyrics\]/gi, '')
    .trim();

  // Try to split artist and title by hyphen
  const parts = clean.split(/\s+-\s+|\s+–\s+/); // Handle hyphen, en-dash, em-dash
  if (parts.length >= 2) {
    const artist = parts[0].trim();
    const songTitle = parts.slice(1).join(' - ').trim();
    return { title: songTitle, artist };
  }

  return { title: clean, artist: 'YouTube Creator' };
}

// ISO 8601 Duration Parser (e.g. PT3M45S -> 225)
function parseISODuration(durationStr: string): number {
  const matches = durationStr.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!matches) return 180; // default 3 mins
  const hours = parseInt(matches[1] || '0', 10);
  const minutes = parseInt(matches[2] || '0', 10);
  const seconds = parseInt(matches[3] || '0', 10);
  return hours * 3600 + minutes * 60 + seconds;
}

// Make a fetch request to Invidious with auto fallback on failure
async function fetchFromInvidious(path: string): Promise<any> {
  let lastError = null;
  for (const instance of INVIDIOUS_INSTANCES) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    try {
      const url = `${instance}${path}`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      clearTimeout(timeoutId);
      lastError = err;
      console.warn(`Invidious fetch failed on ${instance}, trying next...`, err);
    }
  }
  throw lastError || new Error('All Invidious instances failed');
}

export async function searchYouTube(query: string, apiKey?: string): Promise<Track[]> {
  if (!query.trim()) return [];

  // 1. Official YouTube API Search
  if (apiKey && apiKey.trim()) {
    try {
      const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=15&q=${encodeURIComponent(query)}&type=video&key=${apiKey}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`YouTube API error: ${res.statusText}`);
      const data = await res.json();
      
      return (data.items || []).map((item: any) => {
        const { title, channelTitle, thumbnails } = item.snippet;
        const cleaned = cleanTitle(title);
        const artistName = cleaned.artist === 'YouTube Creator' ? channelTitle : cleaned.artist;
        
        return {
          id: `yt-${item.id.videoId}`,
          title: cleaned.title,
          artist: artistName,
          album: 'YouTube Stream',
          coverUrl: thumbnails?.high?.url || thumbnails?.medium?.url || `https://img.youtube.com/vi/${item.id.videoId}/maxresdefault.jpg`,
          audioUrl: '',
          youtubeId: item.id.videoId,
          duration: 0, // Will be fetched dynamically when playing
          rating: 0
        };
      });
    } catch (e) {
      console.error('YouTube API Search failed, falling back to Invidious', e);
    }
  }

  // 2. Invidious Fallback Search
  try {
    const data = await fetchFromInvidious(`/api/v1/search?q=${encodeURIComponent(query)}&type=video`);
    return (data || [])
      .filter((item: any) => item.type === 'video')
      .map((item: any) => {
        const cleaned = cleanTitle(item.title);
        const artistName = cleaned.artist === 'YouTube Creator' ? item.author : cleaned.artist;
        
        return {
          id: `yt-${item.videoId}`,
          title: cleaned.title,
          artist: artistName,
          album: 'YouTube Stream',
          coverUrl: item.videoThumbnails?.[0]?.url || `https://img.youtube.com/vi/${item.videoId}/maxresdefault.jpg`,
          audioUrl: '',
          youtubeId: item.videoId,
          duration: item.lengthSeconds || 0,
          rating: 0
        };
      });
  } catch (e) {
    console.error('Invidious search failed, returning filtered static library', e);
    // Simple filter on static fallback list
    const q = query.toLowerCase();
    return STATIC_TRENDING_FALLBACK.filter(
      t => t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q)
    );
  }
}

export async function getTrendingYouTubeMusic(apiKey?: string): Promise<Track[]> {
  // 1. Official YouTube API Trending Music
  if (apiKey && apiKey.trim()) {
    try {
      // chart=mostPopular, videoCategoryId=10 (Music)
      const url = `https://www.googleapis.com/youtube/v3/videos?chart=mostPopular&videoCategoryId=10&maxResults=12&part=snippet,contentDetails&key=${apiKey}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`YouTube API error: ${res.statusText}`);
      const data = await res.json();
      
      return (data.items || []).map((item: any) => {
        const { title, channelTitle, thumbnails } = item.snippet;
        const cleaned = cleanTitle(title);
        const artistName = cleaned.artist === 'YouTube Creator' ? channelTitle : cleaned.artist;
        const duration = item.contentDetails?.duration ? parseISODuration(item.contentDetails.duration) : 0;
        
        return {
          id: `yt-${item.id}`,
          title: cleaned.title,
          artist: artistName,
          album: 'Trending Video',
          coverUrl: thumbnails?.high?.url || thumbnails?.medium?.url || `https://img.youtube.com/vi/${item.id}/maxresdefault.jpg`,
          audioUrl: '',
          youtubeId: item.id,
          duration: duration,
          rating: 5
        };
      });
    } catch (e) {
      console.error('YouTube API Trending failed, falling back to Invidious', e);
    }
  }

  // 2. Invidious Fallback Trending Music
  try {
    const data = await fetchFromInvidious('/api/v1/trending?type=music');
    return (data || [])
      .slice(0, 12)
      .map((item: any) => {
        const cleaned = cleanTitle(item.title);
        const artistName = cleaned.artist === 'YouTube Creator' ? item.author : cleaned.artist;
        
        return {
          id: `yt-${item.videoId}`,
          title: cleaned.title,
          artist: artistName,
          album: 'Trending Video',
          coverUrl: item.videoThumbnails?.[0]?.url || `https://img.youtube.com/vi/${item.videoId}/maxresdefault.jpg`,
          audioUrl: '',
          youtubeId: item.videoId,
          duration: item.lengthSeconds || 0,
          rating: 5
        };
      });
  } catch (e) {
    console.error('Invidious trending failed, returning static fallback playlist', e);
    return STATIC_TRENDING_FALLBACK;
  }
}
