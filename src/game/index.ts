import type { Cell, Collision, Direction, GameConfig, GameEvent, GameOptions, GameRules, GameState, RandomSource, StepResult } from './types.ts';
export type * from './types.ts';

export const DEFAULT_GAME_CONFIG: GameConfig = Object.freeze({ columns: 30, rows: 18, initialLength: 4 });
const opposites: Record<Direction, Direction> = { up: 'down', down: 'up', left: 'right', right: 'left' };
export function isOpposite(first: Direction, second: Direction): boolean { return opposites[first] === second; }
const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
const key = (cell: Cell) => cell.x + ':' + cell.y;
export function nextCell(head: Cell, direction: Direction): Cell {
  return { x: head.x + (direction === 'right' ? 1 : direction === 'left' ? -1 : 0),
    y: head.y + (direction === 'down' ? 1 : direction === 'up' ? -1 : 0) };
}
export function destination(state: GameState, direction: Direction): Cell {
  const head = state.snake[0]; if (!head) throw new Error('A game needs a snake head.');
  const next = nextCell(head, direction);
  return state.rules.wrap ? { x: (next.x + state.config.columns) % state.config.columns,
    y: (next.y + state.config.rows) % state.config.rows } : next;
}
function reachable(config: GameConfig, obstacles: readonly Cell[], start: Cell): ReadonlySet<string> {
  const blocked = new Set(obstacles.map(key)), visited = new Set([key(start)]), queue = [start];
  for (let index = 0; index < queue.length; index++) {
    const cell = queue[index]!;
    for (const direction of ['up', 'down', 'left', 'right'] as const) {
      const next = nextCell(cell, direction), id = key(next);
      if (next.x < 0 || next.y < 0 || next.x >= config.columns || next.y >= config.rows || blocked.has(id) || visited.has(id)) continue;
      visited.add(id); queue.push(next);
    }
  }
  return visited;
}
function chooseFood(config: GameConfig, snake: readonly Cell[], rules: GameRules, others: readonly Cell[], random: RandomSource): Cell | null {
  const occupied = new Set([...snake, ...rules.obstacles, ...others, ...(rules.exit ? [rules.exit] : [])].map(key));
  const accessible = rules.obstacles.length ? reachable(config, rules.obstacles, snake[0]!) : null;
  const free: Cell[] = [];
  for (let y = 0; y < config.rows; y++) for (let x = 0; x < config.columns; x++) {
    const cell = { x, y }, id = key(cell);
    if (!occupied.has(id) && (!accessible || accessible.has(id))) free.push(cell);
  }
  if (!free.length) return null;
  const sample = random();
  if (!Number.isFinite(sample) || sample < 0 || sample >= 1) throw new RangeError('RandomSource must return a value in [0, 1).');
  return free[Math.floor(sample * free.length)] ?? null;
}
export function createGame(config: GameConfig, random: RandomSource, options: GameOptions = {}): GameState {
  const { columns, rows, initialLength } = config;
  if (!Number.isSafeInteger(columns) || !Number.isSafeInteger(rows) || columns < 4 || rows < 2 || columns * rows > 16384 ||
      !Number.isSafeInteger(initialLength) || initialLength < 2 || initialLength > columns - 2) throw new RangeError('Invalid board dimensions or initial snake length.');
  const board = { columns, rows, initialLength };
  const x = Math.max(initialLength - 1, Math.floor(columns / 3)), y = Math.floor(rows / 2);
  const snake = Array.from({ length: initialLength }, (_, index) => ({ x: x - index, y }));
  const rules: GameRules = { mode: options.mode ?? 'classic', obstacles: (options.obstacles ?? []).map(cell => ({ ...cell })),
    fruitCount: options.fruitCount ?? 1, items: options.items ?? false, wrap: options.wrap ?? false,
    exit: options.exit ? { ...options.exit } : null, targetLength: options.targetLength ?? initialLength + 5 };
  const inBoard = (cell: Cell) => Number.isInteger(cell.x) && Number.isInteger(cell.y) && cell.x >= 0 && cell.y >= 0 && cell.x < columns && cell.y < rows;
  if (!['classic', 'custom', 'adventure'].includes(rules.mode) || !Number.isInteger(rules.fruitCount) || rules.fruitCount < 1 || rules.fruitCount > 5 ||
      !Number.isInteger(rules.targetLength) || rules.targetLength < initialLength || rules.targetLength > columns * rows - rules.obstacles.length - (rules.exit ? 1 : 0) ||
      rules.obstacles.some(cell => !inBoard(cell) || snake.some(part => same(part, cell))) ||
      new Set(rules.obstacles.map(key)).size !== rules.obstacles.length ||
      (rules.exit && (!inBoard(rules.exit) || rules.obstacles.some(cell => same(cell, rules.exit!)) || snake.some(cell => same(cell, rules.exit!))))) throw new RangeError('Invalid game rules.');
  const foods: Cell[] = [];
  for (let i = 0; i < rules.fruitCount; i++) { const food = chooseFood(board, snake, rules, foods, random); if (food) foods.push(food); }
  if (!foods.length) throw new RangeError('No space for food.');
  if (rules.exit && !reachable(board, rules.obstacles, snake[0]!).has(key(rules.exit))) throw new RangeError('Exit is unreachable.');
  return { config: board, rules, snake, direction: 'right', food: foods[0]!, extraFood: foods.slice(1),
    item: null, effect: null, effectMoves: 0, score: 0, status: 'running', collision: null };
}
export function collisionFor(state: GameState, direction: Direction): GameState['collision'] {
  const next = destination(state, direction);
  const grows = [state.food, ...state.extraFood].some(cell => cell !== null && same(next, cell));
  const occupied = grows ? state.snake : state.snake.slice(0, -1);
  return next.x < 0 || next.y < 0 || next.x >= state.config.columns || next.y >= state.config.rows ? 'wall' :
    state.rules.obstacles.some(cell => same(next, cell)) || (state.rules.exit && same(next, state.rules.exit) && state.snake.length < state.rules.targetLength) ? 'obstacle' : occupied.some(cell => same(cell, next)) ? 'self' : null;
}
export function legalDirections(state: GameState): readonly Direction[] {
  if (state.status !== 'running') return [];
  return (['up', 'down', 'left', 'right'] as const).filter(direction => !isOpposite(state.direction, direction) && collisionFor(state, direction) === null);
}
export function loseGame(state: GameState, reason: Collision): StepResult {
  if (state.status !== 'running') return { state, events: [] };
  return { state: { ...state, status: 'lost', collision: reason }, events: [{ type: 'gameOver', reason }] };
}
export function step(state: GameState, turn: Direction | null, random: RandomSource): StepResult {
  if (state.status !== 'running') return { state, events: [] };
  const direction = turn === null || isOpposite(state.direction, turn) ? state.direction : turn;
  const next = destination(state, direction), collision = collisionFor(state, direction);
  if (collision) {
    if (state.rules.mode === 'adventure') return legalDirections(state).length ? { state, events: [{ type: 'blocked' }] } : loseGame(state, 'trapped');
    return loseGame({ ...state, direction }, collision);
  }
  const grows = [state.food, ...state.extraFood].some(cell => cell !== null && same(next, cell));
  const snake = [next, ...(grows ? state.snake : state.snake.slice(0, -1))];
  const events: GameEvent[] = [];
  let score = state.score, item = state.item;
  let effectMoves = Math.max(0, state.effectMoves - 1), effect = effectMoves ? state.effect : null;
  let food = state.food, extraFood = state.extraFood;
  if (grows) {
    score += state.effect === 'double' ? 20 : 10;
    events.push({ type: 'foodEaten', score });
    const foods = [state.food, ...state.extraFood].filter((cell): cell is Cell => cell !== null && !same(cell, next));
    let replacement = chooseFood(state.config, snake, state.rules, [...foods, ...(item ? [item.position] : [])], random);
    if (!replacement && item) { item = null; replacement = chooseFood(state.config, snake, state.rules, foods, random); }
    if (replacement) foods.push(replacement);
    food = foods[0] ?? null; extraFood = foods.slice(1);
    if (state.rules.items && !item && Math.floor(score / 10) % 3 === 0) {
      const position = chooseFood(state.config, snake, state.rules, foods, random);
      if (position) item = { position, kind: (['clock', 'slow', 'double'] as const)[Math.floor(score / 30 - 1) % 3] ?? 'clock' };
    }
  }
  if (item && same(item.position, next)) {
    events.push({ type: 'itemCollected', kind: item.kind });
    if (item.kind !== 'clock') { effect = item.kind; effectMoves = 30; }
    item = null;
  }
  const wonExit = state.rules.exit && same(next, state.rules.exit) && snake.length >= state.rules.targetLength;
  const wonBoard = food === null && !state.rules.exit;
  if (wonExit) events.push({ type: 'levelCompleted' });
  if (wonBoard) events.push({ type: 'boardCompleted' });
  return { state: { ...state, snake, direction, food, extraFood, score, item, effect, effectMoves,
    status: wonExit || wonBoard ? 'won' : 'running' }, events };
}
