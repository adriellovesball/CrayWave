import React from 'react';
import { useAudio, CategoryTab } from '../contexts/AudioContext';
import { Search, Bell, Settings, Moon, Sun, X } from 'lucide-react';

export const Header: React.FC = () => {
  const { 
    searchQuery, setSearchQuery, 
    activeCategory, setActiveCategory,
    theme, setTheme, setView, view
  } = useAudio();

  const categories: CategoryTab[] = ['MUSIC', 'PODCAST', 'LIVE'];

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.trim() && view !== 'search') {
      setView('search');
    } else if (!val.trim() && view === 'search') {
      setView('explore');
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    if (view === 'search') setView('explore');
  };

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b shrink-0 transition-colors duration-300 select-none" 
            style={{ 
              backgroundColor: 'var(--bg-card)', 
              borderColor: 'var(--border-color)' 
            }}>
      {/* Top category tabs */}
      <div className="flex items-center gap-6">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setActiveCategory(cat);
              if (view !== 'explore') setView('explore');
            }}
            className={`text-xs font-bold tracking-wider relative py-1 transition-colors ${
              activeCategory === cat 
                ? 'text-[#587bf8]' 
                : 'text-[#8e95a5] hover:text-white'
            }`}
          >
            {cat}
            {activeCategory === cat && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#587bf8] rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* Pill Search Bar */}
      <div className="relative w-72 md:w-96 group">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#525968] transition-colors group-focus-within:text-[#587bf8]" />
        <input
          type="text"
          value={searchQuery}
          onChange={handleSearchChange}
          placeholder="Search songs, artists, albums, or playlists..."
          className="w-full bg-[#121418] pl-9 pr-8 py-2 text-xs rounded-full border border-[#1e222d] text-white placeholder-[#525968] transition-all focus:outline-none focus:border-[#587bf8] focus:ring-1 focus:ring-[#587bf8]/50"
        />
        {searchQuery && (
          <button
            onClick={handleClearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#525968] hover:text-white"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* User profile & action buttons */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-full hover:bg-white/5 text-[#8e95a5] hover:text-white transition-colors"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button 
          onClick={() => alert('CrayWave is connected to live Jamendo catalog and local IndexedDB audio library.')}
          className="p-2 rounded-full hover:bg-white/5 text-[#8e95a5] hover:text-white transition-colors" 
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
        </button>

        {/* CrayWave User Profile Badge */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-[#1e222d] cursor-pointer group">
          <div className="w-8 h-8 rounded-lg overflow-hidden border border-white/10 group-hover:border-[#587bf8] transition-colors">
            <img 
              src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120" 
              alt="CrayWave User" 
              className="w-full h-full object-cover"
            />
          </div>
          <span className="text-xs font-semibold text-white group-hover:text-[#587bf8] transition-colors hidden sm:inline">
            CrayWave User
          </span>
        </div>
      </div>
    </header>
  );
};


