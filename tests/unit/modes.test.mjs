import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step, advanceEffects, refillFood, spawnSpecial, DEFAULT_GAME_CONFIG, legalDirections, collisionFor, isOpposite } from '../../src/game/index.ts';
import { ARENAS, LEVELS, rulesForLevel, rulesForCustom, defaultCustom, randomCustom, validateLevels } from '../../src/levels/index.ts';
import { createClassicSession } from '../../src/play/index.ts';
import { createClassicApp } from '../../src/app/index.ts';
import { defaultData } from '../../src/storage/index.ts';
const random = () => 0;
const base = options => createGame(DEFAULT_GAME_CONFIG, random, options);
const ahead = { x: 11, y: 9 };
function routeTo(game, target) {
  const blocked = new Set([...game.rules.obstacles, ...game.rules.breakables.map(c => c.position), ...game.snake.slice(0, -1)].map(c => c.x + ':' + c.y));
  if (game.rules.exit && !game.gateOpen) blocked.add(game.rules.exit.x + ':' + game.rules.exit.y);
  const queue = [{ ...game.snake[0], first: null }], seen = new Set([game.snake[0].x + ':' + game.snake[0].y]);
  for (let i = 0; i < queue.length; i++) for (const [direction, dx, dy] of [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]]) {
    if (!i && isOpposite(game.direction, direction)) continue;
    const x = queue[i].x + dx, y = queue[i].y + dy, id = x + ':' + y;
    if (x < 0 || y < 0 || x >= game.config.columns || y >= game.config.rows || blocked.has(id) || seen.has(id)) continue;
    const first = queue[i].first ?? direction;
    if (x === target.x && y === target.y) return first;
    seen.add(id); queue.push({ x, y, first });
  }
  return null;
}
test('ten independent variable arenas are reused across five tiers, with connected floors', () => {
  validateLevels(); assert.equal(ARENAS.length, 10); assert.equal(LEVELS.length, 50);
  assert.equal(new Set(ARENAS.map(a => a.name)).size, 10);
  for (let i = 0; i < LEVELS.length; i++) {
    const level = LEVELS[i], game = createGame(level.config, random, rulesForLevel(i));
    assert.equal(game.snake.length, 9); assert.equal(game.extraFood.length, 4);
    assert.equal(level.arena, i % 10); assert.equal(level.tier, Math.floor(i / 10));
    assert.deepEqual(level.obstacles, ARENAS[i % 10].obstacles);
    for (const food of [game.food, ...game.extraFood]) assert.ok(![...game.snake, ...game.rules.obstacles, ...game.rules.breakables.map(c => c.position), game.rules.exit].some(c => c.x === food.x && c.y === food.y));
  }
});
test('custom chooses food bounds and random growth, edge traversal remains optional', () => {
  const settings = { ...defaultCustom(), fruits: 5, wrap: true, growth: 'random' }, config = ARENAS[settings.layout].config;
  const game = createGame(config, random, rulesForCustom(settings));
  assert.equal(game.rules.fruitCount, 5); assert.equal(game.rules.maxFood, 10);
  const atEdge = { ...game, snake: [{ x: config.columns - 1, y: 0 }, { x: config.columns - 2, y: 0 }], direction: 'right' };
  assert.deepEqual(step(atEdge, null, random).state.snake[0], { x: 0, y: 0 });
  const plain = base({ mode: 'custom', growth: 'random', maxFood: 5 });
  const result = step({ ...plain, food: ahead }, null, () => 0.999);
  assert.equal(result.state.snake.length, 14); assert.equal(result.state.score, 25); assert.equal(result.state.food, null);
  assert.deepEqual(randomCustom(random), { ...defaultCustom(), speedUp: false, layout: 0, fruits: 1, growth: 'classic', obstacles: false, items: false, wrap: false, seconds: 0 });
  assert.throws(() => randomCustom(() => 1), RangeError);
});
test('Adventure rebounds and stuns on a wall, but a true static dead end loses', () => {
  const game = base({ mode: 'adventure' });
  const atWall = { ...game, snake: [{ x: 29, y: 9 }, { x: 28, y: 9 }, { x: 27, y: 9 }], previousTail: { x: 26, y: 9 } };
  const hit = step(atWall, null, random);
  assert.deepEqual(hit.state.snake[0], { x: 28, y: 9 }); assert.equal(hit.state.snake.length, 3); assert.equal(hit.state.stunMs, 1000);
  assert.equal(step(hit.state, 'up', random).state, hit.state);
  const trapped = { ...atWall, rules: { ...game.rules, obstacles: [{ x: 29, y: 8 }, { x: 29, y: 10 }] } };
  assert.equal(step(trapped, null, random).state.collision, 'trapped');
  const occupiedTail = step({ ...atWall, food: atWall.previousTail }, null, random).state;
  assert.deepEqual(occupiedTail.snake[0], atWall.snake[0]);
  assert.deepEqual(occupiedTail.food, atWall.previousTail); assert.equal(occupiedTail.stunMs, 1000);
});
test('growth stops at 149 without awarding unperformed iterations and invalid time or exits are rejected', () => {
  const config = { columns: 20, rows: 10, initialLength: 9 };
  const path = Array.from({ length: 148 }, (_, i) => ({ x: Math.floor(i / 20) % 2 ? 19 - i % 20 : i % 20, y: Math.floor(i / 20) })).reverse();
  const game = { ...createGame(config, random, { mode: 'custom', growth: 'random' }), snake: path, direction: 'left', food: { x: 11, y: 7 } };
  const grown = step(game, null, () => 0.999).state;
  assert.equal(grown.snake.length, 149); assert.equal(grown.score, 5); assert.equal(grown.growthSteps, 1);
  const capped = step({ ...grown, food: { x: 10, y: 7 } }, null, random).state;
  assert.equal(capped.snake.length, 149); assert.equal(capped.score, 5);
  assert.throws(() => advanceEffects(game, -1), RangeError);
  assert.throws(() => base({ mode: 'adventure', exit: { x: 2, y: 2 }, obstacles: [{ x: 1, y: 2 }, { x: 3, y: 2 }, { x: 2, y: 1 }, { x: 2, y: 3 }] }), /Unreachable exit/);
});
test('Adventure body bites cut the body and consume serum, while unprotected Custom loses', () => {
  const snake = [{ x: 4, y: 4 }, { x: 3, y: 4 }, { x: 3, y: 3 }, { x: 4, y: 3 }, { x: 5, y: 3 }, { x: 5, y: 4 }, { x: 5, y: 5 }];
  const game = { ...base({ mode: 'adventure' }), snake, direction: 'right', score: 50 };
  const cut = step(game, null, random);
  assert.equal(cut.state.snake.length, 5); assert.equal(cut.state.score, 47); assert.deepEqual(cut.state.snake[0], { x: 5, y: 4 });
  const custom = { ...game, rules: { ...game.rules, mode: 'custom' } };
  assert.equal(step(custom, null, random).state.status, 'lost');
  const serum = step({ ...custom, serum: true }, null, random);
  assert.equal(serum.state.status, 'running'); assert.equal(serum.state.serum, false);
});
test('gate stays open after shrinking and victory requires entering it', () => {
  const game = base({ mode: 'adventure', exit: { x: 12, y: 9 }, targetLength: 10 });
  const grown = step({ ...game, food: ahead }, null, random).state;
  assert.equal(grown.gateOpen, true); assert.equal(grown.status, 'running');
  const shrunk = step({ ...grown, items: [{ position: { x: 11, y: 8 }, kind: 'diet' }] }, 'up', random).state;
  assert.ok(shrunk.snake.length < 10); assert.equal(shrunk.gateOpen, true);
  const atGate = { ...shrunk, snake: [{ x: 11, y: 9 }, { x: 10, y: 9 }, { x: 9, y: 9 }], direction: 'right', stunMs: 0 };
  assert.equal(step(atGate, null, random).state.status, 'won');
});
test('mushroom stops movement for 1500 ms, cuts with minimum length and subtracts points', () => {
  const game = { ...base({ mode: 'adventure', maxFood: 10 }), food: ahead, mushrooms: [ahead], score: 30 };
  const picked = step(game, null, () => 0.999).state;
  assert.equal(picked.stunMs, 1500); assert.equal(picked.snake.length, 5); assert.equal(picked.score, 21);
  assert.equal(step(picked, 'up', random).state, picked);
  assert.equal(advanceEffects(picked, 500).stunMs, 1000);
  assert.equal(advanceEffects(picked, 1500).stunMs, 0);
});
test('tempo effects use time budgets, replace each other, and pause their budget during stun', () => {
  let game = base({ mode: 'custom', items: true });
  game = step({ ...game, items: [{ kind: 'slow', position: ahead }] }, null, random).state;
  assert.equal(game.effectMs, 5000); assert.equal(game.effect, 'slow');
  game = advanceEffects({ ...game, stunMs: 1000 }, 250);
  assert.equal(game.effectMs, 5000); assert.equal(game.stunMs, 750);
  game = advanceEffects(game, 1000); assert.equal(game.effectMs, 4750);
  game = step({ ...game, items: [{ kind: 'fast', position: { x: 12, y: 9 } }] }, null, random).state;
  assert.equal(game.effect, 'fast'); assert.equal(game.effectMs, 5000);
  assert.equal(advanceEffects(game, 5000).effect, null);
});
test('six Custom specials spawn with a maximum of three, Adventure omits serum', () => {
  const kinds = new Set();
  for (let i = 0; i < 6; i++) {
    const game = spawnSpecial(base({ mode: 'custom', items: true }), () => (i + 0.1) / 6);
    kinds.add(game.items[0].kind);
  }
  assert.equal(kinds.size, 6);
  let game = base({ mode: 'adventure', items: true });
  for (let i = 0; i < 8; i++) game = spawnSpecial(game, () => 0.999);
  assert.equal(game.items.length, 3); assert.ok(game.items.every(i => i.kind !== 'serum'));
  assert.equal(spawnSpecial(base({ mode: 'custom', items: false }), random).items.length, 0);
});
test('arrow creates one raised crossing, forces its exit, and does not pass walls', () => {
  const snake = [{ x: 4, y: 4 }, { x: 3, y: 4 }, { x: 3, y: 3 }, { x: 4, y: 3 }, { x: 5, y: 3 }, { x: 5, y: 4 }, { x: 5, y: 5 }];
  const game = { ...base({ mode: 'custom' }), snake, arrow: true };
  const bridge = step(game, null, random).state;
  assert.equal(bridge.arrow, false); assert.equal(bridge.snake[0].raised, true);
  assert.deepEqual(legalDirections(bridge), ['right']);
  const beyond = step(bridge, 'up', random).state;
  assert.deepEqual(beyond.snake[0], { x: 6, y: 4 }); assert.ok(beyond.snake.some(c => c.raised));
  const wall = { ...game, rules: { ...game.rules, obstacles: [{ x: 6, y: 4 }] } };
  assert.equal(step(wall, null, random).state.status, 'lost');
});
test('bridge exits obey edge traversal on the right and bottom borders', () => {
  for (const [snake, direction, expected] of [
    [[{ x: 28, y: 9 }, { x: 27, y: 9 }, { x: 27, y: 8 }, { x: 28, y: 8 }, { x: 29, y: 8 }, { x: 29, y: 9 }, { x: 29, y: 10 }], 'right', { x: 0, y: 9 }],
    [[{ x: 9, y: 16 }, { x: 9, y: 15 }, { x: 8, y: 15 }, { x: 8, y: 16 }, { x: 8, y: 17 }, { x: 9, y: 17 }, { x: 10, y: 17 }], 'down', { x: 9, y: 0 }],
  ]) {
    const game = { ...base({ mode: 'custom', wrap: true }), snake, direction, arrow: true };
    const crossing = step(game, null, random).state;
    assert.equal(crossing.status, 'running'); assert.equal(crossing.snake[0].raised, true);
    const exited = step(crossing, null, random).state;
    assert.equal(exited.status, 'running'); assert.deepEqual(exited.snake[0], expected);
    assert.equal(step({ ...game, rules: { ...game.rules, wrap: false } }, null, random).state.status, 'lost');
  }
});
test('diet and twister respect minimum length and reverse a body with pending growth', () => {
  const game = base({ mode: 'custom' });
  const diet = step({ ...game, score: 30, items: [{ kind: 'diet', position: ahead }] }, null, random).state;
  assert.equal(diet.snake.length, 5); assert.equal(diet.score, 21);
  const short = step({ ...game, snake: game.snake.slice(0, 3), items: [{ kind: 'diet', position: ahead }] }, null, random).state;
  assert.equal(short.snake.length, 3); assert.equal(short.score, 0);
  const grown = step({ ...game, rules: { ...game.rules, growth: 'random', maxFood: 5 }, food: ahead }, null, () => 0.999).state;
  const reversed = step({ ...grown, items: [{ kind: 'twister', position: { x: 12, y: 9 } }] }, null, random).state;
  assert.equal(reversed.direction, 'left'); assert.equal(reversed.stunMs, 1000);
  const moving = step(advanceEffects(reversed, 1000), null, random).state;
  assert.equal(moving.status, 'running');
});
test('eight adjacent body cells crush a block, a large loose enclosure does not', () => {
  const body = [{ x: 3, y: 2 }, { x: 2, y: 2 }, { x: 2, y: 3 }, { x: 2, y: 4 }, { x: 3, y: 4 }, { x: 4, y: 4 }, { x: 4, y: 3 }, { x: 5, y: 3 }, { x: 5, y: 2 }];
  const game = { ...base({ mode: 'custom', items: true }), snake: body, direction: 'right', rules: { ...base({ mode: 'custom' }).rules, items: true, breakables: [{ position: { x: 3, y: 3 }, kind: 'stone' }] } };
  // Move into (4,2) while retaining the final needed neighbor (4,3).
  const result = step(game, null, random);
  assert.equal(result.state.rules.breakables.length, 0); assert.equal(result.state.score, 50); assert.ok(result.events.some(e => e.type === 'destroyed'));
  const missing = { ...game, snake: body.map(c => c.x === 2 && c.y === 4 ? { x: 1, y: 4 } : c) };
  assert.equal(step(missing, null, random).state.rules.breakables.length, 1);
});
test('all 50 stages have a legal completion witness with controlled fruit positions', () => {
  for (let i = 0; i < LEVELS.length; i++) {
    const level = LEVELS[i], w = level.config.columns, y = Math.floor(level.config.rows / 2);
    let game = createGame(level.config, random, rulesForLevel(i)), moves = 0;
    while (game.status === 'running' && moves < 300) {
      const head = game.snake[0];
      let d = head.y === y ? head.x === w - 1 ? 'up' : 'right' : head.x === 0 ? 'down' : 'left';
      if (game.gateOpen && head.x === w - 2 && head.y <= y - 1) d = 'up';
      const next = { x: head.x + (d === 'right' ? 1 : d === 'left' ? -1 : 0), y: head.y + (d === 'down' ? 1 : d === 'up' ? -1 : 0) };
      game = step({ ...game, food: game.gateOpen ? null : next, extraFood: [], mushrooms: [] }, d, random).state; moves++;
    }
    assert.equal(game.status, 'won', level.name); assert.ok(moves * 180 < level.seconds * 1000);
  }
});
test('a collected mushroom stops movement while its timer runs, pause preserves the stun', () => {
  const session = createClassicSession(() => 0.625);
  session.start('normal', { mode: 'custom', custom: { ...defaultCustom(), layout: 0, fruits: 1, obstacles: false, items: false, seconds: 60 } });
  for (let i = 0; i < 12; i++) session.advance(250);
  let previous = '';
  for (let i = 0; i < 3000 && !session.snapshot().game.stunMs; i++) {
    const game = session.snapshot().game, h = game.snake[0], id = h.x + ':' + h.y;
    if (id !== previous) { session.turn(routeTo(game, game.food) ?? routeTo(game, game.snake.at(-1)) ?? legalDirections(game)[0]); previous = id; }
    session.advance(20);
  }
  assert.equal(session.snapshot().game.stunMs, 1500);
  const before = session.snapshot(); session.advance(100);
  assert.deepEqual(session.snapshot().game.snake, before.game.snake);
  assert.equal(session.snapshot().remainingMs, before.remainingMs - 100);
  assert.equal(session.snapshot().game.stunMs, 1400);
  session.pause(); session.advance(250);
  assert.equal(session.snapshot().game.stunMs, 1400);
  session.resume(); for (let i = 0; i < 12; i++) session.advance(250);
  assert.equal(session.snapshot().remainingMs, before.remainingMs - 100);
  assert.equal(session.snapshot().game.stunMs, 1400);
});
for (const relaxed of [false, true]) test('Adventure unlocks the next arena and carries score, relaxed=' + relaxed, () => {
  let saved = { ...defaultData(), reference: false, camera: 'top' };
  const app = createClassicApp({ view: { update() {}, moveFocus() {}, selectedCommand() {} }, drawing: { drawGame() {} },
    storage: { load: () => ({ data: saved, ok: true, message: '' }), save: data => { saved = data; return { data, ok: true, message: '' }; } },
    audio: { begin: async () => '', beep: async () => '', cue() {}, stop() {} }, platform: { info: () => ({}), requestExit: () => '' }, display: { setFullscreen: async () => '' },
    random, resetTiming() {}, clearInput() {}, openDiagnostics() {} });
  app.command('campaign'); app.command(relaxed ? 'relaxed' : 'adventure');
  assert.equal(app.snapshot().round.remainingMs, relaxed ? null : 120000);
  for (let i = 0; i < 12; i++) app.frame(250);
  let previous = '';
  for (let i = 0; i < 6000 && app.snapshot().round.phase !== 'over'; i++) {
    const game = app.snapshot().round.game, head = game.snake[0], identity = head.x + ':' + head.y + ':' + game.food?.x + ':' + game.food?.y;
    if (identity !== previous) {
      const targets = game.gateOpen && game.rules.exit ? [game.rules.exit] : [game.food, ...game.extraFood];
      const direction = targets.map(c => c && routeTo(game, c)).find(Boolean) ?? routeTo(game, game.snake.at(-1)) ?? legalDirections(game).find(d => collisionFor(game, d) === null);
      if (direction) app.input({ kind: 'direction', direction }); previous = identity;
    }
    app.frame(20);
  }
  assert.equal(app.snapshot().round.game.status, 'won', JSON.stringify({ collision: app.snapshot().round.game.collision, score: app.snapshot().round.game.score, length: app.snapshot().round.game.snake.length, time: app.snapshot().round.remainingMs })); assert.equal(saved.adventureLevel, 1);
  const score = app.snapshot().round.game.score; app.command('nextLevel'); assert.equal(app.snapshot().round.game.score, score);
  assert.equal(app.snapshot().round.levelIndex, 1);
  assert.equal(app.snapshot().round.relaxed, relaxed);
  assert.equal(app.snapshot().round.game.rules.goalValue, relaxed ? 4 : 22);
  assert.equal(app.snapshot().round.game.fruitEaten, 0);
});

