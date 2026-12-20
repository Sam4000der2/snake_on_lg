import type { Breakable, Cell, GameConfig, Goal } from '../game/index.ts';
export interface Arena { readonly name: string; readonly config: GameConfig; readonly obstacles: readonly Cell[]; readonly breakables: readonly Breakable[]; readonly exit: Cell; readonly targetLength: number; readonly seconds: number; readonly specialLength: number }
export interface Level extends Arena { readonly tier: number; readonly arena: number }
export interface CustomSettings {
  readonly speedUp: boolean | null;
  readonly cutOnBite: boolean;
  readonly stunOnWall: boolean;
  readonly goal: Goal;
  readonly goalValue: number;
  readonly layout: number; readonly fruits: number; readonly growth: 'classic' | 'random'; readonly obstacles: boolean; readonly items: boolean; readonly wrap: boolean; readonly seconds: number }
