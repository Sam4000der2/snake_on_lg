import { CAMERA_MODES, DIFFICULTIES, SNAKE_COLORS, SNAKE_PATTERNS, VOLUME_STEPS } from '../settings/index.ts';
import type { CameraMode, ControlMode, Difficulty, PointerSensitivity, SnakeColor, SnakePattern } from '../settings/index.ts';
import { validCheckpoint } from '../play/index.ts';
import type { Checkpoint } from '../play/index.ts';
import { referenceCustom, defaultCustom, LEVELS, validCustom } from '../levels/index.ts';
import type { CustomSettings } from '../levels/index.ts';

export interface SavedData {
  readonly version: 2;
  readonly reference: boolean;
  readonly player: string;
  readonly dates: Readonly<Record<Difficulty | 'adventure' | 'custom', number>>;
  readonly slots: Partial<Record<'classic' | 'adventure' | 'custom', Checkpoint>>;
  readonly probeCount: number;
  readonly muted: boolean;
  readonly difficulty: Difficulty;
  readonly highScores: Readonly<Record<Difficulty, number>>;
  readonly controlMode: ControlMode;
  readonly pointerSensitivity: PointerSensitivity;
  readonly music: boolean;
  readonly musicVolume: number;
  readonly effectsVolume: number;
  readonly snakeColor: SnakeColor;
  readonly snakePattern: SnakePattern;
  readonly fullscreen: boolean;
  readonly camera: CameraMode;
  readonly overview: boolean;
  readonly speedUp: boolean;
  readonly adventureCompleted: boolean;
  readonly rulesVersion: 3;
  readonly legacyHighScores: Readonly<Record<Difficulty, number>> | null;
  readonly legacyModeHighScores: Readonly<{ adventure: number; custom: number }> | null;
  readonly custom: CustomSettings;
  readonly adventureLevel: number;
  readonly modeHighScores: Readonly<{ adventure: number; custom: number }>;
}
export interface StorageResult {
  readonly data: SavedData;
  readonly ok: boolean;
  readonly message: string;
}
export interface StoragePort {
  load(): StorageResult;
  save(data: SavedData): StorageResult;
}
interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
const KEY = 'snake-on-lg.settings.v2';
const LEGACY_KEY = 'snake-on-lg.diagnostics.v1';
export function defaultData(): SavedData {
  return { version: 2, reference: true, player: 'Spieler', slots: {},
    dates: { normal: 0, easy: 0, fast: 0, adventure: 0, custom: 0 }, probeCount: 0, muted: false, difficulty: 'normal', highScores: { easy: 0, normal: 0, fast: 0 }, controlMode: 'dpad', pointerSensitivity: 3,
    music: true, musicVolume: 40, effectsVolume: 60, snakeColor: 'coral', snakePattern: 'rings', fullscreen: false,
    camera: 'fixed', overview: true, speedUp: true, adventureCompleted: false, rulesVersion: 3, legacyHighScores: null, legacyModeHighScores: null,
    custom: referenceCustom(), adventureLevel: 0, modeHighScores: { adventure: 0, custom: 0 } };
}
function isCounter(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value < Number.MAX_SAFE_INTEGER;
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function isSavedData(value: unknown): value is SavedData {
  if (!isRecord(value) || !isRecord(value.highScores)) return false;
  const scores = value.highScores;
  if (typeof value.reference !== 'boolean' || typeof value.player !== 'string' || value.player.length > 24 ||
      !isRecord(value.dates) || !isRecord(value.slots)) return false;
  const { dates, slots } = value;
  for (const name of [...DIFFICULTIES, 'custom', 'adventure']) if (!isCounter(dates[name]) || dates[name] > 8640000000000000) return false;
  for (const mode of ['classic', 'custom', 'adventure'] as const) {
    if (slots[mode] !== undefined && !validCheckpoint(slots[mode], mode)) return false;
  }
  return value.rulesVersion === 3 && CAMERA_MODES.some(c => c === value.camera) && typeof value.overview === 'boolean' && typeof value.speedUp === 'boolean' && typeof value.adventureCompleted === 'boolean' &&
    (value.camera !== 'first' || value.adventureCompleted) &&
    (value.legacyHighScores === null || (isRecord(value.legacyHighScores) && DIFFICULTIES.every(d => isCounter((value.legacyHighScores as Record<string, unknown>)[d])))) &&
    (value.legacyModeHighScores === null || (isRecord(value.legacyModeHighScores) && isCounter(value.legacyModeHighScores.adventure) && isCounter(value.legacyModeHighScores.custom))) &&
    value.version === 2 && typeof value.muted === 'boolean' &&
    isCounter(value.probeCount) && DIFFICULTIES.some(difficulty => value.difficulty === difficulty) &&
    DIFFICULTIES.every(difficulty => Object.hasOwn(scores, difficulty) && isCounter(scores[difficulty])) &&
    (value.controlMode === 'dpad' || value.controlMode === 'pointer' || value.controlMode === 'follow') &&
    typeof value.pointerSensitivity === 'number' && Number.isInteger(value.pointerSensitivity) &&
    value.pointerSensitivity >= 1 && value.pointerSensitivity <= 5 &&
    typeof value.music === 'boolean' && typeof value.fullscreen === 'boolean' &&
    SNAKE_COLORS.some(color => color === value.snakeColor) &&
    SNAKE_PATTERNS.some(pattern => pattern === value.snakePattern) &&
    VOLUME_STEPS.some(volume => volume === value.musicVolume) &&
    VOLUME_STEPS.some(volume => volume === value.effectsVolume) && validCustom(value.custom) &&
    Number.isInteger(value.adventureLevel) && Number(value.adventureLevel) >= 0 && Number(value.adventureLevel) < LEVELS.length &&
    isRecord(value.modeHighScores) && isCounter(value.modeHighScores.adventure) && isCounter(value.modeHighScores.custom);
}
export function createStorage(getStore: () => KeyValueStore): StoragePort {
  let volatile: SavedData | undefined;
  return {
    load() {
      if (volatile) return { data: volatile, ok: false, message: 'Werte gelten nur in dieser Sitzung. Speicher nicht verfügbar.' };
      try {
        const store = getStore();
        const raw = store.getItem(KEY);
        if (raw !== null) {
          const parsed: unknown = JSON.parse(raw);
          // Earlier Classic v2 records did not yet contain control preferences.
          let value: unknown = isRecord(parsed) ? {
            reference: true, player: 'Spieler', dates: defaultData().dates,
            ...parsed,
            slots: isRecord(parsed.slots) ? Object.fromEntries((['classic', 'custom', 'adventure'] as const)
              .filter(mode => validCheckpoint((parsed.slots as Record<string, unknown>)[mode], mode))
              .map(mode => [mode, (parsed.slots as Record<string, unknown>)[mode]])) : {},
            controlMode: Object.hasOwn(parsed, 'controlMode') ? parsed.controlMode : 'dpad',
            pointerSensitivity: Object.hasOwn(parsed, 'pointerSensitivity') ? parsed.pointerSensitivity : 3,
            ...Object.fromEntries(['music', 'musicVolume', 'effectsVolume', 'snakeColor', 'snakePattern', 'fullscreen', 'custom', 'adventureLevel', 'modeHighScores', 'camera', 'overview', 'speedUp', 'adventureCompleted', 'rulesVersion', 'legacyHighScores', 'legacyModeHighScores'].map(key =>
              [key, Object.hasOwn(parsed, key) ? parsed[key] : defaultData()[key as keyof SavedData]])),
          } : parsed;
          if (isRecord(value) && isRecord(value.custom)) {
            const { cutOnBite, stunOnWall, goal, goalValue, growth } = defaultCustom();
            value = { ...value, custom: { speedUp: null, cutOnBite, stunOnWall, goal, goalValue, growth, ...value.custom } };
          }
          if (isRecord(parsed) && !Object.hasOwn(parsed, 'rulesVersion') && isSavedData(value)) value = { ...value, legacyHighScores: value.highScores, legacyModeHighScores: value.modeHighScores, highScores: defaultData().highScores, modeHighScores: defaultData().modeHighScores };
          if (!isSavedData(value)) return { data: defaultData(), ok: false, message: 'Ungültige Speicherdaten. Standardwerte werden verwendet.' };
          return { data: value, ok: true, message: 'Lokale Werte geladen.' };
        }
        const legacyRaw = store.getItem(LEGACY_KEY);
        if (legacyRaw === null) return { data: defaultData(), ok: true, message: 'Noch keine gespeicherten Werte.' };
        const legacy: unknown = JSON.parse(legacyRaw);
        if (!isRecord(legacy) || legacy.version !== 1 || typeof legacy.muted !== 'boolean' || !isCounter(legacy.probeCount)) {
          return { data: defaultData(), ok: false, message: 'Ungültige bisherige Daten. Standardwerte werden verwendet.' };
        }
        return {
          data: { ...defaultData(), muted: legacy.muted, probeCount: legacy.probeCount },
          ok: true, message: 'Bisherige Diagnosewerte übernommen.',
        };
      } catch {
        return { data: defaultData(), ok: false, message: 'Speicher nicht lesbar. Spielen bleibt möglich.' };
      }
    },
    save(data) {
      if (!isSavedData(data)) return { data: defaultData(), ok: false, message: 'Ungültige Speicherdaten.' };
      try {
        getStore().setItem(KEY, JSON.stringify(data));
        volatile = undefined;
        return { data, ok: true, message: 'Werte lokal gespeichert.' };
      } catch {
        volatile = data;
        return { data, ok: false, message: 'Speichern fehlgeschlagen. Werte gelten nur in dieser Sitzung.' };
      }
    },
  };
}
