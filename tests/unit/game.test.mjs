import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step, DEFAULT_GAME_CONFIG } from '../../src/game/index.ts';

const neverRandom = () => { throw new Error('Randomness should not be used on this step'); };
function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value); Object.values(value).forEach(freeze);
  }
  return value;
}
test('new games copy configuration and put food on a deterministic free cell', () => {
  const config = { ...DEFAULT_GAME_CONFIG };
  const state = createGame(config, () => 0);
  config.columns = 4;
  assert.equal(state.config.columns, 30);
  assert.deepEqual(state.snake[0], { x: 10, y: 9 });
  assert.equal(state.snake.length, 9);
  assert.deepEqual(state.food, { x: 0, y: 0 });
  assert.equal(state.score, 0);
});
test('steps preserve snapshots and cannot reverse directly', () => {
  const before = freeze(createGame(DEFAULT_GAME_CONFIG, () => 0));
  const result = step(before, 'left', neverRandom);
  assert.deepEqual(result.state.snake[0], { x: 11, y: 9 });
  assert.equal(result.state.direction, 'right');
  assert.equal(result.state.snake.length, 9);
  assert.deepEqual(before.snake[0], { x: 10, y: 9 });
  assert.deepEqual(result.events, []);
});
test('eating grows once, adds five points and replaces the fruit outside the body', () => {
  const state = freeze({ ...createGame(DEFAULT_GAME_CONFIG, () => 0), food: { x: 11, y: 9 }, score: 30 });
  const result = step(state, null, () => 0.999);
  assert.equal(result.state.score, 35);
  assert.equal(result.state.snake.length, 10);
  assert.deepEqual(result.events, [{ type: 'foodEaten', score: 35 }]);
  assert.ok(!result.state.snake.some(cell => cell.x === result.state.food.x && cell.y === result.state.food.y));
  assert.equal(state.snake.length, 9);
});
test('walls end the round without moving or wrapping the snake', () => {
  const state = freeze({
    ...createGame({ columns: 4, rows: 4, initialLength: 2 }, () => 0),
    snake: [{ x: 3, y: 1 }, { x: 2, y: 1 }],
  });
  const result = step(state, null, neverRandom);
  assert.equal(result.state.status, 'lost');
  assert.equal(result.state.collision, 'wall');
  assert.deepEqual(result.state.snake, state.snake);
  assert.deepEqual(result.events, [{ type: 'gameOver', reason: 'wall' }]);
  assert.deepEqual(step(result.state, 'up', neverRandom), { state: result.state, events: [] });
});
test('body collisions include all occupied cells except a vacating tail', () => {
  const base = createGame({ columns: 4, rows: 4, initialLength: 2 }, () => 0);
  const loop = [{ x: 1, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 2 }, { x: 2, y: 1 }];
  const allowed = step(freeze({ ...base, snake: loop, direction: 'up' }), 'right', neverRandom);
  assert.equal(allowed.state.status, 'running');
  assert.deepEqual(allowed.state.snake[0], { x: 2, y: 1 });
  const blocked = step(freeze({ ...base, snake: [...loop, { x: 3, y: 1 }], direction: 'up' }), 'right', neverRandom);
  assert.equal(blocked.state.collision, 'self');
  const growth = step(freeze({ ...base, snake: loop, direction: 'up', food: { x: 2, y: 1 } }), 'right', neverRandom);
  assert.equal(growth.state.collision, 'self');
});
test('filling the board wins without another random sample or spawn loop', () => {
  const full = {
    ...createGame({ columns: 4, rows: 2, initialLength: 2 }, () => 0),
    snake: [{ x: 2, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 1 }],
    food: { x: 3, y: 0 }, score: 50,
  };
  const result = step(freeze(full), null, neverRandom);
  assert.equal(result.state.status, 'won');
  assert.equal(result.state.food, null);
  assert.equal(result.state.snake.length, 8);
  assert.equal(result.state.score, 55);
  assert.deepEqual(result.events, [{ type: 'foodEaten', score: 55 }, { type: 'boardCompleted' }]);
  assert.deepEqual(step(result.state, null, neverRandom).events, []);
});
test('free-cell sampling covers the first and last free cell and rejects invalid sources', () => {
  const config = { columns: 4, rows: 2, initialLength: 2 };
  assert.deepEqual(createGame(config, () => 0).food, { x: 0, y: 0 });
  assert.deepEqual(createGame(config, () => 1 - Number.EPSILON).food, { x: 3, y: 1 });
  for (const sample of [NaN, Infinity, -0.1, 1]) assert.throws(() => createGame(config, () => sample), RangeError);
  for (const bad of [{ columns: 3 }, { rows: 0 }, { initialLength: 1 }, { columns: 1000, rows: 1000 }, { rows: 2.5 }]) {
    assert.throws(() => createGame({ ...DEFAULT_GAME_CONFIG, ...bad }, () => 0), RangeError);
  }
});
