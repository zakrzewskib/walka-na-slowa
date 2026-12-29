import { beforeEach, describe, expect, it, vi } from 'vitest';
// Adjust these paths to your project
import { toaster } from '../src/components/ui/toaster';
import {
  firebaseCreateGame,
  firebaseFinishGame,
  firebaseGetGame,
  firebaseSubmitGuess,
} from '../src/firebase/games';
import { useAppStore } from '../src/store/store';
import type { AppState } from '../src/store/types';
import type { Game, Guess, GuessSubmit, PolishLetter } from '../src/types';

vi.mock('../src/firebase/games', () => ({
  firebaseCreateGame: vi.fn(),
  firebaseFinishGame: vi.fn(),
  firebaseGetGame: vi.fn(),
  firebaseSubmitGuess: vi.fn(),
}));
vi.mock('../src/components/ui/toaster', () => ({ toaster: { create: vi.fn() } }));
vi.mock('../src/logger/logger', () => ({ logger: { error: vi.fn() } }));

const KEY = 'walka-na-slowa-storage';
const store = () => useAppStore.getState();

const guessSubmit: GuessSubmit = { id: 'guess-1', userId: 'user-1', value: 'CRANE' };

const guess: Guess = {
  ...guessSubmit,
  evaluatedGuess: {
    letters: [...'CRANE'].map((value) => ({ value, exists: true, correctPlace: true })),
  },
};

const game: Game = {
  id: 'abc',
  gameMode: 'solo',
  playerIds: ['user-1'],
  guesses: [guess],
  correctWord: null,
  gameStatus: 'in_progress',
  gameResult: null,
};

const submitResponse = { guess, gameResult: null, gameStatus: 'in_progress' };

beforeEach(() => {
  vi.resetAllMocks();
  useAppStore.setState(useAppStore.getInitialState(), true);
  localStorage.clear();
});

describe('typing', () => {
  it('appends letters, including Polish ones', () => {
    store().typeLetter('Ż');
    store().typeLetter('A');

    expect(store().currentGuess).toBe('ŻA');
  });

  it('stops at five letters', () => {
    const letters: PolishLetter[] = ['A', 'B', 'C', 'D', 'E', 'F'];
    letters.forEach((letter) => store().typeLetter(letter));

    expect(store().currentGuess).toBe('ABCDE');
  });

  it('deletes the last letter and handles an empty guess', () => {
    store().typeLetter('A');
    store().deleteLetter();
    store().deleteLetter();

    expect(store().currentGuess).toBe('');
  });
});

describe('createGame', () => {
  it('starts a fresh game', async () => {
    useAppStore.setState({ guesses: [guess], currentGuess: 'AB', gameError: 'old' });
    vi.mocked(firebaseCreateGame).mockResolvedValue({ ...game, id: 'new' } as never);

    await store().createGame('versus');

    expect(firebaseCreateGame).toHaveBeenCalledWith('versus');
    expect(store()).toMatchObject({
      gameId: 'new',
      gameMode: 'versus',
      gameStatus: 'in_progress',
      gameResult: null,
      gameError: null,
      guesses: [],
      currentGuess: '',
      correctWord: '',
    });
  });

  it('clears the old game and rethrows on failure', async () => {
    useAppStore.setState({ gameId: 'old', correctWord: 'CRANE' });
    vi.mocked(firebaseCreateGame).mockRejectedValue(new Error('network'));

    await expect(store().createGame('solo')).rejects.toThrow('network');

    expect(store()).toMatchObject({ gameId: '', correctWord: '' });
  });
});

describe('loadGame', () => {
  it('loads the game into the store', async () => {
    vi.mocked(firebaseGetGame).mockResolvedValue(game as never);

    await store().loadGame('abc');

    expect(store()).toMatchObject({ gameId: 'abc', guesses: [guess], correctWord: '' });
  });

  it('ignores a response for a game that is no longer current', async () => {
    useAppStore.setState({ gameId: 'other' });
    vi.mocked(firebaseGetGame).mockResolvedValue(game as never);

    await store().loadGame('abc');

    expect(store()).toMatchObject({ gameId: 'other', guesses: [] });
  });
});

