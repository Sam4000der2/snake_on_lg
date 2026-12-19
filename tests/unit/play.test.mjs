import test from 'node:test';
import assert from 'node:assert/strict';
import { createClassicSession } from '../../src/play/index.ts';
import { createTurnBuffer, createInputGate } from '../../src/input/index.ts';

function advance(session, milliseconds, frameMs = 20) {
  const events = [];
  for (let remaining = milliseconds; remaining > 0; remaining -= Math.min(frameMs, remaining)) {
    events.push(...session.advance(Math.min(frameMs, remaining)));
  }
  return events;
}
test('the turn buffer accepts two consecutive curves and rejects reversals, repeats and overflow', () => {
  const turns = createTurnBuffer();
  assert.equal(turns.enqueue('left', 'right'), false);
  assert.equal(turns.enqueue('up', 'right'), true);
  assert.equal(turns.enqueue('down', 'right'), false);
  assert.equal(turns.enqueue('up', 'right'), false);
  assert.equal(turns.enqueue('left', 'right'), true);
  assert.equal(turns.enqueue('down', 'right'), false);
  const copy = turns.pending(); copy.length = 0;
  assert.deepEqual(turns.pending(), ['up', 'left']);
  assert.equal(turns.take(), 'up');
  assert.equal(turns.take(), 'left');
  assert.equal(turns.take(), null);
  turns.enqueue('up', 'right'); turns.clear();
  assert.deepEqual(turns.pending(), []);
});
test('held directional keys are marked as repeats for gameplay', () => {
  const gate = createInputGate();
  const key = { key: 'ArrowUp', keyCode: 38, repeat: false };
  assert.deepEqual(gate.keyDown(key, 0), { kind: 'direction', direction: 'up' });
  assert.equal(gate.keyDown(key, 100).repeat, true);
  gate.keyUp(key, 120);
  assert.equal(gate.keyDown(key, 130).repeat, undefined);
});
test('countdown completes before movement and simulation is independent of frame rate', () => {
  const results = [];
  for (const frameMs of [10, 16, 40]) {
    const session = createClassicSession(() => 0);
    session.start('normal');
    advance(session, 2999, frameMs);
    assert.equal(session.snapshot().phase, 'ready');
    assert.equal(session.snapshot().countdown, 1);
    assert.deepEqual(session.snapshot().game.snake[0], { x: 10, y: 9 });
    session.advance(1);
    assert.equal(session.snapshot().phase, 'playing');
    advance(session, 600, frameMs);
    results.push(session.snapshot());
  }
  assert.deepEqual(results[0], results[1]);
  assert.deepEqual(results[1], results[2]);
  assert.deepEqual(results[0].game.snake[0], { x: 13, y: 9 });
});
test('one queued turn is consumed per raster step and repeat actions are ignored', () => {
  const session = createClassicSession(() => 0);
  session.start('normal'); advance(session, 3000);
  assert.equal(session.turn('up', true), false);
  assert.equal(session.turn('left'), false);
  assert.equal(session.turn('up'), true);
  assert.equal(session.turn('left'), true);
  advance(session, 180);
  assert.deepEqual(session.snapshot().game.snake[0], { x: 10, y: 8 });
  advance(session, 180);
  assert.deepEqual(session.snapshot().game.snake[0], { x: 9, y: 8 });
  session.start('normal'); advance(session, 3000);
  session.advance(110); session.turn('up'); session.turn('left');
  session.advance(250);
  assert.deepEqual(session.snapshot().game.snake[0], { x: 9, y: 8 });
});
test('pause clears partial ticks and queued turns and resume requires a fresh countdown', () => {
  const session = createClassicSession(() => 0);
  session.start('normal'); advance(session, 3000);
  session.advance(100); session.turn('up'); session.pause();
  const paused = session.snapshot().game;
  session.advance(200);
  assert.deepEqual(session.snapshot().game, paused);
  session.resume(); advance(session, 3000);
  session.advance(80);
  assert.deepEqual(session.snapshot().game, paused);
  session.advance(100);
  assert.deepEqual(session.snapshot().game.snake[0], { x: 11, y: 9 });
});
test('long or invalid frame gaps pause without catch-up; restart clears finished rounds', () => {
  const session = createClassicSession(() => 0, { columns: 4, rows: 2, initialLength: 2 });
  session.start('easy'); advance(session, 3000);
  const initial = session.snapshot().game;
  session.advance(1000);
  assert.equal(session.snapshot().phase, 'paused');
  assert.deepEqual(session.snapshot().game, initial);
  session.resume(); advance(session, 3000);
  const events = advance(session, 750, 250);
  assert.equal(session.snapshot().phase, 'over');
  assert.deepEqual(events, [{ type: 'gameOver', reason: 'wall' }]);
  assert.deepEqual(session.advance(100), []);
  session.start('normal');
  assert.equal(session.snapshot().phase, 'ready');
  assert.equal(session.snapshot().game.status, 'running');
  assert.equal(session.snapshot().game.score, 0);
  for (const delta of [NaN, -1, Infinity]) {
    session.resume(); session.advance(delta);
    assert.equal(session.snapshot().phase, 'paused');
  }
});
