// src/hooks/useKeyboardShortcuts.tsx
import { useEffect } from 'react';
import { useAudio } from '../contexts/AudioContext';

/**
 * Simple keyboard shortcuts used across the app.
 * - Space: toggle play/pause
 * - ArrowLeft / ArrowRight: seek backward/forward 5 seconds
 */
export const useKeyboardShortcuts = () => {
  const { togglePlay, seek, state } = useAudio();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return; // ignore when typing
      }
      switch (e.key) {
        case ' ': // spacebar
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          seek(Math.max(state.currentTime - 5, 0));
          break;
        case 'ArrowRight':
          e.preventDefault();
          seek(state.currentTime + 5);
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [togglePlay, seek, state.currentTime]);
};
