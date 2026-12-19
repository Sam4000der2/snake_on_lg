import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, DEFAULT_GAME_CONFIG, legalDirections } from '../../src/game/index.ts';
import { followTarget } from '../../src/input/index.ts';
import { createClassicSession } from '../../src/play/index.ts';

test('direct following selects a legal closer direction and never reverses toward a target behind the head', () => {
  const game = createGame(DEFAULT_GAME_CONFIG, () => 0);
  assert.equal(followTarget(game, { x: 10, y: 2 }), 'up');
  assert.equal(followTarget(game, { x: 20, y: 9 }), 'right');
  assert.notEqual(followTarget(game, { x: 0, y: 9 }), 'left');
  assert.equal(followTarget(game, { x: NaN, y: 0 }), null);
});
test('direct following respects walls, body, the vacating tail and custom wrapping', () => {
  const game = { ...createGame(DEFAULT_GAME_CONFIG, () => 0), snake: [{ x: 29, y: 9 }, { x: 28, y: 9 }] };
  assert.ok(['up', 'down'].includes(followTarget(game, { x: 29, y: 9 })));
  const blocked = { ...game, rules: { ...game.rules, obstacles: [{ x: 29, y: 8 }] } };
  const turn = followTarget(blocked, { x: 29, y: 0 });
  assert.equal(turn, 'down'); assert.ok(legalDirections(blocked).includes(turn));
});
test('a stationary cursor is followed at every raster step and pause clears its target', () => {
  const session = createClassicSession(() => 0);
  session.start('normal'); for (let i = 0; i < 12; i++) session.advance(250);
  session.setTarget({ x: 10, y: 3 });
  for (let i = 0; i < 3; i++) session.advance(180);
  assert.deepEqual(session.snapshot().game.snake[0], { x: 10, y: 6 });
  session.pause(); assert.equal(session.snapshot().target, null);
  session.resume(); for (let i = 0; i < 12; i++) session.advance(250);
  assert.equal(session.snapshot().target, null);
});
