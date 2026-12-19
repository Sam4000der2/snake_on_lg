import { createGame, DEFAULT_GAME_CONFIG, loseGame, step } from '../game/index.ts';
import type { Cell, Direction, GameConfig, GameEvent, GameMode, GameState, RandomSource } from '../game/index.ts';
import { createTurnBuffer, followTarget } from '../input/index.ts';
import { MOVE_INTERVALS } from '../settings/index.ts';
import type { Difficulty } from '../settings/index.ts';
import { defaultCustom, LEVELS, rulesForCustom, rulesForLevel } from '../levels/index.ts';
import type { CustomSettings } from '../levels/index.ts';

export interface RoundSetup { readonly mode: GameMode; readonly levelIndex?: number; readonly custom?: CustomSettings }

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
  readonly freezeMs: number;
}
export function createClassicSession(random: RandomSource, config: GameConfig = DEFAULT_GAME_CONFIG) {
  let game = createGame(config, random);
  let phase: PlaySnapshot['phase'] = 'idle';
  let difficulty: Difficulty = 'normal';
  let countdownMs = 0;
  let accumulatedMs = 0;
  let target: Cell | null = null;
  let mode: GameMode = 'classic';
  let levelIndex = 0;
  let remainingMs: number | null = null;
  let freezeMs = 0;
  const turns = createTurnBuffer();
  const clear = () => { accumulatedMs = 0; turns.clear(); target = null; };
  const pause = () => {
    if (phase === 'playing' || phase === 'ready') phase = 'paused';
    countdownMs = 0;
    clear();
  };
  return {
    snapshot: (): PlaySnapshot => ({
      game, phase, countdown: phase === 'ready' ? Math.ceil(countdownMs / 1000) : 0, difficulty, target,
      mode, levelIndex, levelName: mode === 'adventure' ? LEVELS[levelIndex]!.name : mode === 'custom' ? 'Dein Garten' : 'Obstgarten', remainingMs, freezeMs,
    }),
    start(nextDifficulty: Difficulty, setup: RoundSetup = { mode: 'classic' }, carryScore = 0): void {
      mode = setup.mode; levelIndex = setup.levelIndex ?? 0;
      const custom = setup.custom ?? defaultCustom();
      game = createGame(config, random, mode === 'adventure' ? rulesForLevel(levelIndex) : mode === 'custom' ? rulesForCustom(custom) : {});
      if (carryScore > 0) game = { ...game, score: carryScore };
      remainingMs = mode === 'adventure' ? LEVELS[levelIndex]!.seconds * 1000 : mode === 'custom' && custom.seconds ? custom.seconds * 1000 : null;
      freezeMs = 0;
      difficulty = nextDifficulty;
      phase = 'ready';
      countdownMs = 3000;
      clear();
    },
    pause,
    setTarget(value: Cell | null): void {
      if (value === null) { target = null; return; }
      if (phase !== 'playing' || !Number.isFinite(value.x) || !Number.isFinite(value.y)) return;
      target = { x: Math.max(0, Math.min(config.columns - 1, value.x)), y: Math.max(0, Math.min(config.rows - 1, value.y)) };
    },
    resume(): void {
      if (phase !== 'paused') return;
      phase = 'ready';
      countdownMs = 3000;
      clear();
    },
    leave(): void { phase = 'idle'; countdownMs = 0; clear(); },
    turn(direction: Direction, repeat = false): boolean {
      if (repeat || (phase !== 'playing' && phase !== 'ready')) return false;
      return turns.enqueue(direction, game.direction);
    },
    advance(elapsedMs: number): readonly GameEvent[] {
      if (!Number.isFinite(elapsedMs) || elapsedMs < 0 || elapsedMs > 250) {
        pause();
        return [];
      }
      if (phase === 'ready') {
        countdownMs = Math.max(0, countdownMs - elapsedMs);
        if (countdownMs === 0) { phase = 'playing'; accumulatedMs = 0; }
        return [];
      }
      if (phase !== 'playing') return [];
      const frozen = Math.min(freezeMs, elapsedMs);
      freezeMs -= frozen;
      if (remainingMs !== null) {
        remainingMs = Math.max(0, remainingMs - (elapsedMs - frozen));
        if (remainingMs === 0) {
          const result = loseGame(game, 'time'); game = result.state; phase = 'over'; clear(); return result.events;
        }
      }
      accumulatedMs += elapsedMs;
      const events: GameEvent[] = [];
      const interval = () => MOVE_INTERVALS[difficulty] * (game.effect === 'slow' ? 2 : 1);
      while (accumulatedMs >= interval()) {
        accumulatedMs -= interval();
        const result = step(game, target ? followTarget(game, target) : turns.take(), random);
        game = result.state;
        events.push(...result.events);
        if (result.events.some(event => event.type === 'itemCollected' && event.kind === 'clock')) freezeMs = 5000;
        if (game.status !== 'running') {
          phase = 'over';
          clear();
          break;
        }
      }
      return events;
    },
  };
}
