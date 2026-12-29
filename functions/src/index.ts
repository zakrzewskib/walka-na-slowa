/**
 * Import function triggers from their respective submodules:
 *
 * import {onCall} from "firebase-functions/v2/https";
 * import {onDocumentWritten} from "firebase-functions/v2/firestore";
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

import { getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { setGlobalOptions } from 'firebase-functions';
import { HttpsError, onCall } from 'firebase-functions/https';
import { getSoloGameResult, getWordResult, WORD_LENGTH } from './gameLogic';

// import {onRequest} from "firebase-functions/https";
// import * as logger from "firebase-functions/logger";

// Start writing functions
// https://firebase.google.com/docs/functions/typescript

// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
setGlobalOptions({ maxInstances: 3, region: 'europe-central2' });

// initialization
if (!getApps().length) initializeApp();

// FUNCTIONS

// ---------- word list ----------
// todo: Add caching
type Words = { list: string[]; set: Set<string>; loadedAt: number };

// todo: Merge getAnswers and getAllWords into getWords(docId)
async function getAnswers(): Promise<Words> {
  const snap = await getFirestore().doc('config/answers').get();
  if (!snap.exists) throw new HttpsError('not-found', 'Could not get answers list');

  const raw = snap.data()?.list as string[] | undefined;
  if (!raw?.length) throw new HttpsError('failed-precondition', 'Answers list is empty');

  const list = raw.map((w) => w.toUpperCase());
  return { list, set: new Set(list), loadedAt: Date.now() };
}

async function getAllWords(): Promise<Words> {
  const snap = await getFirestore().doc('config/allWords').get();
  if (!snap.exists) throw new HttpsError('not-found', 'Could not get words list');

  const raw = snap.data()?.list as string[] | undefined;
  if (!raw?.length) throw new HttpsError('failed-precondition', 'All words list is empty');

  const list = raw.map((w) => w.toUpperCase());
  return { list, set: new Set(list), loadedAt: Date.now() };
}

// ---------- createGame ----------
export const createGame = onCall(async (request) => {
  const { gameMode, userId } = (request.data ?? {}) as { gameMode?: string; userId?: string };

  if (gameMode !== 'solo') {
    throw new HttpsError('unimplemented', 'Only solo mode is supported for now');
  }
  if (!userId || typeof userId !== 'string') {
    // todo: Add auth: request.auth.uid
    throw new HttpsError('invalid-argument', 'userId is required');
  }

  const { list } = await getAnswers();
  const correctWord = list[Math.floor(Math.random() * list.length)];

  const db = getFirestore();
  const gameRef = db.collection('games').doc();
  const batch = db.batch(); // batch - for multiple operations: write to secrets and write to game
  const gameSecretsRef = db.collection('gameSecrets').doc(gameRef.id);

  // todo: Add types
  // games
  batch.set(gameRef, {
    id: gameRef.id,
    gameMode,
    playerIds: [userId],
    guesses: [],
    gameStatus: 'in_progress',
    gameResult: null,
    correctWord: null,
    createdAt: Timestamp.now(),
  });

  // gamesSecrets
  batch.set(gameSecretsRef, { correctWord });

  // combine
  await batch.commit();

  return { gameId: gameRef.id };
});

// ---------- submitGuess ----------
export const submitGuess = onCall(async (request) => {
  const { gameId, guess } = (request.data ?? {}) as {
    gameId?: string;
    guess?: { id?: string; value?: string; userId?: string };
  };

  if (!gameId || !guess?.id || !guess?.value || !guess?.userId) {
    throw new HttpsError('invalid-argument', 'gameId and guess {id, value, userId} are required');
  }

  if (typeof guess.value !== 'string') {
    throw new HttpsError('invalid-argument', 'guess is not a string');
  }

  const value = guess.value.trim().toUpperCase();

  if (value.length !== WORD_LENGTH) {
    throw new HttpsError('invalid-argument', 'guess does not have 5 letters');
  }

  const { set } = await getAllWords();

  if (!set.has(value)) {
    // todo: Add more info this error
    throw new HttpsError('invalid-argument', 'Word not in list');
  }

  const db = getFirestore();
  const gameRef = db.doc(`games/${gameId}`);
  const secretRef = db.doc(`gameSecrets/${gameId}`);

  return db.runTransaction(async (tx) => {
    const [gameSnap, secretSnap] = await tx.getAll(gameRef, secretRef);

    if (!gameSnap.exists || !secretSnap.exists) {
      throw new HttpsError('not-found', `Game ${gameId} does not exist`);
    }

    const game = gameSnap.data()!;
    const correctWord = (secretSnap.data()!.correctWord as string).toUpperCase();

    // Guess with given id already exists in the database - return the same guess
    const existing = game.guesses.find((g: { id: string }) => g.id === guess.id);
    if (existing) {
      const finished = game.gameStatus === 'finished';
      return {
        guess: {
          id: existing.id,
          userId: existing.userId,
          value: existing.value,
          evaluatedGuess: existing.evaluatedGuess,
        },
        gameResult: game.gameResult ?? null,
        gameStatus: finished ? 'finished' : 'in_progress',
        correctWord: finished ? correctWord : null,
      };
    }

    if (game.gameStatus === 'finished') {
      throw new HttpsError('failed-precondition', 'Game is already finished');
    }

    if (!game.playerIds.includes(guess.userId)) {
      throw new HttpsError('permission-denied', 'Not a player of this game'); // todo: auth
    }

    const evaluatedGuess = {
      id: guess.id!,
      userId: guess.userId!,
      value,
      evaluatedGuess: getWordResult(value, correctWord),
    };

    const gameResult = getSoloGameResult(value, game.guesses.length + 1, correctWord);
    const now = Timestamp.now(); // serverTimestamp() is not allowed inside arrays

    // gameResult = null if not finished
    tx.update(gameRef, {
      guesses: [...game.guesses, { ...evaluatedGuess, createdAt: now }],
      ...(gameResult && {
        gameResult,
        gameStatus: 'finished',
        correctWord: correctWord,
        finishedAt: now,
      }),
    });

    return {
      guess: evaluatedGuess,
      gameResult,
      gameStatus: gameResult ? 'finished' : 'in_progress',
      // reveal the word only once the game is over
      correctWord: gameResult ? correctWord : null,
    };
  });
});

// ---------- submitGuess ----------
export const finishGame = onCall(async (request) => {
  const { gameId } = (request.data ?? {}) as {
    gameId?: string;
  };

  if (!gameId) {
    throw new HttpsError('invalid-argument', 'gameId is required');
  }

  const db = getFirestore();
  const gameRef = db.doc(`games/${gameId}`);
  const secretRef = db.doc(`gameSecrets/${gameId}`);

  return db.runTransaction(async (tx) => {
    const [gameSnap, secretSnap] = await tx.getAll(gameRef, secretRef);

    if (!gameSnap.exists || !secretSnap.exists) {
      throw new HttpsError('not-found', `Game ${gameId} does not exist`);
    }

    const game = gameSnap.data()!;
    const correctWord = (secretSnap.data()!.correctWord as string).toUpperCase();

    if (game.gameStatus === 'finished') {
      throw new HttpsError('failed-precondition', 'Game is already finished');
    }

    // todo: auth
    const userId = 'user1';
    if (!game.playerIds.includes(userId)) {
      throw new HttpsError('permission-denied', 'Not a player of this game');
    }

    const now = Timestamp.now();

    // todo: Add mode check
    const gameResult = { mode: 'solo', outcome: 'lost' };
    tx.update(gameRef, {
      gameResult: gameResult,
      gameStatus: 'finished',
      correctWord: correctWord,
      finishedAt: now,
    });

    return {
      gameResult,
      correctWord,
    };
  });
});
