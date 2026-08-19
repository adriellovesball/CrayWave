import { Track, SearchResult, ArtistInfo, AlbumInfo, Playlist } from '../types';
import { jamendoProvider } from './jamendoProvider';
import { userUploadStorage } from './userUploadStorage';
import { PLAYLIST as DEFAULT_FEATURED_TRACKS, TOP_ARTISTS as DEFAULT_ARTISTS } from '../data/tracks';

export class MusicService {
  /**
   * Universal search across Jamendo, local uploads, and featured tracks
   */
  async search(query: string, customPlaylists: Playlist[] = []): Promise<SearchResult> {
    const cleanQuery = query.trim().toLowerCase();
    if (!cleanQuery) {
      return { tracks: [], artists: [], albums: [], playlists: [] };
    }

    // 1. Query Jamendo Provider
    const [jamendoTracks, jamendoArtists, jamendoAlbums] = await Promise.all([
      jamendoProvider.searchTracks(cleanQuery, 12),
      jamendoProvider.searchArtists(cleanQuery, 6),
      jamendoProvider.searchAlbums(cleanQuery, 6),
    ]);

    // 2. Query Local Uploads
    const localTracks = await userUploadStorage.getAllTracks();
    const matchedLocal = localTracks.filter(t => 
      t.title.toLowerCase().includes(cleanQuery) ||
      t.artist.toLowerCase().includes(cleanQuery) ||
      t.album.toLowerCase().includes(cleanQuery)
    );

    // 3. Query Featured tracks
    const matchedFeatured = DEFAULT_FEATURED_TRACKS.filter(t =>
      t.title.toLowerCase().includes(cleanQuery) ||
      t.artist.toLowerCase().includes(cleanQuery) ||
      t.album.toLowerCase().includes(cleanQuery)
    );

    // Merge and deduplicate tracks by title + artist key
    const seenKeys = new Set<string>();
    const allTracks: Track[] = [];

    for (const track of [...matchedLocal, ...matchedFeatured, ...jamendoTracks]) {
      const key = `${track.title.toLowerCase().trim()}-${track.artist.toLowerCase().trim()}`;
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        allTracks.push(track);
      }
    }

    // 4. Query Matching Artists from default + Jamendo
    const matchedDefaultArtists: ArtistInfo[] = DEFAULT_ARTISTS
      .filter(a => a.name.toLowerCase().includes(cleanQuery))
      .map(a => ({
        id: a.id,
        name: a.name,
        avatarUrl: a.avatarUrl,
        plays: a.plays,
      }));

    const allArtists: ArtistInfo[] = [...matchedDefaultArtists, ...jamendoArtists];

    // 5. Query matching custom playlists
    const matchedPlaylists = customPlaylists.filter(p => 
      p.title.toLowerCase().includes(cleanQuery) ||
      (p.description && p.description.toLowerCase().includes(cleanQuery))
    );

    return {
      tracks: allTracks,
      artists: allArtists,
      albums: jamendoAlbums,
      playlists: matchedPlaylists,
    };
  }

  /**
   * Get dynamic recommendations based on user's recent tracks & liked tracks
   */
  async getRecommendations(likedTracks: Track[], recentTracks: Track[]): Promise<Track[]> {
    try {
      // Find user's top genres or artists
      const favoriteGenres = new Set<string>();
      [...likedTracks, ...recentTracks].forEach(t => {
        if (t.genre) favoriteGenres.add(t.genre);
      });

      if (favoriteGenres.size > 0) {
        const firstGenre = Array.from(favoriteGenres)[0];
        const genreRecommendations = await jamendoProvider.getTracksByGenre(firstGenre, 8);
        if (genreRecommendations.length > 0) {
          return genreRecommendations;
        }
      }

      // Fallback to trending
      const trending = await jamendoProvider.getTrendingTracks(10);
      return trending.length > 0 ? trending : DEFAULT_FEATURED_TRACKS.slice(0, 8);
    } catch {
      return DEFAULT_FEATURED_TRACKS.slice(0, 8);
    }
  }

  /**
   * Validate if playback source is reachable/supported
   */
  validatePlayback(track: Track): { isValid: boolean; reason?: string } {
    if (!track) return { isValid: false, reason: 'No track specified' };
    if (track.youtubeId) return { isValid: true };
    if (track.audioUrl && track.audioUrl.trim().length > 0) return { isValid: true };
    return { isValid: false, reason: 'No supported playback stream available' };
  }
}

export const musicService = new MusicService();
