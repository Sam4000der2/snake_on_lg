import type { Cell, GameConfig, GameOptions, RandomSource } from '../game/index.ts';

export interface Level { readonly name: string; readonly obstacles: readonly Cell[]; readonly exit: Cell; readonly targetLength: number; readonly seconds: number }
const line = (x: number, y: number, length: number, vertical = false): Cell[] =>
  Array.from({ length }, (_, i) => ({ x: x + (vertical ? 0 : i), y: y + (vertical ? i : 0) }));
export const LEVELS: readonly Level[] = [
  { name: 'Sonniger Obstgarten', obstacles: [], exit: { x: 28, y: 1 }, targetLength: 9, seconds: 100 },
  { name: 'Zwischen den Hecken', obstacles: [...line(4, 5, 9), ...line(17, 5, 9), ...line(4, 13, 9), ...line(17, 13, 9)], exit: { x: 28, y: 15 }, targetLength: 12, seconds: 110 },
  { name: 'Die alten Mauern', obstacles: [...line(5, 2, 5, true), ...line(5, 12, 4, true), ...line(22, 2, 6, true), ...line(22, 11, 5, true)], exit: { x: 2, y: 2 }, targetLength: 15, seconds: 120 },
  { name: 'Kirschenallee', obstacles: [...line(4, 4, 7), ...line(18, 4, 8), ...line(4, 14, 7), ...line(18, 14, 8), ...line(16, 7, 5, true)], exit: { x: 27, y: 2 }, targetLength: 18, seconds: 130 },
  { name: 'Der verwunschene Hof', obstacles: [...line(3, 3, 10), ...line(18, 3, 9), ...line(3, 15, 10), ...line(18, 15, 9), ...line(3, 4, 4, true), ...line(26, 10, 5, true)], exit: { x: 27, y: 16 }, targetLength: 21, seconds: 140 },
  { name: 'Das goldene Gartentor', obstacles: [...line(14, 2, 5, true), ...line(14, 11, 5, true), ...line(3, 5, 6), ...line(21, 12, 6), ...line(20, 3, 5, true), ...line(7, 12, 4, true)], exit: { x: 28, y: 8 }, targetLength: 24, seconds: 150 },
];
export interface CustomSettings { readonly layout: number; readonly fruits: number; readonly obstacles: boolean; readonly items: boolean; readonly wrap: boolean; readonly seconds: number }
export const defaultCustom = (): CustomSettings => ({ layout: 1, fruits: 3, obstacles: true, items: true, wrap: false, seconds: 0 });
export function validCustom(value: unknown): value is CustomSettings {
  if (!value || typeof value !== 'object') return false;
  const data = value as Record<string, unknown>;
  return Number.isInteger(data.layout) && Number(data.layout) >= 0 && Number(data.layout) < LEVELS.length &&
    [1, 3, 5].includes(Number(data.fruits)) && typeof data.fruits === 'number' &&
    [0, 60, 120, 180].includes(Number(data.seconds)) && typeof data.seconds === 'number' &&
    typeof data.obstacles === 'boolean' && typeof data.items === 'boolean' && typeof data.wrap === 'boolean';
}
export function randomCustom(random: RandomSource): CustomSettings {
  const pick = <T>(values: readonly T[]): T => {
    const sample = random(); if (!Number.isFinite(sample) || sample < 0 || sample >= 1) throw new RangeError('Invalid random source.');
    return values[Math.floor(sample * values.length)]!;
  };
  return { layout: pick(LEVELS.map((_, index) => index)), fruits: pick([1, 3, 5]), obstacles: pick([false, true]), items: pick([false, true]), wrap: pick([false, true]), seconds: pick([0, 60, 120, 180]) };
}
export function rulesForLevel(index: number): GameOptions {
  const level = LEVELS[index]; if (!level) throw new RangeError('Unknown level.');
  return { mode: 'adventure', obstacles: level.obstacles, items: true, fruitCount: 3, exit: level.exit, targetLength: level.targetLength };
}
export function rulesForCustom(settings: CustomSettings): GameOptions {
  if (!validCustom(settings)) throw new RangeError('Invalid custom rules.');
  return { mode: 'custom', fruitCount: settings.fruits, items: settings.items, wrap: settings.wrap,
    obstacles: settings.obstacles ? LEVELS[settings.layout]!.obstacles : [] };
}
export function validateLevels(config: GameConfig): void {
  // All floor cells and the exit must be connected, even before considering snake movement.
  for (const level of LEVELS) {
    const blocked = new Set(level.obstacles.map(cell => cell.x + ':' + cell.y));
    const first = { x: Math.floor(config.columns / 3), y: Math.floor(config.rows / 2) };
    const queue = [first], seen = new Set([first.x + ':' + first.y]);
    for (let i = 0; i < queue.length; i++) {
      const current = queue[i]!;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = current.x + dx!, y = current.y + dy!, id = x + ':' + y;
        if (x < 0 || y < 0 || x >= config.columns || y >= config.rows || blocked.has(id) || seen.has(id)) continue;
        seen.add(id); queue.push({ x, y });
      }
    }
    if (seen.size !== config.columns * config.rows - blocked.size || !seen.has(level.exit.x + ':' + level.exit.y)) throw new Error('Unreachable level floor: ' + level.name);
  }
}
