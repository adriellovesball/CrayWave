import React from 'react';
import { AudioProvider } from './contexts/AudioContext';
import { Sidebar } from './components/Sidebar';
import { PlayerControls } from './components/PlayerControls';
import { MainView } from './components/MainView';
import { Header } from './components/Header';
import { ArtistView } from './components/ArtistView';
import { useAudio } from './contexts/AudioContext';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

const AppInner: React.FC = () => {
  useKeyboardShortcuts();
  const { view } = useAudio();

  return (
    <div className="flex flex-col h-screen w-full transition-colors duration-300 overflow-hidden select-none"
         style={{ backgroundColor: 'var(--bg-primary)' }}>
      <Header />
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Sidebar />
        <main className="flex-1 min-w-0 relative" style={{ backgroundColor: 'var(--bg-primary)' }}>
          {view === 'playing' ? <MainView /> : <ArtistView />}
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
