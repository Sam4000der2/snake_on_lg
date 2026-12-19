import { isOpposite } from '../game/index.ts';
import type { Direction } from '../game/index.ts';

export function createTurnBuffer() {
  const queue: Direction[] = [];
  return {
    enqueue(direction: Direction, currentDirection: Direction): boolean {
      const previous = queue.at(-1) ?? currentDirection;
      if (queue.length >= 2 || direction === previous || isOpposite(previous, direction)) return false;
      queue.push(direction);
      return true;
    },
    take(): Direction | null { return queue.shift() ?? null; },
    clear(): void { queue.length = 0; },
    pending: (): readonly Direction[] => [...queue],
  };
}
