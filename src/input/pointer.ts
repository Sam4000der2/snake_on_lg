import type { Cell, Direction } from '../game/index.ts';
import { POINTER_THRESHOLDS } from '../settings/index.ts';
import type { PointerSensitivity } from '../settings/index.ts';

export interface PointerSample {
  readonly x: number;
  readonly y: number;
  readonly at: number;
}
export function createPointerSteering() {
  let previous: PointerSample | undefined;
  let previousSensitivity: PointerSensitivity | undefined;
  let accumulatedX = 0;
  let accumulatedY = 0;
  const clear = () => { previous = undefined; accumulatedX = 0; accumulatedY = 0; };
  return {
    clear,
    move(sample: PointerSample, sensitivity: PointerSensitivity): Direction | null {
      if (![sample.x, sample.y, sample.at].every(Number.isFinite)) { clear(); return null; }
      if (sensitivity !== previousSensitivity) { clear(); previousSensitivity = sensitivity; }
      const before = previous;
      previous = sample;
      if (!before || sample.at - before.at > 250 || sample.at < before.at) {
        accumulatedX = 0; accumulatedY = 0;
        return null;
      }
      accumulatedX += sample.x - before.x;
      accumulatedY += sample.y - before.y;
      const x = Math.abs(accumulatedX), y = Math.abs(accumulatedY);
      const threshold = POINTER_THRESHOLDS[sensitivity];
      let direction: Direction | null = null;
      if (x >= threshold && x > y * 1.2) direction = accumulatedX > 0 ? 'right' : 'left';
      else if (y >= threshold && y > x * 1.2) direction = accumulatedY > 0 ? 'down' : 'up';
      if (direction) { accumulatedX = 0; accumulatedY = 0; }
      else if (Math.max(x, y) >= threshold) { accumulatedX = 0; accumulatedY = 0; }
      return direction;
    },
  };
}

export interface PointerOptions {
  readonly follow?: boolean;
  readonly enabled: boolean;
  readonly sensitivity: PointerSensitivity;
}
export function attachPointer(
  canvas: HTMLCanvasElement,
  options: () => PointerOptions,
  turn: (direction: Direction) => void,
  now: () => number,
  target?: (position: Cell | null) => void,
) {
  const steering = createPointerSteering();
  let activeKey = '';
  const sync = () => {
    const current = options();
    const key = String(current.enabled) + ':' + current.sensitivity + ':' + current.follow;
    if (key !== activeKey) { steering.clear(); target?.(null); activeKey = key; }
    return current;
  };
  const clear = () => { steering.clear(); target?.(null); };
  const move = (event: MouseEvent) => {
    const current = sync();
    const rect = canvas.getBoundingClientRect();
    if (!current.enabled || rect.width <= 0 || rect.height <= 0 ||
        event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) {
      clear(); return;
    }
    if (current.follow) {
      target?.({ x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height });
      return;
    }
    const direction = steering.move({
      x: (event.clientX - rect.left) * canvas.width / rect.width,
      y: (event.clientY - rect.top) * canvas.height / rect.height,
      at: now(),
    }, current.sensitivity);
    if (direction) turn(direction);
  };
  canvas.addEventListener('mousemove', move);
  canvas.addEventListener('mouseenter', clear);
  canvas.addEventListener('mouseleave', clear);
  return {
    clear,
    sync,
    dispose(): void {
      canvas.removeEventListener('mousemove', move);
      canvas.removeEventListener('mouseenter', clear);
      canvas.removeEventListener('mouseleave', clear);
      clear();
    },
  };
}
