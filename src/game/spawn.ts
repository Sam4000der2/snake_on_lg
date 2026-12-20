import type { Cell, GameState, RandomSource } from './types.ts';
import { inside, key, nextCell, DIRECTIONS } from './geometry.ts';
export function sample(random: RandomSource, count: number): number {
  const value = random();
  if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError('RandomSource must return a value in [0, 1).');
  return Math.floor(value * count);
}
export function reachableCells(state: GameState, includeExit = false): Cell[] {
  const blocked = new Set([...state.rules.obstacles, ...state.rules.breakables.map(c => c.position), ...(!includeExit && state.rules.exit ? [state.rules.exit] : [])].map(key));
  const start = state.snake[0]!, queue = [start], seen = new Set([key(start)]);
  for (let i = 0; i < queue.length; i++) for (const d of DIRECTIONS) {
    let next = nextCell(queue[i]!, d);
    if (state.rules.wrap) next = { x: (next.x + state.config.columns) % state.config.columns, y: (next.y + state.config.rows) % state.config.rows };
    const id = key(next);
    if (!inside(state, next) || seen.has(id) || blocked.has(id)) continue;
    queue.push(next); seen.add(id);
  }
  return queue.filter(c => !blocked.has(key(c)));
}
export function freeCell(state: GameState, random: RandomSource): Cell | null {
  const occupied = new Set([...state.snake, ...(state.food ? [state.food] : []), ...state.extraFood, ...state.items.map(i => i.position)].map(key));
  const free = reachableCells(state).filter(c => !occupied.has(key(c))).sort((a, b) => a.y - b.y || a.x - b.x);
  if (state.rules.reference && free.length) {
    const head = state.snake[0]!;
    const open = new Set(free.map(key));
    const distant = free.filter(c => {
      if (Math.abs(head.x - c.x) < 3 || Math.abs(head.y - c.y) < 3) return false;
      for (let x = c.x - 1; x <= c.x + 1; x++) for (let y = c.y - 1; y <= c.y + 1; y++) {
        if (!open.has(key({ x, y }))) return false;
      }
      return true;
    });
    if (distant.length) return distant[sample(random, distant.length)]!;
    // Keep dense arenas playable, even when no empty 3×3 square remains.
  }
  return free.length ? free[sample(random, free.length)]! : null;
}
export function refillFood(state: GameState, random: RandomSource, allowMushroom = true): GameState {
  if (state.status !== 'running' || (state.food ? 1 : 0) + state.extraFood.length >= state.rules.maxFood) return state;
  const position = freeCell(state, random);
  if (!position) return state;
  const mushroom = allowMushroom && state.rules.mode !== 'classic' && state.mushrooms.length < 2 && sample(random, 12) === 7;
  const kind = state.rules.reference ? (state.lastFruit + 1 + sample(random, state.lastFruit < 0 ? 3 : 2)) % 3 : state.fruitKinds.length % 3;
  return { ...state, lastFruit: kind, fruitKinds: [...state.fruitKinds, kind], food: state.food ?? position, extraFood: state.food ? [...state.extraFood, position] : state.extraFood,
    mushrooms: mushroom ? [...state.mushrooms, position] : state.mushrooms };
}