describe('finishGame', () => {
  it('marks the game as lost and reveals the word', async () => {
    useAppStore.setState({ gameId: 'abc', currentGuess: 'AB' });
    vi.mocked(firebaseFinishGame).mockResolvedValue({
      correctWord: 'CRANE',
      gameResult: { mode: 'solo', outcome: 'lost' },
    } as never);

    await store().finishGame();

    expect(firebaseFinishGame).toHaveBeenCalledWith('abc');
    expect(store()).toMatchObject({
      gameStatus: 'finished',
      gameResult: { mode: 'solo', outcome: 'lost' },
      correctWord: 'CRANE',
      currentGuess: '',
    });
  });

  it.each<[string, Partial<AppState>]>([
    ['there is no game', { gameId: '' }],
    ['the game is already finished', { gameId: 'abc', gameStatus: 'finished' }],
  ])('does nothing when %s', async (_name, state) => {
    useAppStore.setState(state);

    await store().finishGame();

    expect(firebaseFinishGame).not.toHaveBeenCalled();
  });

  it('resets a game that does not exist', async () => {
    useAppStore.setState({ gameId: 'abc' });
    vi.mocked(firebaseFinishGame).mockRejectedValue({ code: 'functions/not-found' });

    await expect(store().finishGame()).rejects.toMatchObject({ code: 'functions/not-found' });

    expect(store().gameId).toBe('');
    expect(store().gameError).toContain('nie odnaleziono');
  });

  it('keeps the game on other errors', async () => {
    useAppStore.setState({ gameId: 'abc' });
    vi.mocked(firebaseFinishGame).mockRejectedValue({ code: 'functions/internal' });

    await expect(store().finishGame()).rejects.toMatchObject({ code: 'functions/internal' });

    expect(store()).toMatchObject({ gameId: 'abc', gameError: null });
  });
});

describe('submitGuess', () => {
  beforeEach(() => {
    useAppStore.setState({ gameId: 'abc', currentGuess: 'CRANE' });
  });

  it('adds the evaluated guess', async () => {
    vi.mocked(firebaseSubmitGuess).mockResolvedValue(submitResponse as never);

    await store().submitGuess(guessSubmit);

    expect(firebaseSubmitGuess).toHaveBeenCalledWith('abc', guessSubmit);
    expect(store()).toMatchObject({
      guesses: [guess],
      currentGuess: '',
      correctWord: '',
      isSubmittingGuess: false,
    });
  });

  it('ignores a second submit while the first is pending', async () => {
    vi.mocked(firebaseSubmitGuess).mockResolvedValue(submitResponse as never);

    await Promise.all([store().submitGuess(guessSubmit), store().submitGuess(guessSubmit)]);

    expect(firebaseSubmitGuess).toHaveBeenCalledTimes(1);
  });

  it('keeps the typed word and unlocks after an error', async () => {
    vi.mocked(firebaseSubmitGuess).mockRejectedValue(new Error('network'));

    await expect(store().submitGuess(guessSubmit)).rejects.toThrow('network');

    expect(store()).toMatchObject({ currentGuess: 'CRANE', isSubmittingGuess: false });
  });

  it.each<[string, Partial<AppState>]>([
    ['game is finished', { gameResult: { mode: 'solo', outcome: 'won' } }],
    ['gameId does not exist', { gameId: '' }],
  ])('throws when %s', async (message, state) => {
    useAppStore.setState(state);

    await expect(store().submitGuess(guessSubmit)).rejects.toThrow(message);

    expect(firebaseSubmitGuess).not.toHaveBeenCalled();
  });
});

describe('persistence', () => {
  const rehydrateWith = async (state: object) => {
    localStorage.setItem(KEY, JSON.stringify({ state, version: 0 }));
    await useAppStore.persist.rehydrate();
  };

  it('saves only the partialized fields', () => {
    useAppStore.setState({ gameId: 'abc', currentGuess: 'AB' });

    const saved = JSON.parse(localStorage.getItem(KEY)!).state;
    expect(Object.keys(saved).sort()).toEqual([
      'correctWord',
      'gameId',
      'gameMode',
      'gameResult',
      'gameStatus',
    ]);
  });

  it('loads the saved game on rehydrate', async () => {
    vi.mocked(firebaseGetGame).mockResolvedValue(game as never);

    await rehydrateWith({ gameId: 'abc' });

    await vi.waitFor(() => expect(store().guesses).toEqual([guess]));
    expect(firebaseGetGame).toHaveBeenCalledWith('abc');
  });

  it('does not load anything without a gameId', async () => {
    await rehydrateWith({ gameId: '' });

    expect(firebaseGetGame).not.toHaveBeenCalled();
  });

  it('sets an error and shows a toast when loading fails', async () => {
    vi.mocked(firebaseGetGame).mockRejectedValue(new Error('network'));

    await rehydrateWith({ gameId: 'abc', correctWord: 'CRANE' });

    await vi.waitFor(() => expect(toaster.create).toHaveBeenCalled());
    expect(store().correctWord).toBe('');
    expect(store().gameError).toContain('Nie udało się wczytać gry');
  });
});
