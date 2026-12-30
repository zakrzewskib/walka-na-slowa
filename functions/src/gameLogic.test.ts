// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { getSoloGameResult, getWordResult, MAX_GUESSES } from './gameLogic';

// G = correct place, Y = wrong place, X = not in word
const pattern = (guess: string, word: string) =>
  getWordResult(guess, word)
    .letters.map((l) => (l.correctPlace ? 'G' : l.exists ? 'Y' : 'X'))
    .join('');

describe('getWordResult', () => {
  it.each([
    ['all correct', 'CRANE', 'CRANE', 'GGGGG'],
    ['no matches', 'BLIMP', 'CRANE', 'XXXXX'],
    ['misplaced letters', 'NACRE', 'CRANE', 'YYYYG'],
    ['green takes priority over earlier duplicates', 'EERIE', 'CRANE', 'XXYXG'],
    ['only the first duplicate is yellow', 'SPEED', 'ABIDE', 'XXYXY'],
    ['duplicates in both words', 'PAPER', 'APPLE', 'YYGYX'],
  ])('%s: %s vs %s', (_name, guess, word, expected) => {
    expect(pattern(guess, word)).toBe(expected);
  });

  it('ignores case and returns uppercase letters', () => {
    const { letters } = getWordResult('cRaNe', 'crane');

    expect(letters.map((l) => l.value).join('')).toBe('CRANE');
    expect(letters.every((l) => l.exists && l.correctPlace)).toBe(true);
  });

  it('throws on an empty guess', () => {
    expect(() => getWordResult('', 'CRANE')).toThrow('Guess cannot be empty');
  });

  it.each(['CAT', 'CRANES'])('throws on wrong length: %s', (guess) => {
    expect(() => getWordResult(guess, 'CRANE')).toThrow('must match correct word length');
  });
});

describe('getSoloGameResult', () => {
  it('returns won for a correct guess', () => {
    expect(getSoloGameResult('CRANE', 1, 'CRANE')).toEqual({ mode: 'solo', outcome: 'won' });
  });

  it('returns won for a correct last guess', () => {
    expect(getSoloGameResult('CRANE', MAX_GUESSES, 'CRANE')).toEqual({
      mode: 'solo',
      outcome: 'won',
    });
  });

  it.each([MAX_GUESSES, MAX_GUESSES + 1])('returns lost after %i guesses', (count) => {
    expect(getSoloGameResult('BLIMP', count, 'CRANE')).toEqual({ mode: 'solo', outcome: 'lost' });
  });

  it('returns null while the game is in progress', () => {
    expect(getSoloGameResult('BLIMP', MAX_GUESSES - 1, 'CRANE')).toBeNull();
  });

  it('ignores case when checking for a win', () => {
    expect(getSoloGameResult('crane', 1, 'CRANE')).toEqual({ mode: 'solo', outcome: 'won' });
  });
});
