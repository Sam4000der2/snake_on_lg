import test from 'node:test';
import assert from 'node:assert/strict';
import { createPointerSteering, attachPointer } from '../../src/input/index.ts';

test('pointer steering uses relative movements with a dead zone and a clear dominant axis', () => {
  const pointer = createPointerSteering();
  assert.equal(pointer.move({ x: 400, y: 300, at: 0 }, 3), null);
  assert.equal(pointer.move({ x: 423, y: 302, at: 10 }, 3), null);
  assert.equal(pointer.move({ x: 425, y: 302, at: 20 }, 3), 'right');
  assert.equal(pointer.move({ x: 425, y: 275, at: 30 }, 3), 'up');
  pointer.clear();
  pointer.move({ x: 0, y: 0, at: 40 }, 3);
  assert.equal(pointer.move({ x: 40, y: 40, at: 50 }, 3), null);
  assert.equal(pointer.move({ x: 40, y: 10, at: 60 }, 3), 'up');
});
test('sensitivity changes, inactivity and invalid samples reset the pointer origin', () => {
  const pointer = createPointerSteering();
  pointer.move({ x: 0, y: 0, at: 0 }, 1);
  assert.equal(pointer.move({ x: 20, y: 0, at: 10 }, 1), null);
  assert.equal(pointer.move({ x: 30, y: 0, at: 20 }, 5), null);
  assert.equal(pointer.move({ x: 41, y: 0, at: 30 }, 5), 'right');
  assert.equal(pointer.move({ x: 400, y: 0, at: 1000 }, 5), null);
  assert.equal(pointer.move({ x: 400, y: 11, at: 1010 }, 5), 'down');
  assert.equal(pointer.move({ x: NaN, y: 0, at: 1020 }, 5), null);
  assert.equal(pointer.move({ x: 0, y: 0, at: 1030 }, 5), null);
  assert.equal(pointer.move({ x: 100, y: 0, at: 1029 }, 5), null);
});
test('all sensitivity steps have increasing responsiveness', () => {
  for (const [sensitivity, threshold] of [[1, 48], [2, 36], [3, 24], [4, 16], [5, 10]]) {
    const pointer = createPointerSteering();
    pointer.move({ x: 0, y: 0, at: 0 }, sensitivity);
    assert.equal(pointer.move({ x: 0, y: threshold - 1, at: 10 }, sensitivity), null);
    assert.equal(pointer.move({ x: 0, y: threshold, at: 20 }, sensitivity), 'down');
  }
});
test('pointer adapter normalizes display scaling, clears on mode/edge changes and removes listeners', () => {
  const canvas = new EventTarget();
  canvas.width = 990; canvas.height = 594;
  canvas.getBoundingClientRect = () => ({ left: 100, top: 200, right: 760, bottom: 596, width: 660, height: 396 });
  let options = { enabled: true, sensitivity: 3 }, at = 0;
  const turns = [];
  const pointer = attachPointer(canvas, () => options, direction => turns.push(direction), () => at += 10);
  const move = (x, y) => canvas.dispatchEvent(Object.assign(new Event('mousemove'), { clientX: x, clientY: y }));
  move(110, 250); move(126, 250);
  assert.deepEqual(turns, ['right']);
  options = { ...options, enabled: false }; pointer.sync();
  move(200, 300);
  options = { ...options, enabled: true }; pointer.sync();
  move(400, 400);
  assert.equal(turns.length, 1);
  move(400, 384);
  assert.deepEqual(turns, ['right', 'up']);
  canvas.dispatchEvent(new Event('mouseleave')); move(700, 500);
  assert.equal(turns.length, 2);
  pointer.dispose(); move(700, 480);
  assert.equal(turns.length, 2);
});
