import { advanceEffects, createGame, DEFAULT_GAME_CONFIG, loseGame, refillFood, relativeDirection, spawnSpecial, step } from '../game/index.ts';
import type { Cell, Direction, GameConfig, GameEvent, GameMode, GameState, RandomSource } from '../game/index.ts';
import { createTurnBuffer, followTarget } from '../input/index.ts';
import type { TargetProjection } from '../input/index.ts';
import { MOVE_INTERVALS } from '../settings/index.ts';
import type { Difficulty } from '../settings/index.ts';
import { ARENAS, defaultCustom, LEVELS, rulesForCustom, rulesForLevel } from '../levels/index.ts';
import type { CustomSettings } from '../levels/index.ts';

export interface RoundSetup { readonly mode: GameMode; readonly relaxed?: boolean; readonly levelIndex?: number; readonly custom?: CustomSettings }
export interface PlaySnapshot {
  readonly game: GameState;
  readonly phase: 'idle' | 'ready' | 'playing' | 'paused' | 'over';
  readonly countdown: number;
  readonly difficulty: Difficulty;
  readonly target: Cell | null;
  readonly mode: GameMode;
  readonly levelIndex: number;
  readonly levelName: string;
  readonly remainingMs: number | null;
  readonly speedUp: boolean;
  readonly boosting: boolean;
  readonly relaxed: boolean;
  readonly cursor: Cell | null;
  readonly previous: GameState | null;
  readonly progress: number;
}
export function createClassicSession(random: RandomSource, config: GameConfig = DEFAULT_GAME_CONFIG) {
  let game = createGame(config, random), phase: PlaySnapshot['phase'] = 'idle', difficulty: Difficulty = 'normal';
  let countdownMs = 0, accumulatedMs = 0, target: Cell | null = null, mode: GameMode = 'classic', levelIndex = 0;
  let projectTarget: TargetProjection | undefined;
  let remainingMs: number | null = null, foodMs = 5000, specialMs = 0, held: Direction | null = null, boost = false, speedUp = true;
  let progress = 1, relaxed = false, previous: GameState | null = null;
  const turns = createTurnBuffer();
  const clear = () => { previous = null; progress = 1; accumulatedMs = 0; turns.clear(); target = null; projectTarget = undefined; held = null; boost = false; };
  const pause = () => { if (phase === 'playing' || phase === 'ready') phase = 'paused'; countdownMs = 0; clear(); };
  const boosting = () => speedUp && (boost || held === game.direction);
  const interval = () => MOVE_INTERVALS[difficulty] / Math.min(4, Math.pow(1.15, Math.floor(game.growthSteps / 20) + (mode === 'adventure' ? LEVELS[levelIndex]!.tier : 0))) *
    (game.effect === 'slow' ? 2 : game.effect === 'fast' || boosting() ? 0.5 : 1);
  const worldTarget = (): Cell | null => {
    const position = target && (projectTarget ? projectTarget(game, target) : target);
    return position && Number.isFinite(position.x) && Number.isFinite(position.y) ? {
      x: Math.max(0, Math.min(game.config.columns - 1, position.x)), y: Math.max(0, Math.min(game.config.rows - 1, position.y)),
    } : null;
  };
  const turn = (direction: Direction, repeat = false): boolean => {
    return !repeat && (phase === 'playing' || phase === 'ready') && turns.enqueue(direction, game.direction);
  };
  return {
    snapshot: (): PlaySnapshot => ({ game, phase, countdown: phase === 'ready' ? Math.ceil(countdownMs / 1000) : 0, difficulty, target: worldTarget(),
      mode, levelIndex, relaxed, previous, cursor: projectTarget ? target : null, progress, speedUp,
      levelName: mode === 'adventure' ? LEVELS[levelIndex]!.name : mode === 'custom' ? 'Dein Garten' : 'Obstgarten', remainingMs, boosting: boosting() }),
    start(nextDifficulty: Difficulty, setup: RoundSetup = { mode: 'classic' }, carryScore = 0): void {
      mode = setup.mode;
      relaxed = mode === 'adventure' && !!setup.relaxed; levelIndex = setup.levelIndex ?? 0;
      const custom = setup.custom ?? defaultCustom();
      const board = mode === 'adventure' ? LEVELS[levelIndex]?.config : mode === 'custom' ? ARENAS[custom.layout]?.config : config;
      if (!board) throw new RangeError('Unknown arena.');
      game = createGame(board, random, mode === 'adventure' ? rulesForLevel(levelIndex, relaxed) : mode === 'custom' ? rulesForCustom(custom) : {});
      if (carryScore > 0) game = { ...game, score: carryScore };
      remainingMs = relaxed ? null : mode === 'adventure' ? LEVELS[levelIndex]!.seconds * 1000 : mode === 'custom' && custom.seconds ? custom.seconds * 1000 : null;
      foodMs = 5000; specialMs = 0; difficulty = relaxed ? 'easy' : nextDifficulty; phase = 'ready'; countdownMs = 3000; clear();
    },
    pause,
    setSpeedUp(value: boolean): void { speedUp = value; },
    hold(value: Direction | null): void { held = value; },
    boost(value: boolean): void { boost = value; },
    setTarget(value: Cell | null, project?: TargetProjection): void {
      if (value === null) { target = null; projectTarget = undefined; return; }
      if (phase !== 'playing' || !Number.isFinite(value.x) || !Number.isFinite(value.y)) return;
      target = { ...value }; projectTarget = project;
    },
    resume(): void { if (phase !== 'paused') return; phase = 'ready'; countdownMs = 3000; clear(); },
    leave(): void { phase = 'idle'; countdownMs = 0; clear(); },
    turn,
    turnRelative(offset: -1 | 1, repeat = false): boolean {
      return turn(relativeDirection(turns.pending().at(-1) ?? game.direction, offset), repeat);
    },
    advance(elapsedMs: number): readonly GameEvent[] {
      if (!Number.isFinite(elapsedMs) || elapsedMs < 0 || elapsedMs > 250) { pause(); return []; }
      if (phase === 'ready') { countdownMs = Math.max(0, countdownMs - elapsedMs); if (!countdownMs) { phase = 'playing'; accumulatedMs = 0; } return []; }
      if (phase !== 'playing') return [];
      if (remainingMs !== null) {
        remainingMs = Math.max(0, remainingMs - elapsedMs);
        if (!remainingMs) { const result = loseGame(game, 'time'); game = result.state; phase = 'over'; clear(); return result.events; }
      }
      const active = Math.max(0, elapsedMs - game.stunMs);
      game = advanceEffects(game, elapsedMs);
      if (!game.stunMs) accumulatedMs += active;
      if (game.rules.maxFood > 1) {
        foodMs -= elapsedMs;
        if (foodMs <= 0) { game = refillFood(game, random); foodMs = (game.food ? 1 : 0) + game.extraFood.length < game.rules.fruitCount ? 2500 : 5000; }
      }
      specialMs -= elapsedMs;
      if (game.rules.items && game.snake.length >= (mode === 'adventure' ? LEVELS[levelIndex]!.specialLength : 11) && specialMs <= 0) {
        game = spawnSpecial(game, random);
        const value = random(); if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError('Invalid random source.');
        specialMs = 5000 + Math.floor(value * 5000);
      }
      const events: GameEvent[] = [];
      while (accumulatedMs >= interval() && !game.stunMs) {
        accumulatedMs -= interval();
        const currentTarget = worldTarget();
        const result = step(game, currentTarget ? followTarget(game, currentTarget) : turns.take(), random);
        progress = 0;
        previous = result.state.stunMs || game.snake === result.state.snake ? null : game;
        game = result.state; events.push(...result.events);
        // Timed objectives must not be capped by the periodic Plenty/Eden refill.
        if (mode === 'custom' && remainingMs !== null && game.rules.goal !== 'endless' &&
            game.rules.maxFood > 1 && (game.food ? 1 : 0) + game.extraFood.length < game.rules.fruitCount) {
          game = refillFood(game, random, false);
        }
        if (result.events.some(e => e.type === 'blocked' || (e.type === 'itemCollected' && e.kind === 'twister')) || game.snake[0]?.raised) turns.clear();
        if (game.stunMs) accumulatedMs = 0;
        if (game.status !== 'running') { phase = 'over'; clear(); break; }
      }
      // Holding and releasing boost may change the interval mid-step. Never slide backwards.
      progress = previous ? Math.max(progress, Math.min(1, accumulatedMs / interval())) : 1;
      return events;
    },
  };
}
