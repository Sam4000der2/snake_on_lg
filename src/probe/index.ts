export type Direction = 'up' | 'down' | 'left' | 'right';
export interface Cell { readonly x: number; readonly y: number }
export interface ProbeState {
  readonly direction: Direction;
  readonly trail: readonly Cell[];
}
export const PROBE_COLUMNS = 30;
export const PROBE_ROWS = 18;
export const PROBE_INTERVAL_MS = 180;

export function createProbe(): ProbeState {
  return {
    direction: 'right',
    trail: Array.from({ length: 8 }, (_, index) => ({ x: 12 - index, y: 9 })),
  };
}

// A wrapping motion probe, deliberately without Snake collision or scoring rules.
export function stepProbe(state: ProbeState): ProbeState {
  const head = state.trail[0];
  if (!head) throw new Error('Die Bewegungsprobe benötigt einen Kopf.');
  const dx = state.direction === 'right' ? 1 : state.direction === 'left' ? -1 : 0;
  const dy = state.direction === 'down' ? 1 : state.direction === 'up' ? -1 : 0;
  return {
    direction: state.direction,
    trail: [
      {
        x: (head.x + dx + PROBE_COLUMNS) % PROBE_COLUMNS,
        y: (head.y + dy + PROBE_ROWS) % PROBE_ROWS,
      },
      ...state.trail.slice(0, -1),
    ],
  };
}
