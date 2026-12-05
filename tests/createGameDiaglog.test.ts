import { describe, expect, it } from 'vitest';
import { gameResultToText } from '../src/components/dialogs/CreateGameDialog.utils';
import { CURRENT_USER_ID, ENEMY_USER_ID } from '../src/constants';
import type { GameResult } from '../src/types';

describe('gameResultToText', () => {
  describe('without a result', () => {
    it('returns "Rozpocznij grę" for null', () => {
      expect(gameResultToText(null, CURRENT_USER_ID, ENEMY_USER_ID)).toBe('Rozpocznij grę');
    });
  });

  describe('solo mode', () => {
    it('returns "Przegrana! 😭" when the outcome is lost', () => {
      const result = { mode: 'solo', outcome: 'lost' } as GameResult;

      expect(gameResultToText(result, CURRENT_USER_ID, ENEMY_USER_ID)).toBe('Przegrana! 😭');
    });

    it('returns "Wygrana! 🏆" when the outcome is won', () => {
      const result = { mode: 'solo', outcome: 'won' } as GameResult;

      expect(gameResultToText(result, CURRENT_USER_ID, ENEMY_USER_ID)).toBe('Wygrana! 🏆');
    });
  });

  describe('versus mode', () => {
    it('returns "Wygrana! 🏆" when the current user is the winner', () => {
      const result = { mode: 'versus', winnerId: CURRENT_USER_ID } as GameResult;

      expect(gameResultToText(result, CURRENT_USER_ID, ENEMY_USER_ID)).toBe('Wygrana! 🏆');
    });

    it('returns "Przegrana! 😭" when the enemy is the winner', () => {
      const result = { mode: 'versus', winnerId: ENEMY_USER_ID } as GameResult;

      expect(gameResultToText(result, CURRENT_USER_ID, ENEMY_USER_ID)).toBe('Przegrana! 😭');
    });

    it('returns "Remis! 🤝" when there is no winner', () => {
      const result = { mode: 'versus', winnerId: null } as GameResult;

      expect(gameResultToText(result, CURRENT_USER_ID, ENEMY_USER_ID)).toBe('Remis! 🤝');
    });

    it('returns "Remis! 🤝" when the winner is neither the current user nor the enemy', () => {
      const result = { mode: 'versus', winnerId: 'someone-else' } as GameResult;

      expect(gameResultToText(result, CURRENT_USER_ID, ENEMY_USER_ID)).toBe('Remis! 🤝');
    });
  });
});
