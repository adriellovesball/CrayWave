import React from 'react';
import { useAudio } from '../contexts/AudioContext';
import { Visualizer } from './Visualizer';
import { Rating } from './Rating';
import { LyricsView } from './LyricsView';
import { motion, AnimatePresence } from 'motion/react';
import { Disc, Share2, Heart, MoreHorizontal, FileText, Upload } from 'lucide-react';
import { cn } from '../lib/utils';

export const MainView: React.FC = () => {
  const { currentTrack, state, addTracks, updateTrackRating, showLyrics, setShowLyrics, setView } = useAudio();
  const [isOver, setIsOver] = React.useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsOver(false);
    
    const files = Array.from(e.dataTransfer.files) as File[];
    const audioFiles = files.filter(f => f.type.startsWith('audio/'));
    
    if (audioFiles.length > 0) {
      const newTracks = audioFiles.map(file => ({
        id: Math.random().toString(36).substring(2, 11),
        title: file.name.replace(/\.[^/.]+$/, ""),
        artist: 'Local File',
        album: 'Session Upload',
        coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=400',
        audioUrl: URL.createObjectURL(file),
        duration: 0
      }));
      addTracks(newTracks);
    }
  };

  return (
    <div 
      className="flex-1 h-full relative overflow-y-auto custom-scrollbar flex flex-col items-center justify-start p-8 md:p-20 transition-colors duration-300"
      style={{ backgroundColor: 'var(--bg-primary)' }}
      onDragOver={(e) => { e.preventDefault(); setIsOver(true); }}
      onDragLeave={() => setIsOver(false)}
      onDrop={handleDrop}
    >
      <AnimatePresence>
        {showLyrics && <LyricsView key="lyrics" onClose={() => setShowLyrics(false)} />}
      </AnimatePresence>

      <AnimatePresence>
        {isOver && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute inset-4 z-50 rounded-3xl border-2 border-dashed flex flex-col items-center justify-center pointer-events-none transition-colors duration-300"
            style={{ 
              borderColor: 'var(--accent)', 
              backgroundColor: 'rgba(var(--accent-rgb), 0.05)',
              backdropFilter: 'blur(16px)'
            }}
          >
            <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4 shadow-[0_0_50px_rgba(244,63,94,0.3)]"
                 style={{ backgroundColor: 'var(--accent)' }}>
              <Upload className="w-8 h-8 text-white" />
            </div>
            <p className="text-xl font-bold tracking-tight uppercase" style={{ color: 'var(--text-primary)' }}>Drop your real songs here</p>
            <p className="font-mono text-xs uppercase tracking-widest mt-2" style={{ color: 'var(--accent)' }}>MP3 • WAV • AAC</p>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Dynamic Background Blur */}
      <AnimatePresence mode="wait">
        <motion.div 
          key={currentTrack.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.2 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5 }}
          className="absolute inset-0 z-0 pointer-events-none"
        >
          <img 
            src={currentTrack.coverUrl} 
            className="w-full h-full object-cover scale-150 blur-[120px]" 
            alt="" 
          />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 w-full max-w-4xl flex flex-col items-center py-12">
        {/* Main Artwork and Visualizer Container */}
        <div className="relative w-full flex flex-col items-center gap-12">
          
          <motion.div 
             key={currentTrack.id}
             initial={{ scale: 0.9, opacity: 0, y: 20 }}
             animate={{ scale: 1, opacity: 1, y: 0 }}
             transition={{ duration: 0.8, ease: "easeOut" }}
             className="relative group"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-rose-500/20 to-indigo-500/20 blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
            
            {/* Spinning disc effect when playing */}
            {state.status === 'playing' && (
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                className="absolute -right-20 top-1/2 -translate-y-1/2 w-80 h-80 bg-black rounded-full border-[10px] border-[#222] shadow-2xl opacity-40 z-[-1]"
              >
                <div className="absolute inset-0 flex items-center justify-center">
                   <div className="w-1/3 h-1/3 border-2 border-white/10 rounded-full" />
                </div>
              </motion.div>
            )}

            <div className="w-[400px] h-[400px] rounded-2xl overflow-hidden shadow-2xl relative border"
                 style={{ borderColor: 'var(--border-color)' }}>
              <img 
                src={currentTrack.coverUrl} 
                className="w-full h-full object-cover" 
                alt={currentTrack.title} 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>

            {/* Floating badges/buttons */}
            <div className="absolute -left-16 top-1/4 flex flex-col gap-4">
              <button 
                onClick={() => setShowLyrics(true)}
                className={cn(
                  "w-12 h-12 backdrop-blur-xl border rounded-full flex items-center justify-center transition-all shadow-lg",
                  showLyrics ? "bg-rose-500/10 border-rose-500/30 text-rose-500" : "bg-white/5 border-white/10 text-white/60 hover:text-white"
                )}
                style={!showLyrics ? { backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' } : {}}
              >
                <FileText className="w-5 h-5" />
              </button>
              {[Heart, Share2, MoreHorizontal].map((Icon, idx) => (
                <button 
                  key={idx}
                  className="w-12 h-12 backdrop-blur-xl border rounded-full flex items-center justify-center transition-all shadow-lg"
                  style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}
                >
                  <Icon className="w-5 h-5" />
                </button>
              ))}
            </div>
          </motion.div>

          <div className="w-full flex flex-col items-center text-center">
            <motion.h2 
              key={`title-${currentTrack.id}`}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-6xl font-bold tracking-tighter mb-4"
              style={{ color: 'var(--text-primary)' }}
            >
              {currentTrack.title}
            </motion.h2>
            <motion.p 
              key={`artist-${currentTrack.id}`}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="font-medium mb-6"
              style={{ color: 'var(--text-secondary)' }}
            >
              <span 
                onClick={() => setView('artist', currentTrack.artist)}
                className="hover:text-[var(--accent)] cursor-pointer transition-colors"
                style={{ color: 'var(--text-secondary)' }}
              >
                {currentTrack.artist}
              </span> • {currentTrack.album}
            </motion.p>
            
            <Rating 
              value={currentTrack.rating} 
              onChange={(r) => updateTrackRating(currentTrack.id, r)}
              className="mb-8"
            />
          </div>

          <div className="w-full max-w-2xl px-10">
            <Visualizer />
          </div>
        </div>

        {/* Keyboard hints */}
        <div className="absolute bottom-[-100px] flex items-center gap-10 opacity-20 hover:opacity-100 transition-opacity duration-300">
           <div className="flex items-center gap-2">
             <kbd className="px-2 py-1 bg-white/10 rounded-md text-[10px] font-mono border border-white/10">SPACE</kbd>
             <span className="text-[10px] font-mono tracking-wider">PLAY/PAUSE</span>
           </div>
           <div className="flex items-center gap-2">
             <kbd className="px-2 py-1 bg-white/10 rounded-md text-[10px] font-mono border border-white/10">← / →</kbd>
             <span className="text-[10px] font-mono tracking-wider">SEEK</span>
           </div>
        </div>
      </div>
    </div>
  );
};
