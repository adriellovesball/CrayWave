import React from 'react';
import { useAudio } from '../contexts/AudioContext';
import { Search, Moon, Sun, ChevronLeft, ChevronRight, Key, Check, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';

export const Header: React.FC = () => {
  const { 
    searchQuery, setSearchQuery, theme, setTheme, 
    view, setView, youtubeApiKey, setYoutubeApiKey 
  } = useAudio();

  const handleConfigureKey = () => {
    const key = prompt('Enter your YouTube API Key v3 (leave empty to use the Invidious public fallback):', youtubeApiKey);
    if (key !== null) {
      setYoutubeApiKey(key.trim());
      alert(key.trim() ? 'YouTube API Key saved successfully!' : 'Switched to public Invidious fallback.');
    }
  };

  const isKeyActive = !!youtubeApiKey.trim();

  return (
    <header 
      className="h-16 flex items-center justify-between px-8 border-b transition-colors duration-300 relative z-40 bg-transparent"
      style={{ borderColor: 'var(--border-color)' }}
    >
      {/* Left: Navigation Arrows & Search Input */}
      <div className="flex items-center gap-6 flex-1 max-w-xl">
        {/* Nav Arrows */}
        <div className="flex items-center gap-2.5">
          <button 
            onClick={() => setView('home')}
            className="w-9 h-9 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--accent)] hover:border-[var(--accent)] hover:scale-105 active:scale-95 transition-all duration-200 shadow-sm cursor-pointer"
            title="Go to Home"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setView('playing')}
            className="w-9 h-9 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--accent)] hover:border-[var(--accent)] hover:scale-105 active:scale-95 transition-all duration-200 shadow-sm cursor-pointer"
            title="Go to Player"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Search input (only displayed in 'search' view) */}
        {view === 'search' && (
          <div className="relative w-full group animate-in fade-in slide-in-from-left-4 duration-300">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="What do you want to play?"
              className="w-full bg-[var(--bg-tertiary)] pl-10 pr-4 py-2.5 text-sm rounded-full border border-transparent focus:border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 transition-all font-medium"
            />
          </div>
        )}
      </div>

      {/* Right: API settings & Theme Toggle */}
      <div className="flex items-center gap-4">
        {/* YouTube API Pill */}
        <button
          onClick={handleConfigureKey}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all border",
            isKeyActive 
              ? "bg-[var(--accent)]/10 border-[var(--accent)]/30 text-[var(--accent)] hover:bg-[var(--accent)]/20" 
              : "bg-amber-500/10 border-amber-500/30 text-amber-500 hover:bg-amber-500/20"
          )}
          title={isKeyActive ? "YouTube API Key is Active" : "Using public Invidious fallback. Click to add key."}
        >
          {isKeyActive ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">YouTube API Active</span>
            </>
          ) : (
            <>
              <AlertCircle className="w-3.5 h-3.5 animate-pulse" />
              <span className="hidden sm:inline">Using YouTube Fallback</span>
            </>
          )}
        </button>

        {/* Theme Switcher */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-full border transition-all hover:scale-105 active:scale-95 shadow-sm hover:bg-[var(--bg-tertiary)]"
          style={{ 
            borderColor: 'var(--border-color)',
            backgroundColor: 'var(--bg-secondary)',
            color: 'var(--text-primary)'
          }}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
