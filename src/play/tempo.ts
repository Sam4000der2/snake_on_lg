import type { GameState } from '../game/index.ts';
import { MOVE_INTERVALS } from '../settings/index.ts';
import type { Difficulty } from '../settings/index.ts';

export const baseMs = (difficulty: Difficulty, reference: boolean) =>
  reference ? ({ easy: 625, normal: 500, fast: 350 })[difficulty] : MOVE_INTERVALS[difficulty];

export function intervalFor(game: GameState, difficulty: Difficulty, boosts: number, boosting: boolean, classic: boolean) {
  const scale = game.effect === 'slow' ? 2 : game.effect === 'fast' || boosting ? 0.5 : 1;
  if (!classic) return baseMs(difficulty, false) * scale / Math.min(4, Math.pow(1.15, boosts));
  let normal = 131072, fast = 262144;
  for (let i = 0; i < boosts; i++) {
    const next = Math.floor(normal / 20) * 23;
    fast = Math.floor(fast / 20) * 23;
    if ((game.rules.mode === 'classic' ? next : fast) >= 525000) break;
    normal = next;
  }
  return baseMs(difficulty, true) * scale * 131072 / normal;
}
export function gateBonus(game: GameState, remainingMs: number) {
  return Math.max(0, game.snake.length - game.rules.targetLength) * 2 + Math.floor(remainingMs / 60000);
}
