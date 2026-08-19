import React from 'react';
import { AudioProvider, useAudio } from './contexts/AudioContext';
import { Sidebar } from './components/Sidebar';
import { RightPlayerPanel } from './components/RightPlayerPanel';
import { MainView } from './components/MainView';
import { Header } from './components/Header';
import { ArtistView } from './components/ArtistView';
import { SearchResultsView } from './components/SearchResultsView';
import { PlaylistDetailView } from './components/PlaylistDetailView';
import { LikedSongsView } from './components/LikedSongsView';
import { UploadsView } from './components/UploadsView';
import { QueueDrawer } from './components/QueueDrawer';
import { FullScreenPlayer } from './components/FullScreenPlayer';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { AnimatePresence } from 'motion/react';

const AppInner: React.FC = () => {
  useKeyboardShortcuts();
  const { view, showQueue, showFullScreen } = useAudio();

  const renderActiveView = () => {
    switch (view) {
      case 'search':
        return <SearchResultsView />;
      case 'playlist':
        return <PlaylistDetailView />;
      case 'artist':
        return <ArtistView />;
      case 'liked':
        return <LikedSongsView />;
      case 'uploads':
        return <UploadsView />;
      case 'explore':
      case 'playing':
      default:
        return <MainView />;
    }
  };

  return (
    <div className="flex flex-col h-screen w-full transition-colors duration-300 overflow-hidden select-none bg-[#0d0f12]">
      {/* Top Header */}
      <Header />
      
      {/* 3-Column Body: Sidebar (Left), Active View (Center), RightPlayerPanel (Right) */}
      <div className="flex flex-1 min-h-0 overflow-hidden relative">
        <Sidebar />
        
        <main className="flex-1 min-w-0 relative overflow-hidden flex flex-col bg-[#0d0f12]">
          {renderActiveView()}
        </main>

        <RightPlayerPanel />

        {/* Slide-over Queue Drawer */}
        <AnimatePresence>
          {showQueue && <QueueDrawer />}
        </AnimatePresence>
      </div>

      {/* Full Screen Player Modal */}
      <AnimatePresence>
        {showFullScreen && <FullScreenPlayer />}
      </AnimatePresence>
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

