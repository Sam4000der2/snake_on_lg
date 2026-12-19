import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step, DEFAULT_GAME_CONFIG, legalDirections, isOpposite } from '../../src/game/index.ts';
import { LEVELS, rulesForLevel, rulesForCustom, defaultCustom, randomCustom, validateLevels } from '../../src/levels/index.ts';
import { createClassicSession } from '../../src/play/index.ts';
import { createClassicApp } from '../../src/app/index.ts';
import { defaultData } from '../../src/storage/index.ts';

const random = () => 0;
test('all six original gardens have connected floors and distinct reachable exits', () => {
  validateLevels(DEFAULT_GAME_CONFIG);
  assert.equal(LEVELS.length, 6);
  assert.equal(new Set(LEVELS.map(level => level.name)).size, 6);
  for (let i = 0; i < LEVELS.length; i++) {
    const game = createGame(DEFAULT_GAME_CONFIG, random, rulesForLevel(i));
    assert.equal(game.rules.mode, 'adventure'); assert.equal(game.extraFood.length, 2);
    const occupied = [...game.snake, ...game.rules.obstacles, game.rules.exit];
    for (const food of [game.food, ...game.extraFood]) assert.ok(!occupied.some(cell => cell.x === food.x && cell.y === food.y));
  }
});
test('custom rules affect fruit count, obstacles and edge traversal without changing Classic', () => {
  const game = createGame(DEFAULT_GAME_CONFIG, random, rulesForCustom({ ...defaultCustom(), fruits: 5, wrap: true }));
  assert.equal(game.extraFood.length, 4); assert.ok(game.rules.obstacles.length > 0);
  const atEdge = { ...game, snake: [{ x: 29, y: 9 }, { x: 28, y: 9 }], direction: 'right' };
  assert.deepEqual(step(atEdge, null, random).state.snake[0], { x: 0, y: 9 });
  const classic = createGame(DEFAULT_GAME_CONFIG, random);
  assert.equal(classic.rules.wrap, false); assert.equal(classic.rules.items, false); assert.deepEqual(classic.extraFood, []);
  assert.deepEqual(randomCustom(() => 0), { layout: 0, fruits: 1, obstacles: false, items: false, wrap: false, seconds: 0 });
  assert.throws(() => randomCustom(() => 1), RangeError);
});
test('Adventure walls block a move while a real dead end ends the round', () => {
  const game = createGame(DEFAULT_GAME_CONFIG, random, rulesForLevel(0));
  const atWall = { ...game, snake: [{ x: 29, y: 9 }, { x: 28, y: 9 }] };
  assert.deepEqual(step(atWall, null, random).events, [{ type: 'blocked' }]);
  assert.equal(step(atWall, 'up', random).state.status, 'running');
  const trapped = { ...atWall, rules: { ...atWall.rules, obstacles: [{ x: 29, y: 8 }, { x: 29, y: 10 }] } };
  assert.deepEqual(legalDirections(trapped), []);
  assert.equal(step(trapped, null, random).state.collision, 'trapped');
});
test('the Adventure exit opens at the required length and wins only when entered', () => {
  const game = createGame(DEFAULT_GAME_CONFIG, random, { ...rulesForLevel(0), targetLength: 5, exit: { x: 11, y: 9 } });
  assert.equal(step(game, null, random).state, game);
  const long = { ...game, snake: [...game.snake, { x: 6, y: 9 }] };
  const result = step(long, null, random);
  assert.equal(result.state.status, 'won'); assert.deepEqual(result.events, [{ type: 'levelCompleted' }]);
});
test('power-ups spawn away from food, apply effects and expire after raster moves', () => {
  const game = createGame(DEFAULT_GAME_CONFIG, random, { mode: 'custom', items: true });
  const eaten = step({ ...game, score: 20, food: { x: 11, y: 9 } }, null, random);
  assert.equal(eaten.state.item.kind, 'clock');
  assert.notDeepEqual(eaten.state.item.position, eaten.state.food);
  const picked = step({ ...game, item: { kind: 'double', position: { x: 11, y: 9 } } }, null, random);
  assert.equal(picked.state.effect, 'double'); assert.equal(picked.state.effectMoves, 30);
  assert.deepEqual(picked.events, [{ type: 'itemCollected', kind: 'double' }]);
  const bonus = step({ ...picked.state, food: { x: 12, y: 9 } }, null, random);
  assert.equal(bonus.state.score, 20);
  const expired = step({ ...picked.state, effectMoves: 1 }, 'up', random);
  assert.equal(expired.state.effect, null);
});
test('timer excludes countdown, pauses and frame interruptions and expires deterministically', () => {
  const session = createClassicSession(random);
  session.start('normal', { mode: 'custom', custom: { ...defaultCustom(), seconds: 60, obstacles: false } });
  for (let i = 0; i < 12; i++) session.advance(250);
  assert.equal(session.snapshot().remainingMs, 60000);
  // Steer around a small square so no wall ends this timer test early.
  for (let i = 0; i < 239; i++) {
    session.setTarget({ x: 15, y: 8 }); session.advance(250);
  }
  assert.equal(session.snapshot().phase, 'playing');
  session.pause(); session.advance(250); assert.equal(session.snapshot().remainingMs, 250);
  session.resume(); for (let i = 0; i < 12; i++) session.advance(250);
  const events = session.advance(250);
  assert.equal(session.snapshot().game.collision, 'time'); assert.deepEqual(events, [{ type: 'gameOver', reason: 'time' }]);
});

