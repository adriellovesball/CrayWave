import React from 'react';
import { AudioProvider } from './contexts/AudioContext';
import { Sidebar } from './components/Sidebar';
import { PlayerControls } from './components/PlayerControls';
import { MainView } from './components/MainView';
import { HomeView } from './components/HomeView';
import { SearchView } from './components/SearchView';
import { ArtistView } from './components/ArtistView';
import { Header } from './components/Header';
import { useAudio } from './contexts/AudioContext';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

const AppInner: React.FC = () => {
  useKeyboardShortcuts();
  const { view } = useAudio();

  return (
    <div className="flex flex-col h-screen w-full bg-[var(--bg-primary)] overflow-hidden select-none text-[var(--text-secondary)]">
      <div className="flex flex-1 min-h-0 p-2 gap-2 overflow-hidden">
        <Sidebar />
        <main className="flex-1 min-w-0 bg-[var(--bg-secondary)] rounded-lg overflow-hidden flex flex-col relative border border-[var(--border-color)]">
          {view !== 'playing' && <Header />}
          {view === 'home' && <HomeView />}
          {view === 'search' && <SearchView />}
          {view === 'playing' && <MainView />}
          {view === 'artist' && <ArtistView />}
        </main>
      </div>
      <PlayerControls />
    </div>
  );
};

export default function App() {
  return (
    <AudioProvider>
      <AppInner />
    </AudioProvider>
  );
}
