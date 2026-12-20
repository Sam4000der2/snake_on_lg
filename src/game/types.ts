export type Direction = 'up' | 'down' | 'left' | 'right';
export interface Cell { readonly x: number; readonly y: number }
export interface Segment extends Cell { readonly raised?: boolean }
export interface GameConfig { readonly columns: number; readonly rows: number; readonly initialLength: number }
export type RandomSource = () => number;
export type GameMode = 'classic' | 'adventure' | 'custom';
export type ItemKind = 'slow' | 'fast' | 'serum' | 'twister' | 'arrow' | 'diet';
export type Collision = 'wall' | 'self' | 'obstacle' | 'time' | 'trapped';
export interface Breakable { readonly position: Cell; readonly kind: 'stone' | 'crate' }
export interface PlacedItem { readonly kind: ItemKind; readonly position: Cell }
export type Goal = 'endless' | 'fruit' | 'length' | 'score' | 'gate';
export interface GameOptions {
  readonly reference?: boolean;
  readonly start?: Cell;
  readonly startingFood?: readonly Cell[];
  readonly cutOnBite?: boolean;
  readonly stunOnWall?: boolean;
  readonly goal?: Goal;
  readonly goalValue?: number;
  readonly mode?: GameMode;
  readonly obstacles?: readonly Cell[];
  readonly breakables?: readonly Breakable[];
  readonly fruitCount?: number;
  readonly maxFood?: number;
  readonly growth?: 'classic' | 'random';
  readonly items?: boolean;
  readonly wrap?: boolean;
  readonly exit?: Cell | null;
  readonly targetLength?: number;
}
export interface GameRules {
  readonly reference: boolean;
  readonly cutOnBite: boolean;
  readonly stunOnWall: boolean;
  readonly goal: Goal;
  readonly goalValue: number;
  readonly mode: GameMode;
  readonly obstacles: readonly Cell[];
  readonly breakables: readonly Breakable[];
  readonly fruitCount: number;
  readonly maxFood: number;
  readonly growth: 'classic' | 'random';
  readonly items: boolean;
  readonly wrap: boolean;
  readonly exit: Cell | null;
  readonly targetLength: number;
}
export interface GameState {
  readonly config: GameConfig;
  readonly snake: readonly Segment[];
  readonly direction: Direction;
  readonly previousTail: Segment | null;
  readonly food: Cell | null;
  readonly extraFood: readonly Cell[];
  readonly mushrooms: readonly Cell[];
  readonly rules: GameRules;
  readonly items: readonly PlacedItem[];
  readonly effect: 'slow' | 'fast' | null;
  readonly effectMs: number;
  readonly stunMs: number;
  readonly serum: boolean;
  readonly arrow: boolean;
  readonly gateOpen: boolean;
  readonly fruitKinds: readonly number[];
  readonly lastFruit: number;
  readonly fruitEaten: number;
  readonly growthSteps: number;
  readonly score: number;
  readonly status: 'running' | 'lost' | 'won';
  readonly collision: Collision | null;
}
export type GameEvent =
  | { readonly type: 'spawn' | 'gateOpened' }
  | { readonly type: 'foodEaten'; readonly score: number }
  | { readonly type: 'gameOver'; readonly reason: Collision }
  | { readonly type: 'goalCompleted' }
  | { readonly type: 'boardCompleted' }
  | { readonly type: 'levelCompleted' }
  | { readonly type: 'itemCollected'; readonly kind: ItemKind }
  | { readonly type: 'mushroom' }
  | { readonly type: 'damaged'; readonly removed: number }
  | { readonly type: 'bridge' }
  | { readonly type: 'destroyed'; readonly position: Cell }
  | { readonly type: 'blocked' };
export interface StepResult { readonly state: GameState; readonly events: readonly GameEvent[] }
