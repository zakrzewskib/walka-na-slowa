import {
  collection,
  CollectionReference,
  doc,
  FieldValue,
  getDoc,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { CURRENT_USER_ID } from '../constants';
import { logger } from '../logger/logger';
import type { Game, GameMode, GameResult, GameStatus, Guess, GuessSubmit } from '../types';
import { db } from './firebase';
import { callCreateGame, callSubmitGuess } from './functions/client';

type FirebaseWriteReadTimeStamp = FieldValue | Timestamp;

export interface GameDTO extends Game {
  createdAt: FirebaseWriteReadTimeStamp;
  finishedAt?: FirebaseWriteReadTimeStamp;
}

const gamesCollection = collection(db, 'games') as CollectionReference<GameDTO>;

export async function firebaseCreateGame(mode: GameMode): Promise<GameDTO> {
  try {
    const { gameId } = await callCreateGame(mode, CURRENT_USER_ID);
    const snap = await getDoc(doc(gamesCollection, gameId));

    logger.debug('Game created', { gameId });
    return snap.data()!;
  } catch (error) {
    logger.error('Error creating game', error);
    throw error;
  }
}

export async function firebaseSubmitGuess(
  gameId: string,
  guess: GuessSubmit,
): Promise<{
  guess: Guess;
  gameResult: GameResult;
  gameStatus: GameStatus;
  correctWord: string | null;
}> {
  try {
    const {
      guess: evaluated,
      gameResult,
      gameStatus,
      correctWord,
    } = await callSubmitGuess(gameId, guess);

    return { guess: evaluated, gameResult, gameStatus, correctWord };
  } catch (error) {
    logger.error('Error adding guess', error);
    throw error;
  }
}

export async function firebaseGetGame(gameId: string): Promise<GameDTO> {
  const gameRef = doc(gamesCollection, gameId);

  // todo: split guesses: current player and enemy
  // todo: hide correct word
  try {
    const snap = await getDoc(gameRef);

    if (!snap.exists()) {
      logger.warn('gameRef does not exist', { gameId });
      throw new Error('Could not get game.');
    }

    const game: GameDTO = { ...snap.data(), id: snap.id };
    logger.debug('Game loaded', { gameId, game });
    return game;
  } catch (error) {
    logger.error('Error getting game', { gameId, error });
    throw error;
  }
}

export async function firebaseFinishGame(gameId: string, gameResult: GameResult) {
  const gameRef = doc(gamesCollection, gameId);

  try {
    await updateDoc(gameRef, {
      gameStatus: 'finished',
      gameResult: gameResult,
      finishedAt: serverTimestamp(),
    });
  } catch (error) {
    logger.error('Error updating game', { gameId, error });
    throw error;
  }
}