test('Custom collision switches are independent and the player can steer during a wall stun', () => {
  const snake = [{ x: 4, y: 4 }, { x: 3, y: 4 }, { x: 3, y: 3 }, { x: 4, y: 3 }, { x: 5, y: 3 }, { x: 5, y: 4 }, { x: 5, y: 5 }];
  for (const cutOnBite of [false, true]) for (const stunOnWall of [false, true]) {
    const rules = rulesForCustom({ ...defaultCustom(), obstacles: false, cutOnBite, stunOnWall });
    const game = base(rules);
    const bite = step({ ...game, snake }, null, random).state;
    assert.equal(bite.status, cutOnBite ? 'running' : 'lost');
    assert.equal(bite.snake.length, cutOnBite ? 5 : 7);
    const wall = step({ ...game, snake: [{ x: 29, y: 8 }, { x: 28, y: 8 }, { x: 27, y: 8 }] }, null, random).state;
    assert.equal(wall.status, stunOnWall ? 'running' : 'lost');
    assert.equal(wall.stunMs, stunOnWall ? 1000 : 0);
  }
  const session = createClassicSession(random);
  session.start('normal', { mode: 'custom', custom: { ...defaultCustom(), stunOnWall: true, obstacles: false } });
  for (let i = 0; i < 12; i++) session.advance(250);
  for (let i = 0; i < 12; i++) session.advance(180);
  assert.equal(session.snapshot().game.stunMs, 1000);
  session.turn('down');
  for (let i = 0; i < 4; i++) session.advance(250);
  session.advance(180);
  assert.equal(session.snapshot().game.direction, 'down');
  assert.equal(session.snapshot().game.status, 'running');
});
test('Custom counts fruits separately from growth, and score or length can win instantly', () => {
  for (const [goal, goalValue, win] of [['fruit', 3, false], ['score', 25, true], ['length', 12, true], ['endless', 0, false]]) {
    const rules = rulesForCustom({ ...defaultCustom(), growth: 'random', goal, goalValue, obstacles: false });
    const result = step({ ...base(rules), food: ahead }, null, () => 0.999);
    assert.equal(result.state.fruitEaten, 1); assert.equal(result.state.snake.length, 14);
    assert.equal(result.state.status, win ? 'won' : 'running');
    assert.equal(result.events.some(e => e.type === 'goalCompleted'), win);
    assert.ok(!result.events.some(e => e.type === 'levelCompleted'));
  }
  const game = base({ mode: 'custom', goal: 'fruit', goalValue: 3 });
  const result = step({ ...game, fruitEaten: 2, food: ahead, mushrooms: [ahead] }, null, random).state;
  assert.equal(result.fruitEaten, 2); assert.equal(result.status, 'running');
});
test('Custom exit requires entry after growth and cannot advance the campaign', () => {
  const rules = rulesForCustom({ ...defaultCustom(), obstacles: false, goal: 'gate', goalValue: 10 });
  const game = createGame(ARENAS[1].config, random, rules);
  const x = rules.exit.x, y = rules.exit.y;
  const snake = game.snake.map((_, i) => ({ x: x - 2 - i, y }));
  const grown = step({ ...game, snake, food: { x: x - 1, y } }, null, random).state;
  assert.equal(grown.gateOpen, true); assert.equal(grown.status, 'running');
  const end = step(grown, null, random);
  assert.equal(end.state.status, 'won'); assert.deepEqual(end.events, [{ type: 'goalCompleted' }]);
});

