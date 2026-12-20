import type { Cell, Breakable, GameOptions, RandomSource } from '../game/index.ts';
import type { Arena, CustomSettings } from './types.ts';

// Only aggregate dimensions and parameters come from the comparison. Generate our own paths.
const walls = [0, 36, 36, 30, 44, 40, 49, 52, 39, 67];
const gaps = [0, 0, 0, 23, 52, 0, 0, 0, 24, 0];
const counts = [2, 4, 5, 6, 6, 6, 6, 6, 6, 6];
const starts = [[10, 9], [13, 14], [10, 5], [10, 7], [10, 7], [10, 19], [10, 19], [9, 17], [12, 17], [13, 18]];
const gates = [[21, 6], [13, 21], [19, 10], [0, 17], [19, 2], [12, 0], [4, 20], [0, 11], [23, 13], [8, 19]];
export const classicConfig = { columns: 22, rows: 13, initialLength: 9 };
export const classicOptions: GameOptions = {
  reference: true, start: { x: 10, y: 9 }, startingFood: [{ x: 11, y: 6 }],
  obstacles: Array.from({ length: 22 * 13 }, (_, i) => ({ x: i % 22, y: Math.floor(i / 22) }))
    .filter(c => !c.x || !c.y || c.x === 21 || c.y === 12),
};
export interface Layout extends Arena {
  start: Cell;
  border: Cell[];
  interior: Cell[];
  candidates: Cell[];
}
const id = (p: Cell) => p.y * 100 + p.x;
const adjacent = [-100, 1, 100, -1];
const around = [...adjacent, -101, -99, 99, 101];
function connected(floor: Set<number>, root: number) {
  const queue = [root], visited = new Set(queue);
  for (let i = 0; i < queue.length; i++) for (const delta of adjacent) {
    const next = queue[i]! + delta;
    if (floor.has(next) && !visited.has(next)) { visited.add(next); queue.push(next); }
  }
  return queue.length === floor.size;
}
function shuffle<T>(input: readonly T[], random: RandomSource) {
  const a = [...input];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
export function generateLayout(arena: Arena, index: number): Layout {
  const { columns, rows } = arena.config;
  const start = { x: starts[index]![0]!, y: starts[index]![1]! };
  const exit = { x: gates[index]![0]!, y: gates[index]![1]! };
  const border: Cell[] = [], cells: Cell[] = [], interior: Cell[] = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) {
    (!x || !y || x === columns - 1 || y === rows - 1 ? border : cells).push({ x, y });
  }
  const floor = new Set(cells.map(id)), reserved = new Set<number>();
  // Leave the opening straight and an interior circuit leading to every gate.
  for (const c of cells) if (c.x === 1 || c.y === 1 || c.x === columns - 2 || c.y === rows - 2 ||
      (c.y === start.y && c.x >= start.x - 8 && c.x <= start.x + 4)) reserved.add(id(c));
  let seed = 2617 + index * 941;
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  const pool = shuffle(cells.filter(c => !reserved.has(id(c))), random);
  const total = walls[index]! + gaps[index]!;
  // Grow short runs of walls, preserving a single connected floor.
  while (interior.length < total) {
    const last = interior.at(-1);
    const near = last && interior.length % 7 ? pool.filter(c => adjacent.includes(id(c) - id(last))) : [];
    const cell = [...near, ...pool].find(c => {
      if (!floor.delete(id(c))) return false;
      if (connected(floor, id(start))) return true;
      floor.add(id(c)); return false;
    });
    if (!cell) throw new Error('Cannot build arena ' + index);
    interior.push(cell);
  }
  const candidates = cells.filter(c => floor.has(id(c)) && !reserved.has(id(c)) &&
    around.every(d => floor.has(id(c) + d)));
  return { ...arena, start, exit, border, interior, candidates, obstacles: [...border, ...interior], breakables: [] };
}
export function arrange(layout: Layout, index: number, random: RandomSource, custom?: CustomSettings): GameOptions {
  const gate = !custom || custom.goal === 'gate';
  const border = custom?.wrap ? [] : layout.border.filter(c => !gate || id(c) !== id(layout.exit));
  const breakables: Breakable[] = [];
  if (!custom || custom.obstacles) {
    for (const position of shuffle(layout.candidates, random)) {
      if (breakables.some(b => around.includes(id(b.position) - id(position)))) continue;
      breakables.push({ position, kind: random() < 0.5 ? 'stone' : 'crate' });
      if (breakables.length === counts[index]) break;
    }
  }
  return { reference: true, start: layout.start, obstacles: [...border, ...layout.interior], breakables,
    exit: gate ? layout.exit : null };
}
