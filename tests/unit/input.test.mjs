import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeKey, createInputGate } from '../../src/input/index.ts';

const key = (name, code = 0, repeat = false) => ({ key: name, keyCode: code, repeat });
test('LG numeric fallback and browser keys map to the same actions', () => {
  for (const [name, code, direction] of [['ArrowLeft', 37, 'left'], ['ArrowUp', 38, 'up'], ['ArrowRight', 39, 'right'], ['ArrowDown', 40, 'down']]) {
    assert.deepEqual(normalizeKey(key(name)), { kind: 'direction', direction });
    assert.deepEqual(normalizeKey(key('Unidentified', code)), normalizeKey(key(name)));
  }
  assert.deepEqual(normalizeKey(key('Unidentified', 461)), { kind: 'back' });
  assert.deepEqual(normalizeKey(key('Enter')), { kind: 'confirm' });
  assert.equal(normalizeKey(key('Home', 36)), null);
  assert.equal(normalizeKey(key('AudioVolumeUp', 175)), null);
  for (const name of ['toString', 'constructor', '__proto__']) {
    assert.equal(normalizeKey(key(name)), null);
  }
});
test('held OK and Back fire once until release, even if repeat flag is missing', () => {
  const gate = createInputGate();
  assert.deepEqual(gate.keyDown(key('Enter'), 10), { kind: 'confirm' });
  assert.equal(gate.keyDown(key('Enter'), 20), null);
  assert.equal(gate.keyDown(key('Enter', 0, true), 30), null);
  assert.equal(gate.shouldIgnoreClick(200), true);
  assert.equal(gate.shouldIgnoreClick(500), true);
  gate.keyUp(key('Enter'), 500);
  assert.deepEqual(gate.keyDown(key('Enter'), 600), { kind: 'confirm' });
  gate.clear(650);
  assert.deepEqual(gate.keyDown(key('Escape'), 700), { kind: 'back' });
  assert.equal(gate.keyDown(key('Unidentified', 461), 800), null);
});
test('OK click suppression covers a long hold, late release and lost focus', () => {
  const gate = createInputGate();
  gate.keyDown(key('Enter'), 0);
  assert.equal(gate.shouldIgnoreClick(600), true);
  assert.equal(gate.keyDown(key('Enter', 13, true), 600), null);
  gate.keyUp(key('Unidentified', 13), 800);
  assert.equal(gate.shouldIgnoreClick(1000), true);
  assert.equal(gate.shouldIgnoreClick(1201), false);
  gate.keyDown(key('Enter'), 2000);
  gate.clear(3000);
  assert.equal(gate.shouldIgnoreClick(3200), true);
  assert.equal(gate.shouldIgnoreClick(3401), false);
  gate.keyDown(key('Enter'), 4000);
  gate.clear(4100);
  gate.keyUp(key('Unidentified', 13), 4650);
  assert.equal(gate.shouldIgnoreClick(4651), true);
  assert.equal(gate.shouldIgnoreClick(5051), false);
});
