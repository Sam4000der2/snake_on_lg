export interface SavedData {
  readonly version: 1;
  readonly probeCount: number;
  readonly muted: boolean;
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
const KEY = 'snake-on-lg.diagnostics.v1';
export function defaultData(): SavedData {
  return { version: 1, probeCount: 0, muted: false };
}
function isSavedData(value: unknown): value is SavedData {
  if (!value || typeof value !== 'object') return false;
  const data = value as Partial<SavedData>;
  return data.version === 1 && typeof data.muted === 'boolean' &&
    typeof data.probeCount === 'number' && Number.isSafeInteger(data.probeCount) &&
    data.probeCount >= 0 && data.probeCount < Number.MAX_SAFE_INTEGER;
}
export function createStorage(getStore: () => KeyValueStore): StoragePort {
  return {
    load() {
      try {
        const raw = getStore().getItem(KEY);
        if (raw === null) return { data: defaultData(), ok: true, message: 'Noch kein gespeicherter Testwert.' };
        const value: unknown = JSON.parse(raw);
        if (!isSavedData(value)) {
          return { data: defaultData(), ok: false, message: 'Ungültige Speicherdaten. Standardwerte werden verwendet.' };
        }
        return { data: value, ok: true, message: 'Lokale Werte geladen.' };
      } catch {
        return { data: defaultData(), ok: false, message: 'Speicher nicht lesbar. Die Probe bleibt bedienbar.' };
      }
    },
    save(data) {
      if (!isSavedData(data)) return { data: defaultData(), ok: false, message: 'Ungültiger Testwert.' };
      try {
        getStore().setItem(KEY, JSON.stringify(data));
        return { data, ok: true, message: 'Testwert gespeichert. App neu starten und vergleichen.' };
      } catch {
        return { data, ok: false, message: 'Speichern fehlgeschlagen. Werte gelten nur in dieser Sitzung.' };
      }
    },
  };
}
