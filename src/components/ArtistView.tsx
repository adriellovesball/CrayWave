import React from 'react';
import { useAudio } from '../contexts/AudioContext';
import { PLAYLIST } from '../data/tracks';
import { Play, ArrowLeft, MoreHorizontal, User, Heart, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export const ArtistView: React.FC = () => {
  const { selectedArtistName, setView, playTrack, toggleLikeTrack, isLiked, addToQueue } = useAudio();
  
  if (!selectedArtistName) return null;

  const artistTracks = PLAYLIST.filter(t => t.artist.toLowerCase().includes(selectedArtistName.toLowerCase()));
  const artistImage = artistTracks[0]?.coverUrl || 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=600';

  const handlePlayArtist = () => {
    if (artistTracks.length > 0) {
      playTrack(artistTracks[0], artistTracks);
    }
  };

  return (
    <div className="flex-1 h-full relative overflow-y-auto custom-scrollbar transition-colors duration-300"
         style={{ backgroundColor: 'var(--bg-app)' }}>
      {/* Header with Background Blur */}
      <div className="relative h-80 w-full overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center blur-3xl opacity-20 scale-110"
          style={{ backgroundImage: `url(${artistImage})` }}
        />
        <div className="absolute inset-0 transition-colors duration-300" 
             style={{ background: 'linear-gradient(to bottom, transparent, var(--bg-app))' }} />
        
        <div className="relative z-10 p-8 md:p-12 h-full flex flex-col justify-between">
          <button 
            onClick={() => setView('explore')}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-colors border shadow-lg"
            style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-end gap-6">
            <div className="w-32 h-32 md:w-44 md:h-44 rounded-full overflow-hidden border-4 shadow-2xl shrink-0"
                 style={{ borderColor: 'var(--border-color)' }}>
              <img src={artistImage} alt={selectedArtistName} className="w-full h-full object-cover" />
            </div>
            <div className="pb-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="bg-[#587bf8] rounded-full p-1 shadow-lg shadow-[#587bf8]/20">
                  <User className="w-3 h-3 text-white fill-current" />
                </div>
                <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#587bf8]">Verified Artist</span>
              </div>
              <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-white">{selectedArtistName}</h1>
              <p className="mt-2 font-mono text-xs text-[#8e95a5]">{artistTracks.length} catalog tracks in library</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-8 md:p-12 space-y-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={handlePlayArtist}
            className="px-8 py-3 rounded-full font-bold uppercase tracking-widest text-xs flex items-center gap-2 bg-[#587bf8] hover:bg-[#4a6ee8] text-white hover:scale-105 transition-all shadow-md"
          >
            <Play className="w-4 h-4 fill-current" />
            Play Artist
          </button>
        </div>

        <div className="space-y-1 bg-[#14161d] border border-[#1e222d] rounded-2xl p-5 shadow-sm">
          {artistTracks.map((track, i) => (
            <div
              key={track.id}
              onClick={() => playTrack(track, artistTracks)}
              className="group flex items-center gap-4 p-3 rounded-xl transition-all cursor-pointer hover:bg-[#191c26] border border-transparent hover:border-[#272b38]"
            >
              <span className="w-6 font-mono text-xs text-right text-[#525968] group-hover:text-white transition-colors">{i + 1}</span>
              <img src={track.coverUrl} className="w-10 h-10 rounded-lg object-cover shadow-sm" alt="" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-xs text-white truncate group-hover:text-[#587bf8]">{track.title}</p>
                <p className="text-[10px] text-[#8e95a5] truncate">{track.album}</p>
              </div>
              <span className="font-mono text-xs text-[#525968] group-hover:text-white transition-colors">
                {Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, '0')}
              </span>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => { e.stopPropagation(); toggleLikeTrack(track); }}
                  className={cn("p-1.5 rounded hover:text-white transition-colors", isLiked(track.id) ? "text-[#587bf8] opacity-100" : "text-[#8e95a5]")}
                >
                  <Heart className={cn("w-3.5 h-3.5", isLiked(track.id) ? "fill-current" : "")} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); addToQueue(track); }}
                  className="p-1.5 text-[#8e95a5] hover:text-white transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

