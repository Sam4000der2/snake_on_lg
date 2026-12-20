export type Difficulty = 'easy' | 'normal' | 'fast';
export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'normal', 'fast'];
export const DIFFICULTY_NAMES: Readonly<Record<Difficulty, string>> = { easy: 'Leicht', normal: 'Normal', fast: 'Schnell' };
export const MOVE_INTERVALS: Readonly<Record<Difficulty, number>> = { easy: 250, normal: 180, fast: 130 };
export type ControlMode = 'dpad' | 'pointer' | 'follow';
export type PointerSensitivity = 1 | 2 | 3 | 4 | 5;
export const CONTROL_MODES: readonly ControlMode[] = ['dpad', 'pointer', 'follow'];
export const CONTROL_NAMES: Readonly<Record<ControlMode, string>> = { dpad: 'Steuerkreuz', pointer: 'Zeigerbewegung', follow: 'Zeiger folgen' };
export const POINTER_SENSITIVITIES: readonly PointerSensitivity[] = [1, 2, 3, 4, 5];
// Distances are measured in logical FHD pixels, independent of preview scaling.
export const POINTER_THRESHOLDS: Readonly<Record<PointerSensitivity, number>> = { 1: 48, 2: 36, 3: 24, 4: 16, 5: 10 };
export type SnakeColor = 'coral' | 'lime' | 'gold';
export type SnakePattern = 'rings' | 'spots' | 'plain';
export const SNAKE_COLORS: readonly SnakeColor[] = ['coral', 'lime', 'gold'];
export const SNAKE_COLOR_NAMES: Readonly<Record<SnakeColor, string>> = { coral: 'Koralle', lime: 'Limette', gold: 'Sonnengelb' };
export const SNAKE_PATTERNS: readonly SnakePattern[] = ['rings', 'spots', 'plain'];
export const SNAKE_PATTERN_NAMES: Readonly<Record<SnakePattern, string>> = { rings: 'Ringel', spots: 'Punkte', plain: 'Einfarbig' };
export const VOLUME_STEPS = [0, 20, 40, 60, 80, 100] as const;

export type CameraMode = 'top' | 'chaser' | 'first' | 'fixed';
export const CAMERA_MODES: readonly CameraMode[] = ['top', 'fixed', 'chaser', 'first'];
export const CAMERA_NAMES: Readonly<Record<CameraMode, string>> = { top: 'Draufsicht', fixed: 'Classic', chaser: '3D-Verfolger', first: 'Ego' };
