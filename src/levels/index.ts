import { generateLayout, arrange, classicConfig, classicOptions } from './classic.ts';
import type { Breakable, Cell, GameConfig, GameOptions, Goal, RandomSource } from '../game/index.ts';

import type { Arena, Level, CustomSettings } from './types.ts';
export type { Arena, Level, CustomSettings } from './types.ts';
const dimensions = [[22, 13], [20, 22], [20, 22], [20, 20], [20, 20], [23, 21], [23, 21], [25, 20], [24, 20], [26, 20]] as const;
const targets = [20, 22, 24, 26, 28, 30, 34, 38, 40, 40];
const times = [120, 150, 180, 210, 210, 240, 270, 270, 300, 300];
const specialLengths = [11, 13, 14, 15, 16, 16, 18, 20, 22, 24];
const names = ['Sonniger Obstgarten', 'Zwischen den Hecken', 'Die alten Mauern', 'Kirschenallee', 'Der verwunschene Hof', 'Das goldene Gartentor', 'Birnenlabyrinth', 'Hinter den Rosen', 'Steinerner Garten', 'Der letzte Obstgarten'];
// Independently designed layouts. Only dimensions, goals and times use researched facts.
export const ARENAS: readonly Arena[] = dimensions.map(([columns, rows], index) => {
  const obstacles: Cell[] = [], breakables: Breakable[] = [], center = Math.floor(rows / 2);
  for (let y = 3; y < rows - 2; y += 4) {
    if (Math.abs(y - center) <= 1) continue;
    const gap = 3 + (index * 3 + y) % (columns - 7);
    for (let x = 2; x < columns - 2; x++) if (Math.abs(x - gap) > 1 && (x + index) % (5 + index % 3) !== 0) obstacles.push({ x, y });
  }
  const blocked = new Set(obstacles.map(c => c.x + ':' + c.y));
  for (let i = 0; i < 2 + index % 4; i++) {
    const position = { x: 3 + (index + i * 5) % (columns - 6), y: 1 + (index * 2 + i * 3) % (rows - 3) };
    if (Math.abs(position.y - center) <= 1 || blocked.has(position.x + ':' + position.y)) continue;
    breakables.push({ position, kind: i % 2 ? 'crate' : 'stone' }); blocked.add(position.x + ':' + position.y);
  }
  return { name: names[index]!, config: { columns, rows, initialLength: 9 }, obstacles, breakables,
    exit: { x: columns - 2, y: 1 }, targetLength: targets[index]!, seconds: times[index]!, specialLength: specialLengths[index]! };
});
export const LEVELS: readonly Level[] = Array.from({ length: 50 }, (_, index) => {
  const arena = index % ARENAS.length, tier = Math.floor(index / ARENAS.length);
  return { ...ARENAS[arena]!, arena, tier, name: 'Level ' + (tier + 1) + ' · Arena ' + (arena + 1) + ' · ' + ARENAS[arena]!.name };
});
export const GOALS: readonly Goal[] = ['endless', 'fruit', 'length', 'score', 'gate'];
export const GOAL_VALUES: Record<Goal, readonly number[]> = {
  endless: [0], fruit: [3, 5, 10, 15, 20, 30], length: [10, 12, 15, 20, 30, 40],
  score: [25, 50, 100, 200, 500], gate: [10, 12, 15, 20, 30, 40],
};
export const GOAL_NAMES: Record<Goal, string> = {
  endless: 'Endlos', fruit: 'Früchte', length: 'Länge', score: 'Punkte', gate: 'Länge und Tor',
};
export const defaultCustom = (): CustomSettings => ({ speedUp: null, cutOnBite: false, stunOnWall: false, goal: 'endless', goalValue: 0, layout: 1, fruits: 3, growth: 'classic', obstacles: true, items: true, wrap: false, seconds: 0 });
export function validCustom(value: unknown): value is CustomSettings {
  if (!value || typeof value !== 'object') return false;
  const data = value as Record<string, unknown>;
  return (data.speedUp === null || typeof data.speedUp === 'boolean') && typeof data.cutOnBite === 'boolean' && typeof data.stunOnWall === 'boolean' &&
    GOALS.some(goal => goal === data.goal && GOAL_VALUES[goal].some(v => v === data.goalValue)) &&
    Number.isInteger(data.layout) && Number(data.layout) >= 0 && Number(data.layout) < ARENAS.length &&
    [1, 3, 5].includes(Number(data.fruits)) && typeof data.fruits === 'number' && (data.growth === 'classic' || data.growth === 'random') &&
    [0, 60, 120, 180].includes(Number(data.seconds)) && typeof data.seconds === 'number' &&
    typeof data.obstacles === 'boolean' && typeof data.items === 'boolean' && typeof data.wrap === 'boolean';
}
export function randomCustom(random: RandomSource): CustomSettings {
  const pick = <T>(values: readonly T[]): T => {
    const sample = random(); if (!Number.isFinite(sample) || sample < 0 || sample >= 1) throw new RangeError('Invalid random source.');
    return values[Math.floor(sample * values.length)]!;
  };
  const goal = pick(GOALS);
  return { speedUp: pick([false, true]), goal, goalValue: pick(GOAL_VALUES[goal]), cutOnBite: pick([false, true]), stunOnWall: pick([false, true]),
    layout: pick(ARENAS.map((_, i) => i)), fruits: pick([1, 3, 5]), growth: pick(['classic', 'random'] as const), obstacles: pick([false, true]), items: pick([false, true]), wrap: pick([false, true]), seconds: pick([0, 60, 120, 180]) };
}
export function rulesForLevel(index: number, relaxed = false): GameOptions {
  const level = LEVELS[index]; if (!level) throw new RangeError('Unknown level.');
  if (relaxed) return { mode: 'adventure',
    ...(index === 0 ? { startingFood: [{ x: 10, y: 6 }, { x: 13, y: 6 }, { x: 13, y: 9 }] } : {}), obstacles: level.obstacles, breakables: level.breakables,
    items: true, fruitCount: index === 0 ? 3 : 5, maxFood: 10, goal: 'fruit', goalValue: 3 + level.arena + 2 * level.tier, stunOnWall: true };
  return { mode: 'adventure', obstacles: level.obstacles, breakables: level.breakables, items: true, fruitCount: 5, maxFood: 10, exit: level.exit, targetLength: level.targetLength };
}
export function rulesForCustom(settings: CustomSettings): GameOptions {
  if (!validCustom(settings)) throw new RangeError('Invalid custom rules.');
  return { mode: 'custom', cutOnBite: settings.cutOnBite, stunOnWall: settings.stunOnWall,
    goal: settings.goal, goalValue: settings.goalValue,
    ...(settings.goal === 'gate' ? { exit: ARENAS[settings.layout]!.exit, targetLength: settings.goalValue } : {}),
    fruitCount: settings.fruits === 1 ? 1 : settings.fruits === 3 ? 2 : 5, maxFood: settings.fruits === 1 ? 1 : settings.fruits === 3 ? 5 : 10,
    growth: settings.growth, items: settings.items, wrap: settings.wrap,
    obstacles: settings.obstacles ? ARENAS[settings.layout]!.obstacles : [], breakables: settings.obstacles ? ARENAS[settings.layout]!.breakables : [] };
}
export function validateLevels(_config?: GameConfig): void {
  for (const arena of ARENAS) {
    const { columns, rows } = arena.config;
    const blocked = new Set([...arena.obstacles, ...arena.breakables.map(c => c.position)].map(c => c.x + ':' + c.y));
    const first = { x: 8, y: Math.floor(rows / 2) }, queue = [first], seen = new Set([first.x + ':' + first.y]);
    for (let i = 0; i < queue.length; i++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = queue[i]!.x + dx!, y = queue[i]!.y + dy!, id = x + ':' + y;
      if (x < 0 || y < 0 || x >= columns || y >= rows || blocked.has(id) || seen.has(id)) continue;
      seen.add(id); queue.push({ x, y });
    }
    if (seen.size !== columns * rows - blocked.size || !seen.has(arena.exit.x + ':' + arena.exit.y)) throw new Error('Unreachable arena: ' + arena.name);
  }
}

export { classicConfig, classicOptions };
export const CLASSIC_LAYOUTS = ARENAS.map(generateLayout);
export function referenceCustom(): CustomSettings {
  return { ...defaultCustom(), layout: 0, obstacles: false, items: false, fruits: 1, speedUp: false };
}
export function referenceRules(index: number, random: RandomSource, custom?: CustomSettings): GameOptions {
  const layout = CLASSIC_LAYOUTS[index % 10]!;
  const rules = custom ? rulesForCustom(custom) : rulesForLevel(index);
  return { ...rules, ...arrange(layout, index % 10, random, custom) };
}
