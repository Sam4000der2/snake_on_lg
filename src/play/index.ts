import { createGame, DEFAULT_GAME_CONFIG, step } from '../game/index.ts';
import type { Direction, GameConfig, GameEvent, GameState, RandomSource } from '../game/index.ts';
import { createTurnBuffer } from '../input/index.ts';
import { MOVE_INTERVALS } from '../settings/index.ts';
import type { Difficulty } from '../settings/index.ts';

export interface PlaySnapshot {
  readonly game: GameState;
  readonly phase: 'idle' | 'ready' | 'playing' | 'paused' | 'over';
  readonly countdown: number;
  readonly difficulty: Difficulty;
}
export function createClassicSession(random: RandomSource, config: GameConfig = DEFAULT_GAME_CONFIG) {
  let game = createGame(config, random);
  let phase: PlaySnapshot['phase'] = 'idle';
  let difficulty: Difficulty = 'normal';
  let countdownMs = 0;
  let accumulatedMs = 0;
  const turns = createTurnBuffer();
  const clear = () => { accumulatedMs = 0; turns.clear(); };
  const pause = () => {
    if (phase === 'playing' || phase === 'ready') phase = 'paused';
    countdownMs = 0;
    clear();
  };
  return {
    snapshot: (): PlaySnapshot => ({
      game, phase, countdown: phase === 'ready' ? Math.ceil(countdownMs / 1000) : 0, difficulty,
    }),
    start(nextDifficulty: Difficulty): void {
      game = createGame(config, random);
      difficulty = nextDifficulty;
      phase = 'ready';
      countdownMs = 3000;
      clear();
    },
    pause,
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
      accumulatedMs += elapsedMs;
      const events: GameEvent[] = [];
      while (accumulatedMs >= MOVE_INTERVALS[difficulty]) {
        accumulatedMs -= MOVE_INTERVALS[difficulty];
        const result = step(game, turns.take(), random);
        game = result.state;
        events.push(...result.events);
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