test('first relaxed arena can be beaten with one turn on a real session clock', () => {
  const session = createClassicSession(() => 0.9);
  session.start('fast', { mode: 'adventure', relaxed: true });
  for (let i = 0; i < 17; i++) session.advance(250);
  assert.equal(session.snapshot().game.fruitEaten, 2);
  session.turn('down');
  for (let i = 0; i < 3; i++) session.advance(250);
  assert.equal(session.snapshot().game.status, 'won');
  assert.equal(session.snapshot().game.fruitEaten, 3);
});

test('timed Custom goals allow collecting 30 fruits in 60 seconds with Plenty and Eden', () => {
  for (const fruits of [3, 5]) {
    const session = createClassicSession(random);
    const custom = { ...defaultCustom(), layout: 0, obstacles: false, items: false, cutOnBite: true,
      stunOnWall: true, fruits, seconds: 60, goal: 'fruit', goalValue: 30 };
    session.start('normal', { mode: 'custom', custom });
    for (let i = 0; i < 12; i++) session.advance(250);
    let lastHead;
    for (let i = 0; i < 3000 && session.snapshot().phase === 'playing'; i++) {
      const game = session.snapshot().game;
      if (game.snake[0] !== lastHead) {
        assert.ok(1 + game.extraFood.length >= game.rules.fruitCount);
        const turn = [game.food, ...game.extraFood].map(food => routeTo(game, food)).find(Boolean)
          ?? legalDirections(game).find(d => !collisionFor(game, d)) ?? legalDirections(game)[0];
        if (turn) session.turn(turn);
        lastHead = game.snake[0];
      }
      session.advance(20);
    }
    assert.equal(session.snapshot().game.fruitEaten, 30);
    assert.equal(session.snapshot().game.status, 'won');
  }
});
