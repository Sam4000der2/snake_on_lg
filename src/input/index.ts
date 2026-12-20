import type { Cell, Direction, GameState } from '../game/index.ts';
export { followTarget } from './follow.ts';
export { createTurnBuffer } from './turn-buffer.ts';
export { createPointerSteering, attachPointer } from './pointer.ts';

export type TargetProjection = (game: GameState, position: Cell) => Cell | null;
export type InputAction =
  | { readonly kind: 'target'; readonly position: Cell | null; readonly project?: TargetProjection }
  | { readonly kind: 'direction'; readonly direction: Direction; readonly repeat?: boolean; readonly source?: 'pointer' }
  | { readonly kind: 'hold'; readonly direction: Direction | null }
  | { readonly kind: 'confirm' }
  | { readonly kind: 'back' };
export interface KeyData {
  readonly key: string;
  readonly keyCode: number;
  readonly repeat: boolean;
}
export function normalizeKey(event: Pick<KeyData, 'key' | 'keyCode'>): InputAction | null {
  const names: Record<string, InputAction> = {
    ArrowUp: { kind: 'direction', direction: 'up' },
    ArrowDown: { kind: 'direction', direction: 'down' },
    ArrowLeft: { kind: 'direction', direction: 'left' },
    ArrowRight: { kind: 'direction', direction: 'right' },
    Enter: { kind: 'confirm' },
    Escape: { kind: 'back' },
    BrowserBack: { kind: 'back' },
  };
  const codes: Record<number, InputAction> = {
    37: { kind: 'direction', direction: 'left' },
    38: { kind: 'direction', direction: 'up' },
    39: { kind: 'direction', direction: 'right' },
    40: { kind: 'direction', direction: 'down' },
    13: { kind: 'confirm' },
    27: { kind: 'back' },
    461: { kind: 'back' },
  };
  const named = Object.hasOwn(names, event.key) ? names[event.key] : undefined;
  return named ?? codes[event.keyCode] ?? null;
}
export function createInputGate() {
  const held = new Set<string>();
  let lastConfirmEventAt = -Infinity;
  const token = (action: InputAction) => action.kind === 'direction' ? action.direction : action.kind;
  return {
    keyDown(event: KeyData, at: number): InputAction | null {
      const action = normalizeKey(event);
      if (!action) return null;
      const key = token(action);
      const repeated = event.repeat || held.has(key);
      held.add(key);
      if (repeated && action.kind !== 'direction') return null;
      if (action.kind === 'confirm') lastConfirmEventAt = at;
      return action.kind === 'direction' && repeated ? { ...action, repeat: true } : action;
    },
    keyUp(event: KeyData, at: number): void {
      const action = normalizeKey(event);
      if (!action) return;
      held.delete(token(action));
      if (action.kind === 'confirm') lastConfirmEventAt = at;
    },
    clear(at: number): void {
      if (held.has('confirm')) lastConfirmEventAt = at;
      held.clear();
    },
    shouldIgnoreClick(at: number): boolean {
      return held.has('confirm') || at - lastConfirmEventAt < 400;
    },
  };
}

export function attachInput(
  target: Document,
  handlers: {
    action(action: InputAction): void;
    trace(text: string): void;
  },
  now: () => number,
) {
  const gate = createInputGate();
  const onKey = (event: KeyboardEvent, phase: 'down' | 'up') => {
    handlers.trace(
      phase + ' · key=' + event.key.slice(0, 40) +
      ' · code=' + event.keyCode + ' · repeat=' + event.repeat,
    );
    if (!normalizeKey(event)) return;
    event.preventDefault();
    if (phase === 'up') { gate.keyUp(event, now()); const action = normalizeKey(event); if (action?.kind === 'direction') handlers.action({ kind: 'hold', direction: null }); }
    else {
      const action = gate.keyDown(event, now());
      if (action) { handlers.action(action); if (action.kind === 'direction') handlers.action({ kind: 'hold', direction: action.direction }); }
    }
  };
  const down = (event: KeyboardEvent) => onKey(event, 'down');
  const up = (event: KeyboardEvent) => onKey(event, 'up');
  target.addEventListener('keydown', down);
  target.addEventListener('keyup', up);
  return {
    clear: () => gate.clear(now()),
    shouldIgnoreClick: () => gate.shouldIgnoreClick(now()),
    dispose(): void {
      target.removeEventListener('keydown', down);
      target.removeEventListener('keyup', up);
      gate.clear(now());
    },
  };
}
