import { destination } from '../game/index.ts';
import type { Cell, GameState } from '../game/index.ts';
import type { CameraMode } from '../settings/index.ts';
export function boardLayout(columns: number, rows: number, width: number, height: number) {
  const size = Math.min(width / columns, height / rows);
  return { size, x: (width - columns * size) / 2, y: (height - rows * size) / 2, width: columns * size, height: rows * size };
}
const heading = { right: 0, down: 1, left: 2, up: 3 };
const focal = 0.5 / Math.tan(Math.PI / 6);
// The eye and the aim settle independently. Reset after a teleport or a change of view.
interface Pose { eye: Cell; aim: Cell }
export function createTracker() {
  let pose: Pose | undefined;
  let last: Cell | undefined;
  let view: CameraMode | undefined;
  const blend = (a: Cell, b: Cell, t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  return {
    reset() { pose = undefined; },
    update(mode: CameraMode, head: Cell, wanted: Pose, elapsed: number, speed: number) {
      if (!pose || !last || mode !== view || Math.hypot(last.x - head.x, last.y - head.y) > 2) pose = wanted;
      else {
        const eye = blend(pose.eye, wanted.eye, 1 - Math.exp(-elapsed / (mode === 'fixed' ? 85 : 65)));
        const aim = blend(pose.aim, wanted.aim, 1 - Math.exp(-elapsed / (35 + 8 / speed)));
        pose = { eye, aim };
      }
      last = head; view = mode;
      return pose;
    },
  };
}
export function createCamera(state: GameState, mode: CameraMode, width: number, height: number,
  previous: GameState | null = null, progress = 1, tracker?: ReturnType<typeof createTracker>, elapsed = 0, speed = 1, continuous = false) {
  const t = Math.min(1, Math.max(0, progress));
  const eased = t * t * (3 - 2 * t);
  const from = heading[previous?.direction ?? state.direction];
  const turn = (heading[state.direction] - from + 6) % 4 - 2;
  const angle = mode === 'fixed' ? -Math.PI / 2 : (from + turn * eased) * Math.PI / 2;
  let forward = { x: Math.cos(angle), y: Math.sin(angle) };
  const segment = (index: number): GameState['snake'][number] => {
    const start = continuous ? state.snake[index] : previous?.snake[index];
    const end = continuous ? (index ? state.snake[index - 1]! : destination(state, state.direction)) : state.snake[index]!;
    if (!start || Math.abs(end.x - start.x) + Math.abs(end.y - start.y) > 1) return continuous && start ? start : end;
    return { ...end, x: start.x + t * (end.x - start.x), y: start.y + t * (end.y - start.y) };
  };
  const head = segment(0), first = mode === 'first';
  let pitch = (first ? 2 : 55) * Math.PI / 180;
  const look = mode === 'fixed' ? 0 : 1.25;
  const back = first ? 0.2 : 5.5 * Math.cos(pitch) - look, elevation = first ? 0.8 : 5.5 * Math.sin(pitch);
  let eye = { x: head.x + 0.5 - forward.x * back, y: head.y + 0.5 - forward.y * back };
  if (tracker && !first) {
    const aim = { x: head.x + 0.5 + forward.x * look, y: head.y + 0.5 + forward.y * look };
    const pose = tracker.update(mode, head, { eye, aim }, elapsed, speed);
    eye = pose.eye;
    const dx = pose.aim.x - eye.x, dy = pose.aim.y - eye.y, distance = Math.hypot(dx, dy);
    if (distance > 0.001) {
      forward = { x: dx / distance, y: dy / distance };
      pitch = Math.atan2(elevation, distance);
    }
  }
  const right = { x: -forward.y, y: forward.x };
  const sin = Math.sin(pitch), cos = Math.cos(pitch);
  return {
    segment,
    project(cell: Cell, z = 0) {
      const x = cell.x + 0.5 - eye.x, y = cell.y + 0.5 - eye.y;
      const f = x * forward.x + y * forward.y, r = x * right.x + y * right.y;
      const depth = f * cos + (elevation - z) * sin;
      if (depth < 0.2) return null;
      const scale = height * focal / depth;
      return { x: width / 2 + r * scale, y: height * 0.5 + ((elevation - z) * cos - f * sin) * scale, scale, depth };
    },
    target(position: Cell): Cell | null {
      const v = (position.y - 0.5) / focal, denominator = v * cos + sin;
      if (denominator < 0.02) return null;
      const f = elevation * (cos - v * sin) / denominator;
      const depth = f * cos + elevation * sin;
      if (depth < 0.2) return null;
      const r = (position.x - 0.5) * width / height / focal * depth;
      return { x: eye.x + forward.x * f + right.x * r - 0.5, y: eye.y + forward.y * f + right.y * r - 0.5 };
    },
  };
}
export function screenTarget(state: GameState, mode: CameraMode, position: Cell | null, width: number, height: number): Cell | null {
  if (!position) return null;
  if (mode !== 'top') return createCamera(state, mode, width, height).target(position);
  const layout = boardLayout(state.config.columns, state.config.rows, width, height);
  const x = (position.x * width - layout.x) / layout.size, y = (position.y * height - layout.y) / layout.size;
  return x < 0 || y < 0 || x >= state.config.columns || y >= state.config.rows ? null : { x: x - 0.5, y: y - 0.5 };
}
