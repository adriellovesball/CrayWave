import { Track, SearchResult, ArtistInfo, AlbumInfo } from '../types';

// Free Jamendo Client ID for authorized web streaming & search
const JAMENDO_CLIENT_ID = 'e9c7ea01';
const BASE_URL = 'https://api.jamendo.com/v3.0';

export class JamendoProvider {
  /**
   * Search tracks on Jamendo
   */
  async searchTracks(query: string, limit: number = 15): Promise<Track[]> {
    if (!query.trim()) return [];
    try {
      const url = `${BASE_URL}/tracks/?client_id=${JAMENDO_CLIENT_ID}&format=json&limit=${limit}&search=${encodeURIComponent(query)}&include=musicinfo&audioformat=mp32`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Jamendo API error: ${res.statusText}`);
      const data = await res.json();
      
      if (!data.results) return [];

      return data.results.map((item: any): Track => ({
        id: `jamendo-${item.id}`,
        title: item.name,
        artist: item.artist_name,
        album: item.album_name || 'Single',
        coverUrl: item.album_image || item.image || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=400',
        audioUrl: item.audio,
        duration: item.duration || 180,
        provider: 'jamendo',
        providerId: item.id,
        playbackType: 'audio',
        plays: `${Math.floor((item.stats?.rate_downloads_total || 5000) / 1000)}k Plays`,
        year: item.releasedate ? item.releasedate.split('-')[0] : '2023',
        genre: item.musicinfo?.tags?.genres?.[0] || 'Alternative',
      }));
    } catch (err) {
      console.warn('Jamendo search failed:', err);
      return [];
    }
  }

  /**
   * Fetch trending / popular tracks from Jamendo
   */
  async getTrendingTracks(limit: number = 20): Promise<Track[]> {
    try {
      const url = `${BASE_URL}/tracks/?client_id=${JAMENDO_CLIENT_ID}&format=json&limit=${limit}&order=popularity_total&include=musicinfo&audioformat=mp32`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Jamendo API error: ${res.statusText}`);
      const data = await res.json();

      if (!data.results) return [];

      return data.results.map((item: any): Track => ({
        id: `jamendo-${item.id}`,
        title: item.name,
        artist: item.artist_name,
        album: item.album_name || 'Popular Release',
        coverUrl: item.album_image || item.image || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=400',
        audioUrl: item.audio,
        duration: item.duration || 180,
        provider: 'jamendo',
        providerId: item.id,
        playbackType: 'audio',
        plays: `${Math.floor((item.stats?.rate_downloads_total || 25000) / 1000)}k Plays`,
        year: item.releasedate ? item.releasedate.split('-')[0] : '2024',
        genre: item.musicinfo?.tags?.genres?.[0] || 'Pop',
      }));
    } catch (err) {
      console.warn('Jamendo trending fetch failed:', err);
      return [];
    }
  }

  /**
   * Search artists on Jamendo
   */
  async searchArtists(query: string, limit: number = 6): Promise<ArtistInfo[]> {
    if (!query.trim()) return [];
    try {
      const url = `${BASE_URL}/artists/?client_id=${JAMENDO_CLIENT_ID}&format=json&limit=${limit}&namesearch=${encodeURIComponent(query)}&hasimage=true`;
      const res = await fetch(url);
      if (!res.ok) return [];
      const data = await res.json();

      if (!data.results) return [];

      return data.results.map((item: any): ArtistInfo => ({
        id: `jamendo-artist-${item.id}`,
        name: item.name,
        avatarUrl: item.image || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
        plays: 'Popular Artist',
        bio: item.website || 'Verified Jamendo Artist',
      }));
    } catch {
      return [];
    }
  }

  /**
   * Search albums on Jamendo
   */
  async searchAlbums(query: string, limit: number = 6): Promise<AlbumInfo[]> {
    if (!query.trim()) return [];
    try {
      const url = `${BASE_URL}/albums/?client_id=${JAMENDO_CLIENT_ID}&format=json&limit=${limit}&namesearch=${encodeURIComponent(query)}`;
      const res = await fetch(url);
      if (!res.ok) return [];
      const data = await res.json();

      if (!data.results) return [];

      return data.results.map((item: any): AlbumInfo => ({
        id: `jamendo-album-${item.id}`,
        title: item.name,
        artist: item.artist_name,
        coverUrl: item.image || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=400',
        releaseDate: item.releasedate,
      }));
    } catch {
      return [];
    }
  }

  /**
   * Get tracks for a specific genre or tag
   */
  async getTracksByGenre(genre: string, limit: number = 10): Promise<Track[]> {
    try {
      const url = `${BASE_URL}/tracks/?client_id=${JAMENDO_CLIENT_ID}&format=json&limit=${limit}&tags=${encodeURIComponent(genre.toLowerCase())}&order=popularity_total&audioformat=mp32`;
      const res = await fetch(url);
      if (!res.ok) return [];
      const data = await res.json();

      if (!data.results) return [];

      return data.results.map((item: any): Track => ({
        id: `jamendo-${item.id}`,
        title: item.name,
        artist: item.artist_name,
        album: item.album_name || genre,
        coverUrl: item.album_image || item.image || 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?auto=format&fit=crop&q=80&w=400',
        audioUrl: item.audio,
        duration: item.duration || 180,
        provider: 'jamendo',
        providerId: item.id,
        playbackType: 'audio',
        genre: genre,
      }));
    } catch {
      return [];
    }
  }
}

export const jamendoProvider = new JamendoProvider();
