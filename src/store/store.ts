import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { logger } from '../logger/logger';
import { createGameSlice } from './gameSlice';
import { createGuessSlice } from './guessSlice';
import type { AppState } from './types';

export const useAppStore = create<AppState>()(
  persist(
    (...args) => ({
      ...createGameSlice(...args),
      ...createGuessSlice(...args),
    }),
    {
      name: 'walka-na-slowa-storage',

      partialize: (state) => ({
        gameId: state.gameId,
        gameMode: state.gameMode,
        gameStatus: state.gameStatus,
        gameResult: state.gameResult,
        correctWord: state.correctWord,
      }),

      // load game after rehydrate
      onRehydrateStorage: () => (state, error) => {
        if (error || !state?.gameId) return;

        // loadGame sets state to the new game
        state.loadGame(state.gameId).catch((error) => {
          logger.error('Store: Could not load game on rehydrate', error);

          useAppStore.setState({
            gameError: 'Nie udało się wczytać gry. Proszę stworzyć nową grę lub odświeżyć stronę.',
            correctWord: '',
          });
        });
      },
    },
  ),
);

// For testing
if (import.meta.env.DEV && typeof window !== 'undefined' && window.Cypress) {
  window.useAppStore = useAppStore;
}
