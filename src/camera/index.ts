import type { Cell, GameState } from '../game/index.ts';
import type { CameraMode } from '../settings/index.ts';
export function boardLayout(columns: number, rows: number, width: number, height: number) {
  const size = Math.min(width / columns, height / rows);
  return { size, x: (width - columns * size) / 2, y: (height - rows * size) / 2, width: columns * size, height: rows * size };
}
export function createCamera(state: GameState, mode: CameraMode, width: number, height: number) {
  const head = state.snake[0]!, forward = { up: { x: 0, y: -1 }, right: { x: 1, y: 0 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 } }[state.direction];
  const right = { x: -forward.y, y: forward.x }, back = mode === 'first' ? 0.3 : 7, elevation = mode === 'first' ? 1.1 : 6;
  const pitch = mode === 'first' ? 0.3 : 0.63, sin = Math.sin(pitch), cos = Math.cos(pitch);
  const eye = { x: head.x + 0.5 - forward.x * back, y: head.y + 0.5 - forward.y * back };
  return {
    project(cell: Cell, z = 0) {
      const x = cell.x + 0.5 - eye.x, y = cell.y + 0.5 - eye.y;
      const f = x * forward.x + y * forward.y, r = x * right.x + y * right.y;
      const depth = f * cos + (elevation - z) * sin;
      if (depth < 0.2) return null;
      const scale = height * 0.8 / depth;
      return { x: width / 2 + r * scale, y: height * 0.4 + ((elevation - z) * cos - f * sin) * scale, scale, depth };
    },
    target(position: Cell): Cell | null {
      const v = (position.y - 0.4) / 0.8, denominator = v * cos + sin;
      if (denominator < 0.02) return null;
      const f = elevation * (cos - v * sin) / denominator;
      const depth = f * cos + elevation * sin;
      if (depth < 0.2) return null;
      const r = (position.x - 0.5) * width / height / 0.8 * depth;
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
