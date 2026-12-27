import type { FirebaseError } from 'firebase/app';
import type { StateCreator } from 'zustand';
import { firebaseCreateGame, firebaseFinishGame, firebaseGetGame } from '../firebase/games';
import type { GameMode } from '../types';
import type { AppState, GameSlice, StoreMutators } from './types';

export const NON_EXISTING_GAME_ERROR_CODE_WHEN_FINISHING_THE_GAME = 'functions/not-found';

export const createGameSlice: StateCreator<AppState, StoreMutators, [], GameSlice> = (
  set,
  get,
) => ({
  // todo: Think if it should be a game object
  gameId: '',
  correctWord: '',
  gameMode: 'solo',
  gameResult: null,
  gameStatus: null,
  gameError: null,

  createGame: async (gameMode: GameMode) => {
    set({
      gameId: '',
      gameError: null,
      gameStatus: null,
      gameResult: null,
      correctWord: '',
    });

    const game = await firebaseCreateGame(gameMode);

    set({
      gameId: game.id,
      guesses: [],
      currentGuess: '',
      gameMode: gameMode,
      gameResult: null,
      gameStatus: game.gameStatus,
    });
  },

  loadGame: async (gameId) => {
    const game = await firebaseGetGame(gameId);

    if (get().gameId && get().gameId !== gameId) return;

    // todo: Add loading state
    // todo: Add loading only user's guesses
    set({
      gameId: game.id,
      guesses: game.guesses,
      correctWord: game?.correctWord || '',
      gameMode: game.gameMode,
      gameResult: game.gameResult,
      gameStatus: game.gameStatus,
      gameError: null,
    });
  },

  finishGame: async () => {
    const gameId = get().gameId;

    if (!gameId || get().gameStatus === 'finished') return;

    try {
      const { correctWord } = await firebaseFinishGame(gameId);

      set({
        // todo: add versus mode surrendering the game
        gameResult: { mode: 'solo', outcome: 'lost' },
        gameStatus: 'finished',
        currentGuess: '',
        correctWord: correctWord,
      });
    } catch (error) {
      const err = error as unknown as FirebaseError;

      // Reset state when could not finish game that does not exist
      if (err.code === NON_EXISTING_GAME_ERROR_CODE_WHEN_FINISHING_THE_GAME) {
        set({
          gameId: '',
          gameStatus: null,
          gameResult: null,
          currentGuess: '',
          gameError: 'Nie udało się zakończyć: gry nie odnaleziono. Proszę stworzyć nową grę.',
        });
      }

      throw err;
    }
  },
});
