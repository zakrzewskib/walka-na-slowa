import type { GameResult } from '../../types';

const TEXT = {
  start: 'Rozpocznij grę',
  win: 'Wygrana! 🏆',
  loss: 'Przegrana! 😭', // todo: Add "Przegrałeś/Przegrałaś/Przegrałoś" when user logs in
  draw: 'Remis! 🤝',
} as const;

export function gameResultToText(
  gameResult: GameResult,
  currentUserId: string,
  enemyUserId: string,
) {
  if (!gameResult) {
    return TEXT.start;
  }

  if (gameResult.mode === 'solo') {
    return gameResult.outcome === 'lost' ? TEXT.loss : TEXT.win;
  }

  if (gameResult.winnerId === currentUserId) return TEXT.win;
  if (gameResult.winnerId === enemyUserId) return TEXT.loss;

  return TEXT.draw;
}
