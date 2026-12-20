import type { Cell, GameState } from '../game/index.ts';
import type { CameraMode } from '../settings/index.ts';
export function boardLayout(columns: number, rows: number, width: number, height: number) {
  const size = Math.min(width / columns, height / rows);
  return { size, x: (width - columns * size) / 2, y: (height - rows * size) / 2, width: columns * size, height: rows * size };
}
const heading = { right: 0, down: 1, left: 2, up: 3 };
const focal = 0.5 / Math.tan(Math.PI / 6);
export function createCamera(state: GameState, mode: CameraMode, width: number, height: number,
  previous: GameState | null = null, progress = 1) {
  const t = Math.min(1, Math.max(0, progress));
  const eased = t * t * (3 - 2 * t);
  const from = heading[previous?.direction ?? state.direction];
  const turn = (heading[state.direction] - from + 6) % 4 - 2;
  const angle = (from + turn * eased) * Math.PI / 2;
  const forward = { x: Math.cos(angle), y: Math.sin(angle) };
  const segment = (index: number) => {
    const end = state.snake[index]!, start = previous?.snake[index];
    if (!start || Math.abs(end.x - start.x) + Math.abs(end.y - start.y) > 1) return end;
    return { ...end, x: start.x + t * (end.x - start.x), y: start.y + t * (end.y - start.y) };
  };
  const head = segment(0), right = { x: -forward.y, y: forward.x };
  const first = mode === 'first', pitch = first ? 0.26 : 55 * Math.PI / 180;
  const sin = Math.sin(pitch), cos = Math.cos(pitch);
  const back = first ? 0.2 : 5.5 * cos - 1.25, elevation = first ? 0.92 : 5.5 * sin;
  const eye = { x: head.x + 0.5 - forward.x * back, y: head.y + 0.5 - forward.y * back };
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
