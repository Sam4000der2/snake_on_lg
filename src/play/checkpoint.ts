import type { Cell, GameMode, GameState } from '../game/index.ts';
import { DEFAULT_GAME_CONFIG, ITEM_NAMES } from '../game/index.ts';
import { ARENAS, CLASSIC_LAYOUTS, LEVELS, classicConfig, classicOptions, referenceRules, rulesForCustom, rulesForLevel, validCustom } from '../levels/index.ts';
import type { CustomSettings } from '../levels/index.ts';
import { DIFFICULTIES } from '../settings/index.ts';
import type { Difficulty } from '../settings/index.ts';

export interface Checkpoint {
  mode: GameMode;
  game: GameState;
  levelIndex: number;
  relaxed: boolean;
  reference: boolean;
  custom: CustomSettings;
  difficulty: Difficulty;
  speedUp: boolean;
  remainingMs: number | null;
  foodMs: number;
  specialMs: number;
  specialReady: boolean;
  boosts: number;
  growthLeft: number;
}
const integer = (n: number, max = 1e9) => Number.isSafeInteger(n) && n >= 0 && n <= max;
const timer = (n: number, max: number) => Number.isFinite(n) && n >= 0 && n <= max;
const key = (c: Cell) => c.y * 100 + c.x;

// Check independently of the rest of the profile so a damaged slot can be discarded in isolation.
export function validCheckpoint(input: unknown, mode: GameMode): input is Checkpoint {
  try {
    const s = input as Checkpoint;
    if (s.mode !== mode || !validCustom(s.custom) || !integer(s.levelIndex, LEVELS.length - 1) ||
        !DIFFICULTIES.includes(s.difficulty) || (s.relaxed && mode !== 'adventure') ||
        ![s.relaxed, s.reference, s.specialReady, s.speedUp].every(v => typeof v === 'boolean') ||
        !timer(s.foodMs, 5000) || !timer(s.specialMs, 10000) || !integer(s.boosts) || !integer(s.growthLeft, 20) || !s.growthLeft) return false;
    const g = s.game, r = g.rules, level = LEVELS[s.levelIndex]!;
    const index = mode === 'custom' ? s.custom.layout : level.arena;
    const seconds = mode === 'custom' ? s.custom.seconds : mode === 'adventure' && !s.relaxed ? level.seconds : 0;
    if (seconds ? s.remainingMs === null || !timer(s.remainingMs, seconds * 1000) : s.remainingMs !== null) return false;
    const ref = s.reference && !s.relaxed;
    const config = mode === 'classic' ? ref ? classicConfig : DEFAULT_GAME_CONFIG : ARENAS[index]!.config;
    const options = mode === 'classic' ? ref ? classicOptions : {} :
      ref ? referenceRules(mode === 'custom' ? index : s.levelIndex, () => 0, mode === 'custom' ? s.custom : undefined) :
      mode === 'custom' ? rulesForCustom(s.custom) : rulesForLevel(s.levelIndex, s.relaxed);
    if (g.config.columns !== config.columns || g.config.rows !== config.rows || g.config.initialLength !== config.initialLength ||
        r.mode !== mode || r.reference !== ref || r.goal !== (options.goal ?? (options.exit ? 'gate' : 'endless')) ||
        r.targetLength !== (options.targetLength ?? 14) || r.goalValue !== (options.goalValue ?? options.targetLength ?? 0) ||
        r.growth !== (options.growth ?? 'classic') || r.items !== !!options.items || r.wrap !== !!options.wrap ||
        r.stunOnWall !== !!options.stunOnWall || r.cutOnBite !== !!options.cutOnBite ||
        r.fruitCount !== (options.fruitCount ?? 1) || r.maxFood !== (options.maxFood ?? 1) ||
        JSON.stringify(r.exit) !== JSON.stringify(options.exit ?? null) ||
        JSON.stringify(r.obstacles) !== JSON.stringify(options.obstacles ?? [])) return false;
    const cell = (c: Cell) => integer(c.x, config.columns - 1) && integer(c.y, config.rows - 1);
    const blocked = new Set(r.obstacles.map(key));
    if (r.exit) blocked.add(key(r.exit));
    if (!Array.isArray(r.breakables) || r.breakables.length > (options.breakables?.length ?? 0)) return false;
    for (const b of r.breakables) {
      if (!cell(b.position) || blocked.has(key(b.position)) || !['stone', 'crate'].includes(b.kind)) return false;
      if (ref ? !CLASSIC_LAYOUTS[index]!.candidates.some(c => key(c) === key(b.position)) :
        !options.breakables?.some(c => key(c.position) === key(b.position) && c.kind === b.kind)) return false;
      blocked.add(key(b.position));
    }
    if (g.status !== 'running' || g.collision !== null || !['up', 'right', 'down', 'left'].includes(g.direction) ||
        !Array.isArray(g.snake) || g.snake.length < 3 || g.snake.length > 149 || !g.snake.every(c => cell(c) && !blocked.has(key(c))) ||
        g.snake.filter(c => c.raised).length > 1 || (g.previousTail !== null && !cell(g.previousTail)) ||
        ![g.serum, g.arrow, g.gateOpen].every(v => typeof v === 'boolean') ||
        !integer(g.fruitEaten) || !integer(g.growthSteps) || !integer(g.score) ||
        !timer(g.stunMs, 1500) || !timer(g.effectMs, 5000) || ![null, 'slow', 'fast'].includes(g.effect)) return false;
    if (r.exit && !g.gateOpen && g.snake.length >= r.targetLength) return false;
    let pendingGrowth = false;
    for (let i = 0; i < g.snake.length; i++) {
      const segment = g.snake[i]!;
      if (segment.raised !== undefined && typeof segment.raised !== 'boolean') return false;
      if (!i) continue;
      const previous = g.snake[i - 1]!;
      const dx = Math.abs(segment.x - previous.x), dy = Math.abs(segment.y - previous.y);
      const distance = r.wrap ? Math.min(dx, config.columns - dx) + Math.min(dy, config.rows - dy) : dx + dy;
      if (!distance) pendingGrowth = true;
      if (distance > 1 || (pendingGrowth && (distance || i < 2))) return false;
    }
    if (!Array.isArray(g.extraFood) || !Array.isArray(g.items) || !Array.isArray(g.mushrooms) || !Array.isArray(g.fruitKinds)) return false;
    const food = g.food === null ? [] : [g.food, ...g.extraFood];
    if ((!g.food && g.extraFood.length) || food.length > r.maxFood || food.length !== g.fruitKinds.length ||
        !g.fruitKinds.every(v => integer(v, 2)) || typeof g.lastFruit !== 'number' || !integer(g.lastFruit + 1, 3) ||
        g.items.length > 3 || g.items.some(i => typeof i.kind !== 'string' || !Object.hasOwn(ITEM_NAMES, i.kind)) ||
        g.mushrooms.length > 2 || g.mushrooms.some(m => !cell(m) || !food.some(c => key(c) === key(m)))) return false;
    for (const c of g.snake) blocked.add(key(c));
    for (const c of [...food, ...g.items.map(i => i.position)]) {
      if (!cell(c) || blocked.has(key(c))) return false;
      blocked.add(key(c));
    }
    return true;
  } catch { return false; }
}
