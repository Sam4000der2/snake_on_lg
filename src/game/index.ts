export { contactFraction } from './contact.ts';
import type { Collision, GameConfig, GameEvent, GameOptions, GameRules, GameState, RandomSource, StepResult, Direction } from './types.ts';
import { collisionFor, canBridge, destination, inside, isOpposite, key, relativeDirection, same, staticCollision } from './geometry.ts';
import { collectSpecial, crush, shrink } from './specials.ts';
import { reachableCells, refillFood, sample } from './spawn.ts';
export type * from './types.ts';
export { collisionFor, destination, isOpposite, nextCell, relativeDirection, legalDirections } from './geometry.ts';
export { refillFood } from './spawn.ts';
export { spawnSpecial, ITEM_NAMES } from './specials.ts';

export const DEFAULT_GAME_CONFIG: GameConfig = Object.freeze({ columns: 30, rows: 18, initialLength: 9 });
export function createGame(config: GameConfig, random: RandomSource, options: GameOptions = {}): GameState {
  const { columns, rows, initialLength } = config;
  if (!Number.isSafeInteger(columns) || !Number.isSafeInteger(rows) || columns < 4 || rows < 2 || columns * rows > 16384 ||
      !Number.isSafeInteger(initialLength) || initialLength < 2 || initialLength > Math.min(149, columns - 2)) throw new RangeError('Invalid board dimensions or initial snake length.');
  const targetLength = options.targetLength ?? initialLength + 5;
  const rules: GameRules = {
    reference: options.reference ?? false, cutOnBite: options.cutOnBite ?? false, stunOnWall: options.stunOnWall ?? false,
    goal: options.goal ?? (options.exit ? 'gate' : 'endless'), goalValue: options.goalValue ?? (options.exit ? targetLength : 0),
    mode: options.mode ?? 'classic', obstacles: (options.obstacles ?? []).map(c => ({ ...c })),
    breakables: (options.breakables ?? []).map(c => ({ ...c, position: { ...c.position } })), fruitCount: options.fruitCount ?? 1,
    maxFood: options.maxFood ?? options.fruitCount ?? 1, growth: options.growth ?? 'classic', items: options.items ?? false,
    wrap: options.wrap ?? false, exit: options.exit ? { ...options.exit } : null, targetLength };
  const x = options.start?.x ?? Math.max(initialLength - 1, Math.floor(columns / 3)), y = options.start?.y ?? Math.floor(rows / 2);
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < initialLength - 1 || x >= columns || y < 0 || y >= rows) throw new RangeError('Invalid start.');
  const snake = Array.from({ length: initialLength }, (_, i) => ({ x: x - i, y }));
  let state: GameState = { config: { ...config }, rules, snake, direction: 'right', previousTail: null, food: null, extraFood: [], mushrooms: [],
    items: [], effect: null, effectMs: 0, stunMs: 0, serum: false, arrow: false, gateOpen: initialLength >= rules.targetLength,
    fruitKinds: [], lastFruit: -1, fruitEaten: 0, growthSteps: 0, score: 0, status: 'running', collision: null };
  const cells = [...rules.obstacles, ...rules.breakables.map(c => c.position), ...(rules.exit ? [rules.exit] : [])];
  if (!['classic', 'custom', 'adventure'].includes(rules.mode) || !['classic', 'random'].includes(rules.growth) ||
      !Number.isInteger(rules.fruitCount) || rules.fruitCount < 1 || rules.fruitCount > 10 || !Number.isInteger(rules.maxFood) || rules.maxFood < rules.fruitCount || rules.maxFood > 10 ||
      !Number.isInteger(rules.targetLength) || rules.targetLength < initialLength || rules.targetLength > Math.min(149, columns * rows - cells.length) ||
      cells.some(c => !Number.isInteger(c.x) || !Number.isInteger(c.y) || !inside(state, c) || snake.some(s => same(s, c))) ||
      new Set(cells.map(key)).size !== cells.length || rules.breakables.some(b => b.kind !== 'stone' && b.kind !== 'crate')) throw new RangeError('Invalid game rules.');
  if (!['endless', 'fruit', 'length', 'score', 'gate'].includes(rules.goal) ||
      (rules.goal === 'length' && (rules.goalValue <= initialLength || rules.goalValue > Math.min(149, columns * rows - cells.length))) ||
      (rules.goal === 'gate') !== !!rules.exit || (rules.goal === 'gate' && rules.goalValue !== targetLength) ||
      !Number.isSafeInteger(rules.goalValue) || (rules.goal === 'endless' ? rules.goalValue !== 0 : rules.goalValue < 1)) throw new RangeError('Invalid goal.');
  if (rules.exit && !reachableCells(state, true).some(c => same(c, rules.exit!))) throw new RangeError('Unreachable exit.');
  const fixed = options.startingFood?.map(c => ({ ...c })) ?? [];
  if (fixed.length) {
    const free = new Set(reachableCells(state).map(key));
    for (const cell of snake) free.delete(key(cell));
    if (fixed.length > rules.fruitCount || fixed.some(cell => !free.delete(key(cell)))) throw new RangeError('Invalid starting food.');
    const first = rules.reference ? sample(random, 3) : 0;
    state = { ...state, food: fixed[0]!, extraFood: fixed.slice(1), lastFruit: first, fruitKinds: fixed.map((_, i) => (first + i) % 3) };
  }
  for (let i = fixed.length; i < rules.fruitCount; i++) state = refillFood(state, random, false);
  if (!state.food) throw new RangeError('No space for food.');
  return state;
}
export function loseGame(state: GameState, reason: Collision): StepResult {
  return state.status !== 'running' ? { state, events: [] } : { state: { ...state, status: 'lost', collision: reason }, events: [{ type: 'gameOver', reason }] };
}
export function advanceEffects(state: GameState, elapsedMs: number): GameState {
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) throw new RangeError('Invalid elapsed time.');
  const active = Math.max(0, elapsedMs - state.stunMs), stunMs = Math.max(0, state.stunMs - elapsedMs), effectMs = Math.max(0, state.effectMs - active);
  return stunMs === state.stunMs && effectMs === state.effectMs ? state : { ...state, stunMs, effectMs, effect: effectMs ? state.effect : null };
}
// No loss in stun mode. In a blind alley leave via the entry, tail first.
function stunAtWall(state: GameState): StepResult {
  const cornered = [-1, 1].every(offset => staticCollision(state, destination(state, relativeDirection(state.direction, offset))) !== null)
    && staticCollision(state, destination(state, state.direction)) !== null;
  const reversed = cornered ? collectSpecial(state, 'twister') : state;
  return { state: { ...reversed, score: state.score, stunMs: 1000 }, events: [{ type: 'blocked' }] };
}
function rebound(state: GameState, direction: Direction): StepResult {
  const sides = [relativeDirection(direction, -1), relativeDirection(direction, 1)];
  if (!sides.some(d => staticCollision(state, destination(state, d)) === null)) return loseGame(state, 'trapped');
  const body = state.snake.slice(1), tail = state.previousTail;
  const occupied = [...body, ...(state.food ? [state.food] : []), ...state.extraFood, ...state.items.map(i => i.position)];
  const retreat = tail && staticCollision(state, tail) === null && !occupied.some(c => same(c, tail));
  return { state: { ...state, snake: retreat ? [...body, tail] : state.snake, stunMs: 1000, previousTail: null }, events: [{ type: 'blocked' }] };
}
export function step(state: GameState, turn: Direction | null, random: RandomSource): StepResult {
  if (state.status !== 'running' || state.stunMs > 0) return { state, events: [] };
  const direction = state.snake[0]?.raised || turn === null || isOpposite(state.direction, turn) ? state.direction : turn;
  const next = destination(state, direction), collision = collisionFor(state, direction), events: GameEvent[] = [];
  let base = state, raised = false;
  if (collision === 'self') {
    if (canBridge(state, direction)) { base = { ...state, arrow: false }; raised = true; events.push({ type: 'bridge' }); }
    else if (state.serum || state.rules.cutOnBite || state.rules.mode === 'adventure') {
      const index = state.snake.findIndex(c => same(c, next)), minimum = Math.min(3, state.config.initialLength);
      if (index < minimum) return state.rules.mode === 'adventure' ? rebound(state, direction) : loseGame(state, 'self');
      base = { ...state, snake: state.snake.slice(0, index), serum: false, previousTail: null, score: Math.max(0, state.score - 3 * Math.max(0, state.snake.length - index - 1)) };
      events.push({ type: 'damaged', removed: state.snake.length - index });
    } else return loseGame(state, collision);
  } else if (collision) {
    if (!state.rules.reference && state.rules.exit && same(next, state.rules.exit) && !state.gateOpen) return { state, events: [{ type: 'blocked' }] };
    if (state.rules.stunOnWall) return stunAtWall(state);
    if (state.rules.mode === 'adventure') return rebound(state, direction);
    return loseGame(state, collision);
  }
  const eaten = [state.food, ...state.extraFood].some(c => c && same(c, next)), mushroom = state.mushrooms.some(c => same(c, next));
  const requestedGrowth = eaten && !mushroom ? (state.rules.growth === 'random' ? 1 + sample(random, 5) : 1) : 0;
  const growth = Math.min(requestedGrowth, Math.max(0, Math.min(149, state.config.columns * state.config.rows) - base.snake.length));
  const credited = state.rules.reference && requestedGrowth > growth ? growth + 1 : growth;
  let snake = [{ ...next, ...(raised ? { raised: true } : {}) }, ...base.snake.slice(0, -1)];
  const tail = base.snake.at(-1)!;
  for (let i = 0; i < growth && snake.length < Math.min(149, state.config.columns * state.config.rows); i++) snake.push({ x: tail.x, y: tail.y });
  // Duplicate tails represent pending growth. They disappear naturally as movement advances.
  const oldFood = [state.food, ...state.extraFood];
  const fruitKinds = state.fruitKinds.filter((_, i) => !oldFood[i] || !same(oldFood[i]!, next));
  const foods = oldFood.filter((c): c is NonNullable<typeof c> => c !== null && !same(c, next));
  let result: GameState = { ...base, snake, direction, previousTail: growth ? null : tail,
    fruitKinds, food: foods[0] ?? null, extraFood: foods.slice(1), mushrooms: state.mushrooms.filter(c => !same(c, next)),
    fruitEaten: state.fruitEaten + (eaten && !mushroom ? 1 : 0),
    score: base.score + credited * 5, growthSteps: state.growthSteps + credited };
  if (mushroom) { result = { ...shrink(result, 1 + sample(random, 3)), stunMs: 1500 }; events.push({ type: 'mushroom' }); }
  else if (eaten) events.push({ type: 'foodEaten', score: result.score });
  const picked = state.items.find(i => same(i.position, next));
  if (picked) { result = { ...collectSpecial(result, picked.kind), items: state.items.filter(i => i !== picked) }; events.push({ type: 'itemCollected', kind: picked.kind }); }
  const crushed = crush(result, random); result = crushed.state; events.push(...crushed.events);
  result = { ...result, gateOpen: state.gateOpen || result.snake.length >= state.rules.targetLength };
  if (eaten && state.rules.maxFood === 1) result = refillFood(result, random);
  const wonExit = state.rules.exit && same(result.snake[0]!, state.rules.exit) && result.gateOpen;
  const wonBoard = !state.rules.reference && !result.food && !state.rules.exit && result.rules.maxFood === 1;
  const { goal, goalValue, mode } = result.rules;
  const reached = goal === 'fruit' ? result.fruitEaten >= goalValue : goal === 'length' ? result.snake.length >= goalValue :
    goal === 'score' ? result.score >= goalValue : false;
  if (wonExit || reached) events.push({ type: mode === 'adventure' ? 'levelCompleted' : 'goalCompleted' });
  if (wonBoard) events.push({ type: 'boardCompleted' });
  return { state: { ...result, status: wonExit || reached || wonBoard ? 'won' : 'running' }, events };
}
