import { DIFFICULTIES } from '../settings/index.ts';
import type { ControlMode, Difficulty, PointerSensitivity } from '../settings/index.ts';

export interface SavedData {
  readonly version: 2;
  readonly probeCount: number;
  readonly muted: boolean;
  readonly difficulty: Difficulty;
  readonly highScores: Readonly<Record<Difficulty, number>>;
  readonly controlMode: ControlMode;
  readonly pointerSensitivity: PointerSensitivity;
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
  return { version: 2, probeCount: 0, muted: false, difficulty: 'normal', highScores: { easy: 0, normal: 0, fast: 0 }, controlMode: 'dpad', pointerSensitivity: 3 };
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
  return value.version === 2 && typeof value.muted === 'boolean' &&
    isCounter(value.probeCount) && DIFFICULTIES.some(difficulty => value.difficulty === difficulty) &&
    DIFFICULTIES.every(difficulty => Object.hasOwn(scores, difficulty) && isCounter(scores[difficulty])) &&
    (value.controlMode === 'dpad' || value.controlMode === 'pointer') &&
    typeof value.pointerSensitivity === 'number' && Number.isInteger(value.pointerSensitivity) &&
    value.pointerSensitivity >= 1 && value.pointerSensitivity <= 5;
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
          const value: unknown = isRecord(parsed) ? {
            ...parsed,
            controlMode: Object.hasOwn(parsed, 'controlMode') ? parsed.controlMode : 'dpad',
            pointerSensitivity: Object.hasOwn(parsed, 'pointerSensitivity') ? parsed.pointerSensitivity : 3,
          } : parsed;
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
