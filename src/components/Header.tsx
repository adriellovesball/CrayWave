import React from 'react';
import { useAudio } from '../contexts/AudioContext';
import { Search, Moon, Sun } from 'lucide-react';

export const Header: React.FC = () => {
  const { searchQuery, setSearchQuery, theme, setTheme } = useAudio();

  return (
    <header className="h-16 flex items-center justify-between px-8 border-b transition-colors duration-300" 
            style={{ 
              backgroundColor: 'var(--bg-primary)', 
              borderColor: 'var(--border-color)' 
            }}>
      <div className="relative w-full max-w-md group">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors" 
                style={{ color: 'var(--text-tertiary)' }} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search your library..."
          className="w-full bg-transparent pl-10 pr-4 py-2 text-sm rounded-xl border transition-all focus:outline-none focus:ring-2 focus:ring-rose-500/20"
          style={{ 
            borderColor: 'var(--border-color)',
            color: 'var(--text-primary)',
            backgroundColor: 'var(--bg-secondary)'
          }}
        />
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-full border transition-all hover:scale-110 active:scale-95 shadow-sm"
          style={{ 
            borderColor: 'var(--border-color)',
            backgroundColor: 'var(--bg-secondary)',
            color: 'var(--text-primary)'
          }}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>
    </header>
  );
};
