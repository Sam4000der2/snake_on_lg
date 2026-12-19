import { destination, legalDirections } from '../game/index.ts';
import type { Cell, Direction, GameState } from '../game/index.ts';

// Re-evaluate each raster step. This is local steering, not a path-finding autopilot.
export function followTarget(state: GameState, target: Cell): Direction | null {
  const head = state.snake[0];
  if (!head || !Number.isFinite(target.x) || !Number.isFinite(target.y)) return null;
  const candidates = legalDirections(state);
  let best: Direction | null = null;
  let distance = Infinity;
  for (const direction of [state.direction, ...candidates.filter(value => value !== state.direction)]) {
    if (!candidates.includes(direction)) continue;
    const next = destination(state, direction);
    const value = Math.abs(next.x - target.x) + Math.abs(next.y - target.y);
    if (value < distance) { distance = value; best = direction; }
  }
  return best;
}
