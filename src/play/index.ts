import { contactFraction, advanceEffects, createGame, DEFAULT_GAME_CONFIG, loseGame, refillFood, relativeDirection, spawnSpecial, step } from '../game/index.ts';
import type { Cell, Direction, GameConfig, GameEvent, GameMode, GameState, RandomSource } from '../game/index.ts';
import { createTurnBuffer, followTarget } from '../input/index.ts';
import type { TargetProjection } from '../input/index.ts';
import { intervalFor, gateBonus } from './tempo.ts';
export { baseMs } from './tempo.ts';
import type { Checkpoint } from './checkpoint.ts';
export type { Checkpoint } from './checkpoint.ts';
export { validCheckpoint } from './checkpoint.ts';
import type { Difficulty } from '../settings/index.ts';
import { classicConfig, classicOptions, referenceRules, ARENAS, defaultCustom, LEVELS, rulesForCustom, rulesForLevel } from '../levels/index.ts';
import type { CustomSettings } from '../levels/index.ts';

export interface RoundSetup { readonly reference?: boolean; readonly boosts?: number; readonly mode: GameMode; readonly relaxed?: boolean; readonly levelIndex?: number; readonly custom?: CustomSettings }
export interface PlaySnapshot {
  readonly reference: boolean;
  readonly custom: CustomSettings;
  readonly boosts: number;
  readonly stepMs: number;
  readonly bonus: number;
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
  let countdownMs = 0, movement = 0, target: Cell | null = null, mode: GameMode = 'classic', levelIndex = 0;
  let projectTarget: TargetProjection | undefined;
  let remainingMs: number | null = null, foodMs = 5000, specialMs = 0, held: Direction | null = null, boost = false, speedUp = true;
  let progress = 1, relaxed = false, previous: GameState | null = null;
  let reference = false, specialReady = false, boosts = 0, growthLeft = 20, heldMs = 0, bonus = 0;
  let custom = defaultCustom();
  const turns = createTurnBuffer();
  const clear = () => { previous = null; progress = 1; movement = 0; turns.clear(); target = null; projectTarget = undefined; held = null; heldMs = 0; boost = false; };
  const pause = () => { if (phase === 'playing' || phase === 'ready') phase = 'paused'; countdownMs = 0; clear(); };
  const boosting = () => speedUp && (!reference || (!game.effect && mode !== 'classic')) &&
    (boost || (held === game.direction && (!reference || heldMs > 300)));
  const interval = () => intervalFor(game, difficulty, boosts, boosting(), reference);
  const countdown = () => reference && !relaxed ? (mode === 'classic' ? 2250 : 3250) : 3000;
  const worldTarget = (): Cell | null => {
    const position = target && (projectTarget ? projectTarget(game, target) : target);
    return position && Number.isFinite(position.x) && Number.isFinite(position.y) ? {
      x: Math.max(0, Math.min(game.config.columns - 1, position.x)), y: Math.max(0, Math.min(game.config.rows - 1, position.y)),
    } : null;
  };
  const turn = (direction: Direction, repeat = false): boolean => {
    return !repeat && (!reference || !turns.pending().length) && (phase === 'playing' || phase === 'ready') && turns.enqueue(direction, game.direction);
  };
  return {
    snapshot: (): PlaySnapshot => ({ game, phase, boosts, custom, reference, bonus, stepMs: interval(), countdown: phase === 'ready' ? Math.min(3, Math.ceil(countdownMs / 1000)) : 0, difficulty, target: worldTarget(),
      mode, levelIndex, relaxed, previous, cursor: projectTarget ? target : null, progress, speedUp,
      levelName: mode === 'adventure' ? LEVELS[levelIndex]!.name : mode === 'custom' ? 'Dein Garten' : 'Obstgarten', remainingMs, boosting: boosting() }),
    start(nextDifficulty: Difficulty, setup: RoundSetup = { mode: 'classic' }, carryScore = 0): void {
      mode = setup.mode;
      relaxed = mode === 'adventure' && !!setup.relaxed; levelIndex = setup.levelIndex ?? 0;
      reference = !!setup.reference;
      custom = setup.custom ?? defaultCustom();
      specialReady = false;
      boosts = setup.boosts ?? (mode === 'adventure' ? LEVELS[levelIndex]?.tier ?? 0 : 0);
      growthLeft = 20; bonus = 0;
      const board = mode === 'adventure' ? LEVELS[levelIndex]?.config : mode === 'custom' ? ARENAS[custom.layout]?.config : reference ? classicConfig : config;
      if (!board) throw new RangeError('Unknown arena.');
      const options = reference && !relaxed ? (mode === 'classic' ? classicOptions :
        mode === 'adventure' ? referenceRules(levelIndex, random) : referenceRules(custom.layout, random, custom)) :
        mode === 'adventure' ? rulesForLevel(levelIndex, relaxed) : mode === 'custom' ? rulesForCustom(custom) : {};
      game = createGame(board, random, options);
      if (carryScore > 0) game = { ...game, score: carryScore };
      remainingMs = relaxed ? null : mode === 'adventure' ? LEVELS[levelIndex]!.seconds * 1000 : mode === 'custom' && custom.seconds ? custom.seconds * 1000 : null;
      foodMs = 5000; specialMs = 0; difficulty = relaxed ? 'easy' : nextDifficulty; phase = 'ready'; countdownMs = countdown(); clear();
    },
    checkpoint(): Checkpoint {
      return { mode, levelIndex, relaxed, reference, custom, speedUp, difficulty, game, remainingMs,
        foodMs, specialMs, specialReady, boosts, growthLeft };
    },
    restore(data: Checkpoint): void {
      ({ mode, levelIndex, relaxed, reference, custom, speedUp, difficulty, game, remainingMs,
        foodMs, specialMs, specialReady, boosts, growthLeft } = data);
      bonus = 0; phase = 'ready'; countdownMs = countdown(); clear();
    },
    grow(): void {
      if (phase !== 'paused' || game.snake.length >= 149) return;
      const { x, y } = game.snake.at(-1)!;
      const snake = [...game.snake, { x, y }];
      game = { ...game, snake, score: game.score + 5, gateOpen: game.gateOpen || snake.length >= game.rules.targetLength };
    },
    pause,
    setSpeedUp(value: boolean): void { speedUp = value; },
    hold(value: Direction | null): void { if (held !== value) heldMs = 0; held = value; },
    boost(value: boolean): void { boost = value; },
    setTarget(value: Cell | null, project?: TargetProjection): void {
      if (value === null) { target = null; projectTarget = undefined; return; }
      if (phase !== 'playing' || !Number.isFinite(value.x) || !Number.isFinite(value.y)) return;
      target = { ...value }; projectTarget = project;
    },
    resume(): void { if (phase !== 'paused') return; phase = 'ready'; countdownMs = countdown(); clear(); },
    leave(): void { phase = 'idle'; countdownMs = 0; clear(); },
    turn,
    turnRelative(offset: -1 | 1, repeat = false): boolean {
      return turn(relativeDirection(turns.pending().at(-1) ?? game.direction, offset), repeat);
    },
    advance(elapsedMs: number): readonly GameEvent[] {
      if (!Number.isFinite(elapsedMs) || elapsedMs < 0 || elapsedMs > 250) { pause(); return []; }
      if (phase === 'ready') { countdownMs = Math.max(0, countdownMs - elapsedMs); if (!countdownMs) { phase = 'playing'; movement = 0; progress = 0; } return []; }
      if (phase !== 'playing') return [];
      if (remainingMs !== null) {
        remainingMs = Math.max(0, remainingMs - elapsedMs);
        if (!remainingMs && (!reference || game.stunMs <= elapsedMs)) { const result = loseGame(game, 'time'); game = result.state; phase = 'over'; clear(); return result.events; }
      }
      const wasStunned = game.stunMs > 0;
      const previousInterval = interval();
      const untilBoost = held ? Math.max(0, 300 - heldMs) : 0;
      if (held) heldMs += elapsedMs;
      const active = Math.max(0, elapsedMs - game.stunMs);
      game = advanceEffects(game, elapsedMs);
      if (wasStunned && !game.stunMs && game.rules.reference && !game.snake[0]?.raised) {
        const pending = turns.take();
        if (pending) game = { ...game, direction: pending };
      }
      // Reference motion stores distance in cells, so releasing boost never moves the head backwards.
      const normal = Math.min(active, Math.max(0, untilBoost - (elapsedMs - active)));
      movement += game.rules.reference ? normal / previousInterval + (active - normal) / interval() : active;
      const events: GameEvent[] = [];
      const foodCount = () => (game.food ? 1 : 0) + game.extraFood.length;
      const timed = mode === 'custom' && remainingMs !== null && game.rules.goal !== 'endless';
      if (game.rules.maxFood > 1 && (!reference || foodCount() < game.rules.maxFood)) {
        const old = game;
        foodMs -= reference ? active : elapsedMs;
        if (foodMs <= 0) { game = refillFood(game, random); foodMs = (game.food ? 1 : 0) + game.extraFood.length < game.rules.fruitCount ? 2500 : 5000; }
        if (game !== old) events.push({ type: 'spawn' });
      } else if (reference && !game.food) game = refillFood(game, random);
      const threshold = mode === 'adventure' ? LEVELS[levelIndex]!.specialLength :
        reference ? ARENAS[custom.layout]!.specialLength : 11;
      specialReady = game.snake.length >= threshold || (reference && specialReady);
      specialMs = Math.max(0, specialMs - elapsedMs);
      if (game.rules.items && specialReady && specialMs <= 0) {
        const old = game;
        game = spawnSpecial(game, random);
        if (game !== old) events.push({ type: 'spawn' });
        const value = random(); if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError('Invalid random source.');
        specialMs = 5000 + Math.floor(value * 5000);
      }
      while (!game.stunMs) {
        const continuous = game.rules.reference && !target;
        const stride = game.rules.reference ? 1 : interval();
        const fraction = continuous ? contactFraction(game) : 1;
        if (movement + 1e-10 < stride * fraction) break;
        movement = Math.max(0, movement - stride * fraction);
        const currentTarget = worldTarget();
        const before = game;
        const pending = currentTarget ? followTarget(game, currentTarget) : turns.take();
        const result = step(game, continuous ? null : pending, random);
        progress = 0;
        previous = result.state.stunMs || game.snake === result.state.snake ? null : game;
        game = result.state; events.push(...result.events);
        if (continuous && pending && !game.snake[0]?.raised && !game.stunMs && game.status === 'running')
          game = { ...game, direction: pending };
        const gained = game.growthSteps - before.growthSteps;
        growthLeft -= gained;
        if (growthLeft <= 0) {
          boosts++; growthLeft = reference ? 20 : growthLeft + 20;
          if (reference && game.effect) game = { ...game, effect: null, effectMs: 0 };
        }
        if (reference && mode === 'custom' && game.rules.maxFood > 1 && result.events.some(e => e.type === 'foodEaten' || e.type === 'mushroom')) {
          foodMs = foodCount() < game.rules.fruitCount ? 2500 : 5000;
        }
        if (!before.gateOpen && game.gateOpen && game.rules.exit) events.push({ type: 'gateOpened' });
        if (reference && result.events.some(e => e.type === 'destroyed') && game.items.length > before.items.length)
          specialMs = 5000 + Math.floor(random() * 5000);
        if (game.rules.reference && game.rules.mode === 'adventure' && game.status === 'won') {
          bonus = gateBonus(game, remainingMs ?? 0);
          game = { ...game, score: game.score + bonus };
        }
        // Timed objectives must not be capped by the periodic Plenty/Eden refill.
        if (timed &&
            game.rules.maxFood > 1 && (game.food ? 1 : 0) + game.extraFood.length < game.rules.fruitCount) {
          game = refillFood(game, random, false);
        }
        if (result.events.some(e => e.type === 'blocked' || (e.type === 'itemCollected' && e.kind === 'twister')) || game.snake[0]?.raised) turns.clear();
        if (game.stunMs) movement = 0;
        if (game.status !== 'running') { phase = 'over'; clear(); break; }
      }
      // Holding and releasing boost may change the interval mid-step. Never slide backwards.
      progress = game.rules.reference ? Math.min(1, movement) :
        previous ? Math.max(progress, Math.min(1, movement / interval())) : 1;
      return events;
    },
  };
}
