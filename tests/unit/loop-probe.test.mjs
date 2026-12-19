import test from 'node:test';
import assert from 'node:assert/strict';
import { createFrameClock } from '../../src/loop/index.ts';
import { createProbe, stepProbe, PROBE_COLUMNS, PROBE_ROWS } from '../../src/probe/index.ts';

test('frame gaps and resume never return catch-up time', () => {
  const clock = createFrameClock();
  assert.deepEqual(clock.frame(100), { elapsedMs: 0, interrupted: false });
  assert.deepEqual(clock.frame(116), { elapsedMs: 16, interrupted: false });
  assert.deepEqual(clock.frame(2000), { elapsedMs: 0, interrupted: true });
  clock.reset();
  assert.deepEqual(clock.frame(5000), { elapsedMs: 0, interrupted: false });
  assert.deepEqual(clock.frame(4999), { elapsedMs: 0, interrupted: true });
  assert.deepEqual(clock.frame(NaN), { elapsedMs: 0, interrupted: true });
});
test('motion probe moves in screen directions, wraps and preserves input snapshots', () => {
  const initial = createProbe();
  const copy = structuredClone(initial);
  for (const [direction, expected] of [['right', { x: 13, y: 9 }], ['left', { x: 11, y: 9 }], ['up', { x: 12, y: 8 }], ['down', { x: 12, y: 10 }]]) {
    assert.deepEqual(stepProbe({ ...initial, direction }).trail[0], expected);
  }
  assert.deepEqual(initial, copy);
  assert.equal(stepProbe({ direction: 'left', trail: [{ x: 0, y: 0 }] }).trail[0].x, PROBE_COLUMNS - 1);
  assert.equal(stepProbe({ direction: 'up', trail: [{ x: 0, y: 0 }] }).trail[0].y, PROBE_ROWS - 1);
});