function routeTo(game, target) {
  const head = game.snake[0];
  const blocked = new Set([...game.rules.obstacles, ...game.snake.slice(0, -1)].map(cell => cell.x + ':' + cell.y));
  if (game.rules.exit && game.snake.length < game.rules.targetLength) blocked.add(game.rules.exit.x + ':' + game.rules.exit.y);
  const queue = [{ ...head, first: null }], seen = new Set([head.x + ':' + head.y]);
  for (let i = 0; i < queue.length; i++) {
    const current = queue[i];
    for (const [direction, dx, dy] of [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]]) {
      if (i === 0 && isOpposite(game.direction, direction)) continue;
      const x = current.x + dx, y = current.y + dy, id = x + ':' + y;
      if (x < 0 || y < 0 || x >= game.config.columns || y >= game.config.rows || blocked.has(id) || seen.has(id)) continue;
      const first = current.first ?? direction;
      if (x === target.x && y === target.y) return first;
      seen.add(id); queue.push({ x, y, first });
    }
  }
  return null;
}
test('every Adventure garden can be completed through legal moves within its time budget', () => {
  for (let level = 0; level < LEVELS.length; level++) {
    let seed = 43 + level;
    const rng = () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; };
    let game = createGame(DEFAULT_GAME_CONFIG, rng, rulesForLevel(level)), moves = 0, duration = 0;
    while (game.status === 'running' && moves < 1500) {
      const ready = game.snake.length >= game.rules.targetLength;
      const targets = ready ? [game.rules.exit] : [game.food, ...game.extraFood];
      let direction = null;
      for (const target of targets) { if (target) direction = routeTo(game, target); if (direction) break; }
      direction ??= legalDirections(game)[0];
      duration += 180 * (game.effect === 'slow' ? 2 : 1);
      game = step(game, direction ?? null, rng).state; moves++;
    }
    assert.equal(game.status, 'won', LEVELS[level].name + ' after ' + moves + ' moves');
    assert.ok(duration < LEVELS[level].seconds * 1000, LEVELS[level].name + ' exceeds its time budget');
  }
});

test('the clock mushroom freezes only the timer and preserves that effect across a pause', () => {
  const session = createClassicSession(() => 0);
  session.start('normal', { mode: 'adventure', levelIndex: 0 });
  for (let i = 0; i < 12; i++) session.advance(250);
  for (let i = 0; i < 300 && session.snapshot().game.score < 30; i++) {
    const game = session.snapshot().game;
    session.turn(routeTo(game, game.food) ?? legalDirections(game)[0]); session.advance(180);
  }
  const item = session.snapshot().game.item;
  assert.equal(item?.kind, 'clock');
  for (let i = 0; i < 100 && !session.snapshot().freezeMs; i++) {
    const game = session.snapshot().game;
    session.turn(routeTo(game, item.position) ?? legalDirections(game)[0]); session.advance(180);
  }
  assert.equal(session.snapshot().freezeMs, 5000);
  const before = session.snapshot().remainingMs;
  session.pause(); session.advance(200); assert.equal(session.snapshot().remainingMs, before);
  session.resume(); for (let i = 0; i < 12; i++) session.advance(250);
  session.advance(100);
  assert.equal(session.snapshot().remainingMs, before); assert.equal(session.snapshot().freezeMs, 4900);
});

test('Adventure completion unlocks the next garden, saves its score and restarts the current level', () => {
  let saved = defaultData();
  const app = createClassicApp({
    view: { update() {}, moveFocus() {}, selectedCommand() {} }, drawing: { drawGame() {} },
    storage: { load: () => ({ data: saved, ok: true, message: '' }), save: data => { saved = data; return { data, ok: true, message: '' }; } },
    audio: { begin: async () => '', beep: async () => '', cue() {}, stop() {} },
    platform: { info: () => ({}), requestExit: () => '' }, display: { setFullscreen: async () => '' },
    random: () => 0, resetTiming() {}, clearInput() {}, openDiagnostics() {},
  });
  app.command('adventure'); for (let i = 0; i < 12; i++) app.frame(250);
  for (let i = 0; i < 800 && app.snapshot().round.phase !== 'over'; i++) {
    const game = app.snapshot().round.game;
    const targets = game.snake.length >= game.rules.targetLength ? [game.rules.exit] : [game.food, ...game.extraFood];
    const direction = targets.map(target => target && routeTo(game, target)).find(Boolean) ?? legalDirections(game)[0];
    if (direction) app.input({ kind: 'direction', direction });
    app.frame(180);
  }
  assert.equal(app.snapshot().round.game.status, 'won');
  assert.equal(saved.adventureLevel, 1); assert.ok(saved.modeHighScores.adventure >= 50);
  assert.equal(saved.highScores.normal, 0);
  const score = app.snapshot().round.game.score;
  app.command('nextLevel'); assert.equal(app.snapshot().round.levelIndex, 1); assert.equal(app.snapshot().round.game.score, score);
  app.command('restart'); app.command('confirmDiscard'); assert.equal(app.snapshot().round.levelIndex, 1);
  app.command('home'); app.command('confirmDiscard'); app.command('adventure');
  assert.equal(app.snapshot().round.levelIndex, 1);
});
