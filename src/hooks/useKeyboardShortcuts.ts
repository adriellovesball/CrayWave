import { useEffect } from 'react';
import { useAudio } from '../contexts/AudioContext';

export const useKeyboardShortcuts = () => {
  const { togglePlay, next, previous, seek, state } = useAudio();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowRight':
          e.preventDefault();
          seek(Math.min(state.currentTime + 5, 999999)); // Max handled by seek
          break;
        case 'ArrowLeft':
          e.preventDefault();
          seek(Math.max(state.currentTime - 5, 0));
          break;
        case 'KeyL':
          next();
          break;
        case 'KeyJ':
          previous();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay, next, previous, seek, state.currentTime]);
};
