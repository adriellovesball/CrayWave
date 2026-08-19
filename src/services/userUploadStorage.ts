import { Track } from '../types';

const DB_NAME = 'craywave_library_db';
const DB_VERSION = 1;
const STORE_NAME = 'user_tracks';

export interface StoredUserTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  genre?: string;
  coverUrl?: string;
  audioBlob: Blob;
  addedAt: number;
}

class UserUploadStorage {
  private dbPromise: Promise<IDBDatabase>;

  constructor() {
    this.dbPromise = this.initDB();
  }

  private initDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        reject('IndexedDB not supported');
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (e: any) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Save uploaded track and blob into IndexedDB
   */
  async saveTrack(track: Omit<StoredUserTrack, 'addedAt'>): Promise<Track> {
    const db = await this.dbPromise;
    const item: StoredUserTrack = {
      ...track,
      addedAt: Date.now(),
    };

    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(item);

      req.onsuccess = () => {
        const audioUrl = URL.createObjectURL(item.audioBlob);
        resolve({
          id: item.id,
          title: item.title,
          artist: item.artist,
          album: item.album,
          duration: item.duration,
          coverUrl: item.coverUrl || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=400',
          audioUrl,
          provider: 'local',
          playbackType: 'blob',
          genre: item.genre || 'Local Audio',
          year: new Date().getFullYear().toString(),
          addedAt: item.addedAt,
        });
      };
      req.onerror = () => reject(req.error);
    });
  }

  /**
   * Load all user uploaded tracks from IndexedDB
   */
  async getAllTracks(): Promise<Track[]> {
    try {
      const db = await this.dbPromise;
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();

        req.onsuccess = () => {
          const items: StoredUserTrack[] = req.result || [];
          const tracks: Track[] = items.map(item => ({
            id: item.id,
            title: item.title,
            artist: item.artist,
            album: item.album,
            duration: item.duration,
            coverUrl: item.coverUrl || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=400',
            audioUrl: URL.createObjectURL(item.audioBlob),
            provider: 'local',
            playbackType: 'blob',
            genre: item.genre || 'Local Audio',
            year: new Date(item.addedAt).getFullYear().toString(),
            addedAt: item.addedAt,
          }));
          resolve(tracks);
        };
        req.onerror = () => reject(req.error);
      });
    } catch {
      return [];
    }
  }

  /**
   * Delete uploaded track
   */
  async deleteTrack(id: string): Promise<boolean> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);

      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }
}

export const userUploadStorage = new UserUploadStorage();
