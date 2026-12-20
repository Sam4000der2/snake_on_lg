import type { Cell, Direction, GameState } from './types.ts';
export const DIRECTIONS: readonly Direction[] = ['up', 'right', 'down', 'left'];
export const same = (a: Cell, b: Cell): boolean => a.x === b.x && a.y === b.y;
export const key = (cell: Cell): string => cell.x + ':' + cell.y;
export function isOpposite(a: Direction, b: Direction): boolean { return (DIRECTIONS.indexOf(a) + 2) % 4 === DIRECTIONS.indexOf(b); }
export function relativeDirection(heading: Direction, offset: number): Direction { return DIRECTIONS[(DIRECTIONS.indexOf(heading) + offset + 4) % 4]!; }
export function nextCell(head: Cell, direction: Direction): Cell {
  return { x: head.x + (direction === 'right' ? 1 : direction === 'left' ? -1 : 0), y: head.y + (direction === 'down' ? 1 : direction === 'up' ? -1 : 0) };
}
export const inside = (state: Pick<GameState, 'config'>, cell: Cell): boolean => cell.x >= 0 && cell.y >= 0 && cell.x < state.config.columns && cell.y < state.config.rows;
function wrapCell(state: GameState, cell: Cell): Cell {
  return state.rules.wrap ? { x: (cell.x + state.config.columns) % state.config.columns, y: (cell.y + state.config.rows) % state.config.rows } : cell;
}
export function destination(state: GameState, direction: Direction): Cell {
  return wrapCell(state, nextCell(state.snake[0]!, direction));
}
export function staticCollision(state: GameState, next: Cell): 'wall' | 'obstacle' | null {
  if (!inside(state, next)) return 'wall';
  return state.rules.obstacles.some(c => same(c, next)) || state.rules.breakables.some(c => same(c.position, next)) ||
    (state.rules.exit && same(next, state.rules.exit) && !state.gateOpen) ? 'obstacle' : null;
}
export function collisionFor(state: GameState, direction: Direction): GameState['collision'] {
  const next = destination(state, direction), collision = staticCollision(state, next);
  if (collision) return collision;
  const grows = state.snake.length < Math.min(149, state.config.columns * state.config.rows) &&
    [state.food, ...state.extraFood].some(c => c && same(c, next)) && !state.mushrooms.some(c => same(c, next));
  return (grows || state.rules.reference ? state.snake : state.snake.slice(0, -1)).some(c => same(c, next)) ? 'self' : null;
}
export function canBridge(state: GameState, direction: Direction): boolean {
  if (!state.arrow || state.snake.some(c => c.raised)) return false;
  const beyond = wrapCell(state, nextCell(destination(state, direction), direction));
  return staticCollision(state, beyond) === null && !state.snake.some(c => same(c, beyond));
}
export function legalDirections(state: GameState): readonly Direction[] {
  if (state.status !== 'running') return [];
  return DIRECTIONS.filter(d => {
    if (isOpposite(state.direction, d) || (state.snake[0]?.raised && d !== state.direction)) return false;
    const collision = collisionFor(state, d);
    if (collision === null) return true;
    if (collision !== 'self') return false;
    if (canBridge(state, d)) return true;
    return (state.rules.mode === 'adventure' || state.rules.cutOnBite || state.serum) && state.snake.findIndex(c => same(c, destination(state, d))) >= Math.min(3, state.config.initialLength);
  });
}
