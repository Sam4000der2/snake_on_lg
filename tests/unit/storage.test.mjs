import test from 'node:test';
import assert from 'node:assert/strict';
import { createStorage, defaultData } from '../../src/storage/index.ts';

test('saved diagnostics survive a fresh adapter instance', () => {
  const values = new Map();
  const store = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const first = createStorage(() => store);
  assert.deepEqual(first.load().data, defaultData());
  const desired = { ...defaultData(), muted: true, probeCount: 7, difficulty: 'fast', highScores: { easy: 10, normal: 20, fast: 30 } };
  assert.equal(first.save(desired).ok, true);
  assert.deepEqual(createStorage(() => store).load().data, desired);
});
test('malformed, future and unsafe storage values fall back without throwing', () => {
  for (const raw of ['{', 'null', '{"version":2,"muted":false,"probeCount":1}', '{"version":1,"muted":"yes","probeCount":1}', '{"version":1,"muted":false,"probeCount":-1}', '{"version":1,"muted":false,"probeCount":9007199254740991}',
    JSON.stringify({ ...defaultData(), difficulty: 'turbo' }),
    JSON.stringify({ ...defaultData(), version: 3 }),
    JSON.stringify({ ...defaultData(), controlMode: 'voice' }),
    JSON.stringify({ ...defaultData(), pointerSensitivity: 0 }),
    JSON.stringify({ ...defaultData(), pointerSensitivity: 6 }),
    JSON.stringify({ ...defaultData(), pointerSensitivity: '5' }),
    JSON.stringify({ ...defaultData(), highScores: { easy: 0, normal: -10, fast: 0 } })]) {
    const store = createStorage(() => ({ getItem: () => raw, setItem() {} }));
    assert.equal(store.load().ok, false);
    assert.deepEqual(store.load().data, defaultData());
  }
});
test('inaccessible storage and quota failures remain usable in memory', () => {
  const unavailable = createStorage(() => { throw new Error('Access denied'); });
  assert.equal(unavailable.load().ok, false);
  const desired = { ...defaultData(), muted: true, probeCount: 4 };
  assert.deepEqual(unavailable.save(desired).data, desired);
  assert.equal(unavailable.save(desired).ok, false);
  assert.deepEqual(unavailable.load().data, desired);
});
test('legacy diagnostic data migrate without losing counters or mute state', () => {
  const legacy = JSON.stringify({ version: 1, muted: true, probeCount: 7 });
  const values = new Map([['snake-on-lg.diagnostics.v1', legacy]]);
  const store = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const storage = createStorage(() => store);
  const migrated = storage.load();
  assert.equal(migrated.ok, true);
  assert.deepEqual(migrated.data, { ...defaultData(), muted: true, probeCount: 7 });
  assert.equal(storage.save({ ...migrated.data, difficulty: 'easy' }).ok, true);
  assert.equal(createStorage(() => store).load().data.difficulty, 'easy');
  assert.equal(values.get('snake-on-lg.diagnostics.v1'), legacy);
});
test('earlier Classic v2 profiles acquire default controls and chosen controls survive reload', () => {
  const older = { ...defaultData(), highScores: { easy: 20, normal: 30, fast: 40 } };
  delete older.controlMode; delete older.pointerSensitivity;
  let raw = JSON.stringify(older);
  const store = { getItem: () => raw, setItem: (key, value) => { raw = value; } };
  const first = createStorage(() => store);
  assert.equal(first.load().data.controlMode, 'dpad');
  assert.equal(first.load().data.pointerSensitivity, 3);
  const chosen = { ...first.load().data, controlMode: 'pointer', pointerSensitivity: 5 };
  first.save(chosen);
  assert.deepEqual(createStorage(() => store).load().data, chosen);
});
