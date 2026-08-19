import React, { useState } from 'react';
import { useAudio } from '../contexts/AudioContext';
import { 
  Compass, Grid, Disc, Users, Radio, 
  Clock, Heart, HardDrive, Plus, Speaker, Activity, ListMusic, Trash2
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export const Sidebar: React.FC = () => {
  const { 
    activeNav, setActiveNav, setView, customPlaylists, 
    createPlaylist, view, selectedPlaylistId 
  } = useAudio();
  const [showNewModal, setShowNewModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const pl = createPlaylist(newTitle.trim(), newDesc.trim());
    setNewTitle('');
    setNewDesc('');
    setShowNewModal(false);
    setView('playlist', { playlistId: pl.id });
    setActiveNav(pl.title);
  };

  const menuItems = [
    { label: 'Explore', icon: Compass, action: () => { setView('explore'); setActiveNav('Explore'); } },
    { label: 'Genres', icon: Grid, action: () => { setView('explore'); setActiveNav('Genres'); } },
    { label: 'Artists', icon: Users, action: () => { setView('explore'); setActiveNav('Artists'); } },
    { label: 'Radio', icon: Radio, action: () => { setView('explore'); setActiveNav('Radio'); } },
  ];

  const libraryItems = [
    { label: 'Recently Played', icon: Clock, action: () => { setView('explore'); setActiveNav('Recently Played'); } },
    { label: 'Liked Songs', icon: Heart, action: () => { setView('liked'); setActiveNav('Liked Songs'); } },
    { label: 'User Uploads', icon: HardDrive, action: () => { setView('uploads'); setActiveNav('User Uploads'); } },
  ];

  return (
    <nav 
      className="w-56 h-full flex flex-col justify-between p-5 border-r shrink-0 transition-colors duration-300 select-none relative"
      style={{ 
        backgroundColor: 'var(--bg-card)', 
        borderColor: 'var(--border-color)' 
      }}
    >
      <div className="flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-1">
        {/* Brand Logo - CRAYWAVE with animated sound wave equalizer */}
        <div 
          onClick={() => { setView('explore'); setActiveNav('Explore'); }}
          className="flex items-center gap-3 cursor-pointer py-1 group"
        >
          <div className="flex items-center gap-[2.5px] h-5 px-1 bg-[#587bf8]/10 rounded-md py-1">
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.div
                key={i}
                animate={{ height: ["30%", "100%", "50%", "90%", "30%"] }}
                transition={{
                  duration: 1.2,
                  repeat: Infinity,
                  delay: i * 0.15,
                  ease: "easeInOut",
                }}
                className="w-1 bg-[#587bf8] rounded-full"
              />
            ))}
          </div>
          <span className="font-extrabold text-lg tracking-tight text-white group-hover:text-[#587bf8] transition-colors">
            CRAYWAVE
          </span>
        </div>

        {/* Section: MENU */}
        <div>
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#525968] mb-2 px-2">
            Menu
          </h4>
          <div className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.label && view === 'explore';
              return (
                <button
                  key={item.label}
                  onClick={item.action}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all text-left",
                    isActive 
                      ? "text-[#587bf8] bg-[#587bf8]/10 font-semibold" 
                      : "text-[#8e95a5] hover:text-white hover:bg-white/5"
                  )}
                >
                  <Icon className={cn("w-3.5 h-3.5", isActive ? "text-[#587bf8]" : "text-[#525968]")} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section: LIBRARY */}
        <div>
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#525968] mb-2 px-2">
            Library
          </h4>
          <div className="space-y-1">
            {libraryItems.map((item) => {
              const Icon = item.icon;
              const isActive = (item.label === 'Liked Songs' && view === 'liked') || 
                               (item.label === 'User Uploads' && view === 'uploads') ||
                               (activeNav === item.label && view === 'explore');
              return (
                <button
                  key={item.label}
                  onClick={item.action}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all text-left",
                    isActive 
                      ? "text-[#587bf8] bg-[#587bf8]/10 font-semibold" 
                      : "text-[#8e95a5] hover:text-white hover:bg-white/5"
                  )}
                >
                  <Icon className={cn("w-3.5 h-3.5", isActive ? "text-[#587bf8]" : "text-[#525968]")} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section: PLAYLISTS */}
        <div>
          <div className="flex items-center justify-between px-2 mb-2">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#525968]">
              Playlists
            </h4>
            <button
              onClick={() => setShowNewModal(true)}
              className="p-1 rounded text-[#8e95a5] hover:text-white hover:bg-white/5 transition-colors"
              title="Create new playlist"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-1">
            <button
              onClick={() => setShowNewModal(true)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-white/80 hover:text-white hover:bg-white/5 transition-all text-left"
            >
              <Plus className="w-3.5 h-3.5 text-[#587bf8]" />
              <span>Create New</span>
            </button>

            {customPlaylists.map((pl) => {
              const isActive = view === 'playlist' && selectedPlaylistId === pl.id;
              return (
                <button
                  key={pl.id}
                  onClick={() => {
                    setView('playlist', { playlistId: pl.id });
                    setActiveNav(pl.title);
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all text-left truncate",
                    isActive 
                      ? "text-[#587bf8] bg-[#587bf8]/10 font-semibold" 
                      : "text-[#8e95a5] hover:text-white hover:bg-white/5"
                  )}
                >
                  <Disc className={cn("w-3.5 h-3.5 shrink-0", isActive ? "text-[#587bf8]" : "text-[#525968]")} />
                  <span className="truncate">{pl.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Connected Device Badge */}
      <div className="mt-4 pt-3 border-t border-[#1e222d] flex items-center gap-3 px-1">
        <div className="w-8 h-8 rounded-lg bg-[#181b22] border border-[#20242f] flex items-center justify-center text-white/70">
          <Speaker className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-white leading-tight truncate">
            CrayWave Device
          </p>
          <p className="text-[9px] text-[#587bf8] flex items-center gap-1 font-medium mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#587bf8] animate-pulse" />
            Active Session
          </p>
        </div>
      </div>

      {/* New Playlist Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form 
            onSubmit={handleCreatePlaylist}
            className="w-full max-w-sm bg-[#161821] border border-[#1e222d] rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <h3 className="text-base font-bold text-white">Create New Playlist</h3>
            
            <div>
              <label className="text-[11px] text-[#8e95a5] font-semibold uppercase block mb-1">Playlist Name</label>
              <input
                type="text"
                autoFocus
                placeholder="My Awesome Playlist"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-[#121418] border border-[#1e222d] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#587bf8]"
              />
            </div>

            <div>
              <label className="text-[11px] text-[#8e95a5] font-semibold uppercase block mb-1">Description (Optional)</label>
              <textarea
                placeholder="Give your playlist a vibe..."
                rows={2}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full bg-[#121418] border border-[#1e222d] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#587bf8] resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#8e95a5] hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#587bf8] hover:bg-[#4a6ee8] text-white text-xs font-semibold transition-all shadow-md"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      )}
    </nav>
  );
};


