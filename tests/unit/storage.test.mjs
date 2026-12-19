import test from 'node:test';
import assert from 'node:assert/strict';
import { createStorage, defaultData } from '../../src/storage/index.ts';

test('saved diagnostics survive a fresh adapter instance', () => {
  const values = new Map();
  const store = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const first = createStorage(() => store);
  assert.deepEqual(first.load().data, defaultData());
  assert.equal(first.save({ version: 1, muted: true, probeCount: 7 }).ok, true);
  assert.deepEqual(createStorage(() => store).load().data, { version: 1, muted: true, probeCount: 7 });
});
test('malformed, future and unsafe storage values fall back without throwing', () => {
  for (const raw of ['{', 'null', '{"version":2,"muted":false,"probeCount":1}', '{"version":1,"muted":"yes","probeCount":1}', '{"version":1,"muted":false,"probeCount":-1}', '{"version":1,"muted":false,"probeCount":9007199254740991}']) {
    const store = createStorage(() => ({ getItem: () => raw, setItem() {} }));
    assert.equal(store.load().ok, false);
    assert.deepEqual(store.load().data, defaultData());
  }
});
test('inaccessible storage and quota failures remain usable in memory', () => {
  const unavailable = createStorage(() => { throw new Error('Access denied'); });
  assert.equal(unavailable.load().ok, false);
  const desired = { version: 1, muted: true, probeCount: 4 };
  assert.deepEqual(unavailable.save(desired).data, desired);
  assert.equal(unavailable.save(desired).ok, false);
});
