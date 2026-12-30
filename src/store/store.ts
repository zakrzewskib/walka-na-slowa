import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { toaster } from '../components/ui/toaster';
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

          // todo: Add state for popup visibility to not display 2 messages
          useAppStore.setState({
            gameError: 'Nie udało się wczytać gry. Proszę stworzyć nową grę lub odświeżyć stronę.', // only visible in the popup
            correctWord: '',
          });

          toaster.create({
            title: 'Nie udało się wczytać gry.',
            description: 'Proszę zakończyć grę i stworzyć nową lub odświeżyć stronę.',
            type: 'error',
            closable: true,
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
