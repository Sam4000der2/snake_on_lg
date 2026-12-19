export type Direction = 'up' | 'down' | 'left' | 'right';
export interface Cell { readonly x: number; readonly y: number }
export interface GameConfig {
  readonly columns: number;
  readonly rows: number;
  readonly initialLength: number;
}
export type RandomSource = () => number;
export interface GameState {
  readonly config: GameConfig;
  readonly snake: readonly Cell[];
  readonly direction: Direction;
  readonly food: Cell | null;
  readonly score: number;
  readonly status: 'running' | 'lost' | 'won';
  readonly collision: 'wall' | 'self' | null;
}
export type GameEvent =
  | { readonly type: 'foodEaten'; readonly score: number }
  | { readonly type: 'gameOver'; readonly reason: 'wall' | 'self' }
  | { readonly type: 'boardCompleted' };
export interface StepResult {
  readonly state: GameState;
  readonly events: readonly GameEvent[];
}
export const DEFAULT_GAME_CONFIG: GameConfig = Object.freeze({ columns: 30, rows: 18, initialLength: 4 });
const opposites: Record<Direction, Direction> = { up: 'down', down: 'up', left: 'right', right: 'left' };
export function isOpposite(first: Direction, second: Direction): boolean {
  return opposites[first] === second;
}
function same(first: Cell, second: Cell): boolean {
  return first.x === second.x && first.y === second.y;
}
function chooseFood(config: GameConfig, snake: readonly Cell[], random: RandomSource): Cell | null {
  const occupied = new Set(snake.map(cell => cell.y * config.columns + cell.x));
  const free: Cell[] = [];
  for (let y = 0; y < config.rows; y++) {
    for (let x = 0; x < config.columns; x++) {
      if (!occupied.has(y * config.columns + x)) free.push({ x, y });
    }
  }
  if (free.length === 0) return null;
  const sample = random();
  if (!Number.isFinite(sample) || sample < 0 || sample >= 1) throw new RangeError('RandomSource must return a value in [0, 1).');
  return free[Math.floor(sample * free.length)] ?? null;
}
export function createGame(config: GameConfig, random: RandomSource): GameState {
  const { columns, rows, initialLength } = config;
  if (!Number.isSafeInteger(columns) || !Number.isSafeInteger(rows) ||
      columns < 4 || rows < 2 || columns * rows > 16384 ||
      !Number.isSafeInteger(initialLength) || initialLength < 2 || initialLength > columns - 2) {
    throw new RangeError('Invalid board dimensions or initial snake length.');
  }
  const board = { columns, rows, initialLength };
  const x = Math.max(initialLength - 1, Math.floor(columns / 3));
  const y = Math.floor(rows / 2);
  const snake = Array.from({ length: initialLength }, (_, index) => ({ x: x - index, y }));
  return {
    config: board, snake, direction: 'right', food: chooseFood(board, snake, random),
    score: 0, status: 'running', collision: null,
  };
}
export function step(state: GameState, turn: Direction | null, random: RandomSource): StepResult {
  if (state.status !== 'running') return { state, events: [] };
  const direction = turn === null || isOpposite(state.direction, turn) ? state.direction : turn;
  const head = state.snake[0];
  if (!head) throw new Error('A game needs a snake head.');
  const next = {
    x: head.x + (direction === 'right' ? 1 : direction === 'left' ? -1 : 0),
    y: head.y + (direction === 'down' ? 1 : direction === 'up' ? -1 : 0),
  };
  const grows = state.food !== null && same(next, state.food);
  const occupied = grows ? state.snake : state.snake.slice(0, -1);
  const collision = next.x < 0 || next.y < 0 || next.x >= state.config.columns || next.y >= state.config.rows
    ? 'wall' : occupied.some(cell => same(cell, next)) ? 'self' : null;
  if (collision) {
    return {
      state: { ...state, direction, status: 'lost', collision },
      events: [{ type: 'gameOver', reason: collision }],
    };
  }
  const snake = [next, ...(grows ? state.snake : state.snake.slice(0, -1))];
  if (!grows) return { state: { ...state, snake, direction }, events: [] };
  const score = state.score + 10;
  const food = chooseFood(state.config, snake, random);
  return {
    state: { ...state, snake, direction, score, food, status: food === null ? 'won' : 'running' },
    events: food === null ? [{ type: 'foodEaten', score }, { type: 'boardCompleted' }] : [{ type: 'foodEaten', score }],
  };
}
