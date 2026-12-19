export type Difficulty = 'easy' | 'normal' | 'fast';
export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'normal', 'fast'];
export const DIFFICULTY_NAMES: Readonly<Record<Difficulty, string>> = { easy: 'Leicht', normal: 'Normal', fast: 'Schnell' };
export const MOVE_INTERVALS: Readonly<Record<Difficulty, number>> = { easy: 250, normal: 180, fast: 130 };
export type ControlMode = 'dpad' | 'pointer';
export type PointerSensitivity = 1 | 2 | 3 | 4 | 5;
export const CONTROL_NAMES: Readonly<Record<ControlMode, string>> = { dpad: 'Steuerkreuz', pointer: 'Zeigerbewegung' };
export const POINTER_SENSITIVITIES: readonly PointerSensitivity[] = [1, 2, 3, 4, 5];
// Distances are measured in logical FHD pixels, independent of preview scaling.
export const POINTER_THRESHOLDS: Readonly<Record<PointerSensitivity, number>> = { 1: 48, 2: 36, 3: 24, 4: 16, 5: 10 };
