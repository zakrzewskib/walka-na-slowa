import { httpsCallable } from 'firebase/functions';
import type { GameMode, GameResult, GameStatus, Guess, GuessSubmit } from '../../types';
import { functions } from '../firebase';

export async function callCreateGame(gameMode: GameMode, userId: string) {
  const fn = httpsCallable<{ gameMode: GameMode; userId: string }, { gameId: string }>(
    functions,
    'createGame',
  );
  return (await fn({ gameMode, userId })).data;
}

export async function callSubmitGuess(gameId: string, guess: GuessSubmit) {
  const fn = httpsCallable<
    { gameId: string; guess: GuessSubmit },
    {
      guess: Guess;
      gameResult: GameResult;
      gameStatus: GameStatus;
      correctWord: string | null;
    }
  >(functions, 'submitGuess');
  return (await fn({ gameId, guess })).data;
}

export async function callFinishGame(gameId: string) {
  const fn = httpsCallable<
    { gameId: string },
    {
      correctWord: string;
      gameResult: GameResult;
    }
  >(functions, 'finishGame');
  return (await fn({ gameId })).data;
}
