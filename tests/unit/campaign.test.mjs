import test from 'node:test';
import assert from 'node:assert/strict';
import { destination, legalDirections, step } from '../../src/game/index.ts';
import { createClassicSession, validCheckpoint } from '../../src/play/index.ts';

// Plan the next turn on a copy. Reference turns take effect after the current field.
function nextTurn(game) {
  const key = c => 100 * c.y + c.x;
  const food = [game.food, ...game.extraFood].filter(c => c &&
    !game.mushrooms.some(m => key(c) === key(m)));
  const goals = new Set((game.gateOpen ? [game.rules.exit] : food).map(key));
  const seen = new Set([...game.snake, ...game.rules.obstacles,
    ...game.rules.breakables.map(b => b.position), ...game.items.map(i => i.position),
    ...game.mushrooms, ...(game.gateOpen ? [] : [game.rules.exit])].map(key));
  const valid = legalDirections(game);
  const queue = [];
  for (const direction of valid) {
    const id = key(destination(game, direction));
    if (seen.has(id)) continue;
    queue.push([id, direction]);
    seen.add(id);
  }
  // The border is solid except for the open exit, which ends the search.
  for (const [id, direction] of queue) {
    if (goals.has(id)) return direction;
    for (const neighbor of [id + 1, id - 1, id + 100, id - 100]) {
      if (seen.has(neighbor)) continue;
      seen.add(neighbor);
      queue.push([neighbor, direction]);
    }
  }
  return valid.includes(game.direction) ? game.direction : valid[0];
}

function playArena(levelIndex, seed) {
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const session = createClassicSession(random);
  session.start('normal', { mode: 'adventure', reference: true, levelIndex });
  let last = null;
  for (let tick = 0; tick < 7200; tick++) {
    const { game, phase } = session.snapshot();
    if (phase === 'over') return game.status === 'won';
    if (phase === 'playing' && last !== game.snake && !game.stunMs) {
      last = game.snake;
      const next = step(game, null, () => 0.33).state;
      if (!next.stunMs && next.status === 'running') {
        const direction = nextTurn(next);
        if (direction && direction !== game.direction) session.turn(direction);
      }
    }
    if (tick % 100 === 0) assert.ok(validCheckpoint(session.checkpoint(), 'adventure'));
    session.advance(50);
  }
  return false;
}
test('all 50 reference stages can be completed using turns alone and unmodified food placement', () => {
  for (let i = 0; i < 50; i++) {
    assert.ok([1, 2, 3, 4, 5, 6].some(seed => playArena(i, seed + i * 200)), 'Stage ' + (i + 1));
  }
});
