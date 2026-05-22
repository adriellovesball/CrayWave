import React from 'react';
import { useAudio } from '../contexts/AudioContext';
import { PLAYLIST } from '../data/tracks';
import { Play, ArrowLeft, MoreHorizontal, User } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export const ArtistView: React.FC = () => {
  const { selectedArtistName, setView, setTrack, playlist, addTracks } = useAudio();
  
  if (!selectedArtistName) return null;

  const artistTracks = PLAYLIST.filter(t => t.artist.includes(selectedArtistName));
  const artistImage = artistTracks[0]?.coverUrl || '';

  const handlePlayArtist = () => {
    addTracks(artistTracks);
    // Find the index of the first track we just added
    const newIndex = playlist.length;
    setTrack(newIndex);
    setView('playing');
  };

  return (
    <div className="flex-1 h-full relative overflow-y-auto custom-scrollbar transition-colors duration-300"
         style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Header with Background Blur */}
      <div className="relative h-80 w-full overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center blur-3xl opacity-20 scale-110"
          style={{ backgroundImage: `url(${artistImage})` }}
        />
        <div className="absolute inset-0 transition-colors duration-300" 
             style={{ background: 'linear-gradient(to bottom, transparent, var(--bg-primary))' }} />
        
        <div className="relative z-10 p-8 md:p-12 h-full flex flex-col justify-between">
          <button 
            onClick={() => setView('playing')}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-colors border shadow-lg"
            style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-end gap-6">
            <div className="w-32 h-32 md:w-48 md:h-48 rounded-full overflow-hidden border-4 shadow-2xl"
                 style={{ borderColor: 'var(--border-color)' }}>
              <img src={artistImage} alt={selectedArtistName} className="w-full h-full object-cover" />
            </div>
            <div className="pb-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="bg-rose-500 rounded-full p-1 shadow-lg shadow-rose-500/20">
                  <User className="w-3 h-3 text-white fill-current" />
                </div>
                <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-rose-500">Verified Artist</span>
              </div>
              <h1 className="text-4xl md:text-7xl font-bold tracking-tighter uppercase"
                  style={{ color: 'var(--text-primary)' }}>{selectedArtistName}</h1>
              <p className="mt-2 font-mono text-xs" style={{ color: 'var(--text-tertiary)' }}>{artistTracks.length} tracks in library</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-8 md:p-12">
        <div className="flex items-center gap-4 mb-12">
          <button 
            onClick={handlePlayArtist}
            className="px-8 py-3 rounded-full font-bold uppercase tracking-widest text-xs flex items-center gap-2 hover:scale-105 transition-all shadow-md"
            style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-primary)' }}
          >
            <Play className="w-4 h-4 fill-current" />
            Play Artist
          </button>
          <button className="w-10 h-10 rounded-full border flex items-center justify-center transition-colors hover:scale-105 shadow-sm"
                  style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-1">
          {artistTracks.map((track, i) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              key={track.id}
              onClick={() => {
                addTracks([track]);
                setTrack(playlist.length);
                setView('playing');
              }}
              className="group flex items-center gap-4 p-3 rounded-xl transition-all cursor-pointer border border-transparent hover:shadow-sm"
              style={{ paddingLeft: '1rem', paddingRight: '1rem' }}
            >
              <style dangerouslySetInnerHTML={{ __html: `
                .artist-track-item:hover { 
                  background-color: var(--bg-secondary);
                  border-color: var(--border-color);
                }
              `}} />
              <span className="w-6 font-mono text-sm text-right group-hover:text-[var(--text-primary)] transition-colors"
                    style={{ color: 'var(--text-tertiary)' }}>{i + 1}</span>
              <img src={track.coverUrl} className="w-12 h-12 rounded-lg object-cover shadow-sm" alt="" />
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate" style={{ color: 'var(--text-primary)' }}>{track.title}</p>
                <p className="text-xs truncate" style={{ color: 'var(--text-tertiary)' }}>{track.album}</p>
              </div>
              <span className="font-mono text-xs group-hover:text-[var(--text-primary)] transition-colors"
                    style={{ color: 'var(--text-tertiary)' }}>
                {Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, '0')}
              </span>
              {/* Using a hover script class since style prop doesn't handle pseudo classes well in inline maps without a wrapper */}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
