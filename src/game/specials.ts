import type { Cell, GameEvent, GameState, ItemKind, RandomSource } from './types.ts';
import { DIRECTIONS, inside, key, nextCell, same } from './geometry.ts';
import { freeCell, sample } from './spawn.ts';
export const ITEM_NAMES: Readonly<Record<ItemKind, string>> = { slow: 'Schnecke', fast: 'Blitz', serum: 'Serum', twister: 'Wirbel', arrow: 'Pfeil', diet: 'Diätgetränk' };
export function shrink(state: GameState, parameter: number): GameState {
  const length = Math.max(Math.min(3, state.config.initialLength), state.snake.length - parameter - 1);
  return { ...state, snake: state.snake.slice(0, length), score: Math.max(0, state.score - 3 * parameter), previousTail: null };
}
export function spawnSpecial(state: GameState, random: RandomSource, at?: Cell): GameState {
  if (!state.rules.items || state.status !== 'running' || state.items.length >= 3) return state;
  const choices: ItemKind[] = ['slow', 'fast', 'diet', 'twister'];
  if (!state.arrow && !state.snake.some(c => c.raised) && !state.items.some(i => i.kind === 'arrow')) choices.push('arrow');
  if (state.rules.mode === 'custom' && !state.serum && !state.items.some(i => i.kind === 'serum')) choices.push('serum');
  const position = at ?? freeCell(state, random);
  if (!position) return state;
  return { ...state, items: [...state.items, { position, kind: choices[sample(random, choices.length)]! }] };
}
export function collectSpecial(state: GameState, kind: ItemKind): GameState {
  switch (kind) {
    case 'slow': case 'fast': return { ...state, effect: kind, effectMs: 5000, score: state.score + 10 };
    case 'serum': return { ...state, serum: true, score: state.score + 20 };
    case 'arrow': return state.arrow || state.snake.some(c => c.raised) ? state : { ...state, arrow: true, score: state.score + 20 };
    case 'diet': return shrink(state, 3);
    case 'twister': {
      const compact = state.snake.filter((c, i) => !i || !same(c, state.snake[i - 1]!));
      const snake = [...compact].reverse();
      const pending = state.snake.length - snake.length;
      for (let i = 0; i < pending; i++) snake.push({ ...snake.at(-1)! });
      const head = snake[0]!, neck = snake[1]!;
      const direction = DIRECTIONS.find(d => {
        let c = nextCell(neck, d);
        if (state.rules.wrap) c = { x: (c.x + state.config.columns) % state.config.columns, y: (c.y + state.config.rows) % state.config.rows };
        return same(c, head);
      }) ?? state.direction;
      return { ...state, snake, direction, stunMs: 1000, previousTail: null, score: state.score + 10 };
    }
  }
}
export function crush(state: GameState, random: RandomSource): { state: GameState; events: GameEvent[] } {
  if (state.snake.length < 8) return { state, events: [] };
  const occupied = new Set(state.snake.filter(c => !c.raised).map(key)), events: GameEvent[] = [];
  let result = state;
  for (const block of state.rules.breakables) {
    const neighbors: Cell[] = [];
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (x || y) neighbors.push({ x: block.position.x + x, y: block.position.y + y });
    if (!neighbors.every(c => inside(state, c) && occupied.has(key(c)))) continue;
    result = { ...result, rules: { ...result.rules, breakables: result.rules.breakables.filter(c => c !== block) } };
    if (block.kind === 'crate' && result.rules.items && result.items.length < 3 && sample(random, 3) === 1) result = spawnSpecial(result, random, block.position);
    else result = { ...result, score: result.score + 50 + sample(random, 6) * 30 };
    events.push({ type: 'destroyed', position: block.position });
  }
  return { state: result, events };
}
