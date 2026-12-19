export type Direction = 'up' | 'down' | 'left' | 'right';
export interface Cell { readonly x: number; readonly y: number }
export interface GameConfig { readonly columns: number; readonly rows: number; readonly initialLength: number }
export type RandomSource = () => number;
export type GameMode = 'classic' | 'adventure' | 'custom';
export type ItemKind = 'clock' | 'slow' | 'double';
export type Collision = 'wall' | 'self' | 'obstacle' | 'time' | 'trapped';
export interface GameOptions {
  readonly mode?: GameMode;
  readonly obstacles?: readonly Cell[];
  readonly fruitCount?: number;
  readonly items?: boolean;
  readonly wrap?: boolean;
  readonly exit?: Cell | null;
  readonly targetLength?: number;
}
export interface GameRules {
  readonly mode: GameMode;
  readonly obstacles: readonly Cell[];
  readonly fruitCount: number;
  readonly items: boolean;
  readonly wrap: boolean;
  readonly exit: Cell | null;
  readonly targetLength: number;
}
export interface GameState {
  readonly config: GameConfig;
  readonly snake: readonly Cell[];
  readonly direction: Direction;
  readonly food: Cell | null;
  readonly extraFood: readonly Cell[];
  readonly rules: GameRules;
  readonly item: { readonly kind: ItemKind; readonly position: Cell } | null;
  readonly effect: 'slow' | 'double' | null;
  readonly effectMoves: number;
  readonly score: number;
  readonly status: 'running' | 'lost' | 'won';
  readonly collision: Collision | null;
}
export type GameEvent =
  | { readonly type: 'foodEaten'; readonly score: number }
  | { readonly type: 'gameOver'; readonly reason: Collision }
  | { readonly type: 'boardCompleted' }
  | { readonly type: 'levelCompleted' }
  | { readonly type: 'itemCollected'; readonly kind: ItemKind }
  | { readonly type: 'blocked' };
export interface StepResult { readonly state: GameState; readonly events: readonly GameEvent[] }
