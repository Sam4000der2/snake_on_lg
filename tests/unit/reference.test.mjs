import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step, spawnSpecial, contactFraction, legalDirections } from '../../src/game/index.ts';
import { referenceCustom, referenceRules, classicConfig, classicOptions, CLASSIC_LAYOUTS, LEVELS } from '../../src/levels/index.ts';
import { createClassicSession, validCheckpoint } from '../../src/play/index.ts';
import { createStorage, defaultData } from '../../src/storage/index.ts';
import { createClassicApp } from '../../src/app/index.ts';
import { createGameCamera } from '../../src/render/index.ts';
import { createCamera, createTracker } from '../../src/camera/index.ts';

const random = () => 0.125;
const advance = (s, ms) => {
  for (let t = 0; t < ms; t += 50) (s.advance ?? s.frame)(Math.min(50, ms - t));
};
function fixture(data = defaultData()) {
  let raw = JSON.stringify(data);
  const store = { getItem: () => raw, setItem(_, value) { raw = value; } };
  const cues = [];
  const app = () => createClassicApp({
    storage: createStorage(() => store), view: { update() {}, moveFocus() {}, selectedCommand() {} },
    drawing: { drawGame() {} }, audio: { begin: async () => '', stop() {}, cue(sound) { cues.push(sound); } },
    platform: {}, display: {}, resetTiming() {}, clearInput() {}, openDiagnostics() {}, random,
  });
  return { app, cues, read: () => JSON.parse(raw) };
}
test('all standard stages have the expected floor, gate side, clear start and varying obstacles', () => {
  for (let i = 0; i < 50; i++) {
    const arena = CLASSIC_LAYOUTS[i % 10], { columns, rows } = arena.config;
    const floor = [218, 320, 319, 265, 222, 353, 344, 356, 327, 359][i % 10];
    const game = createGame(arena.config, random, referenceRules(i, random));
    const { obstacles, breakables, exit } = game.rules;
    assert.equal(columns * rows - obstacles.length - breakables.length - 1, floor);
    assert.equal(exit.x === 0 ? 'L' : exit.x === columns - 1 ? 'R' : exit.y === 0 ? 'U' : 'D', 'RDRLRUDLRD'[i % 10]);
    assert.deepEqual(game.snake[0], arena.start);
    assert.ok(legalDirections(game).includes('right'));
    assert.notDeepEqual(breakables, referenceRules(i, () => 0.95).breakables);
    const bare = referenceRules(i % 10, random, { ...referenceCustom(), layout: i % 10 });
    assert.equal(bare.breakables.length, 0);
    assert.equal(bare.obstacles.length, arena.interior.length + arena.border.length);
  }
});
test('classic defaults use a 20×11 floor, a 500 ms stride and fixed first fruit', () => {
  const s = createClassicSession(random);
  s.start('normal', { mode: 'classic', reference: true });
  assert.equal(22 * 13 - s.snapshot().game.rules.obstacles.length, 220);
  assert.deepEqual(s.snapshot().game.food, { x: 11, y: 6 });
  advance(s, 2250); s.hold('right');
  assert.equal(s.turn('up'), true); assert.equal(s.turn('left'), false);
  advance(s, 499); assert.deepEqual(s.snapshot().game.snake[0], { x: 10, y: 9 });
  advance(s, 1); assert.deepEqual(s.snapshot().game.snake[0], { x: 11, y: 9 });
  assert.equal(s.snapshot().game.direction, 'up');
  advance(s, 1500);
  const g = s.snapshot().game;
  assert.equal(g.score, 5);
  assert.ok(Math.abs(g.food.x - 11) >= 3 && Math.abs(g.food.y - 6) >= 3);
  assert.notEqual(g.lastFruit, 0);
});
test('every mode keeps a separate round across restarts, invalid slots do not erase other progress', () => {
  const f = fixture();
  for (const [mode, cmds] of [['classic', ['start']], ['adventure', ['campaign', 'adventure']], ['custom', ['custom', 'startCustom']]]) {
    const app = f.app();
    cmds.forEach(app.command); advance(app, 4100);
    const current = app.snapshot().round;
    app.command('pause'); app.command('saveHome');
    assert.equal(app.snapshot().route, 'home');
    const data = f.read();
    assert.ok(validCheckpoint(data.slots[mode], mode));
    const restart = f.app();
    restart.command('load'); restart.command('load' + mode[0].toUpperCase() + mode.slice(1));
    const loaded = restart.snapshot().round;
    assert.deepEqual(loaded.game, current.game);
    assert.equal(loaded.remainingMs, current.remainingMs);
    assert.equal(loaded.phase, 'ready');
  }
  const bad = f.read();
  assert.equal(Object.keys(bad.slots).length, 3);
  bad.slots.adventure.game.snake[0].x = -1;
  bad.highScores.normal = 99;
  const clean = fixture(bad).app().snapshot().saved;
  assert.deepEqual(Object.keys(clean.slots).sort(), ['classic', 'custom']);
  assert.equal(clean.highScores.normal, 99);
});
test('gate awards excess length and whole minutes, auto advances and loops stage five', () => {
  for (const index of [0, 9, 49]) {
    const session = createClassicSession(random);
    session.start('normal', { mode: 'adventure', levelIndex: index, reference: true });
    const data = session.checkpoint(), game = data.game, exit = game.rules.exit;
    const horizontal = exit.x === game.config.columns - 1;
    const head = { x: exit.x - Number(horizontal), y: exit.y - Number(!horizontal) };
    const snake = Array.from({ length: LEVELS[index].targetLength + 3 }, (_, i) =>
      ({ x: head.x - (horizontal ? 0 : Math.min(i, 2)), y: head.y - (horizontal ? Math.min(i, 2) : 0) }));
    const slots = { adventure: { ...data, remainingMs: 75000, game: { ...game, food: null, extraFood: [], fruitKinds: [], snake, gateOpen: true,
      direction: horizontal ? 'right' : 'down', score: 60 } } };
    const f = fixture({ ...defaultData(), adventureLevel: index, slots });
    const app = f.app();
    app.command('load'); app.command('loadAdventure'); advance(app, 3750);
    const result = app.snapshot();
    assert.equal(result.round.game.score, 67);
    assert.equal(result.round.levelIndex, index === 49 ? 40 : index + 1);
    assert.equal(result.saved.adventureCompleted, index === 49);
    assert.equal(result.saved.adventureLevel, Math.min(49, index + 1));
    assert.equal(result.round.phase, 'ready');
    assert.ok(result.saved.dates.adventure > 0);
    assert.match(result.message, /Torbonus \+7/);
  }
});
test('locked levels stay locked, choosing an older level preserves the highest arena', () => {
  const app = fixture({ ...defaultData(), adventureLevel: 26 }).app();
  app.command('campaign'); app.command('tiers'); app.command('tier4');
  assert.equal(app.snapshot().route, 'tiers');
  app.command('tier2'); app.command('adventure');
  assert.equal(app.snapshot().round.levelIndex, 10);
  assert.equal(app.snapshot().saved.adventureLevel, 26);
});
test('classic collisions, pickup scoring at length limit and exclusive special types', () => {
  const game = createGame(classicConfig, random, classicOptions);
  assert.equal(contactFraction({ ...game, snake: [{ x: 20, y: 8 }] }), 0.5);
  const wall = { ...game, snake: [{ x: 20, y: 8 }], rules: { ...game.rules, breakables: [{ position: { x: 21, y: 8 }, kind: 'crate' }] } };
  assert.equal(contactFraction(wall), 0.3125);
  const capped = { ...game, snake: [...game.snake, ...Array(140).fill(game.snake.at(-1))], food: { x: 11, y: 9 } };
  const result = step(capped, null, random);
  assert.equal(result.state.score, 5); assert.equal(result.state.snake.length, 149);
  const custom = createGame(classicConfig, random, referenceRules(0, random, { ...referenceCustom(), items: true }));
  const withSerum = spawnSpecial(custom, () => 0.999);
  assert.equal(withSerum.items[0].kind, 'serum');
  assert.notEqual(spawnSpecial(withSerum, () => 0.999).items[1].kind, 'arrow');
});
test('tracking camera keeps its inverse after a turn and resets on a large displacement', () => {
  const game = createGame(classicConfig, random, classicOptions), tracker = createTracker();
  for (const mode of ['fixed', 'chaser', 'first']) {
    createCamera(game, mode, 990, 594, null, 1, tracker, 16);
    const turned = { ...game, direction: 'up' };
    const cam = createCamera(turned, mode, 990, 594, game, 0.7, tracker, 16);
    const point = { x: 12, y: 5 }, projected = cam.project(point);
    const back = cam.target({ x: projected.x / 990, y: projected.y / 594 });
    assert.ok(Math.hypot(back.x - point.x, back.y - point.y) < 1e-8);
  }
});
test('a standard campaign from spawn through the first gate, without setting any game state', () => {
  const session = createClassicSession(random);
  session.start('normal', { mode: 'adventure', reference: true });
  const events = [];
  for (let t = 0; t < 2500; t++) {
    const { game: g, phase } = session.snapshot();
    if (phase === 'over') break;
    const distance = c => Math.abs(c.x - g.snake[0].x) + Math.abs(c.y - g.snake[0].y);
    const food = [g.food, ...g.extraFood].filter(c => c && !g.mushrooms.some(m => m.x === c.x && m.y === c.y));
    session.setTarget(g.gateOpen ? g.rules.exit : food.sort((a, b) => distance(a) - distance(b))[0] ?? null);
    events.push(...session.advance(50));
    if (t % 20 === 0) assert.ok(validCheckpoint(session.checkpoint(), 'adventure'));
  }
  assert.equal(session.snapshot().game.status, 'won');
  assert.ok(session.snapshot().remainingMs > 0);
  assert.ok(events.some(e => e.type === 'gateOpened'));
  assert.ok(events.some(e => e.type === 'levelCompleted'));
});
test('replacing a save is opt-in and custom random keeps boost and TV rules', () => {
  const custom = { ...referenceCustom(), speedUp: true, goal: 'fruit', goalValue: 3, stunOnWall: true };
  const f = fixture({ ...defaultData(), custom });
  const app = f.app();
  for (const cmd of ['newGame', 'custom', 'startCustom', 'pause', 'saveHome', 'newGame', 'custom', 'customRandom']) app.command(cmd);
  assert.equal(app.snapshot().route, 'replace');
  app.input({ kind: 'back' });
  assert.equal(app.snapshot().route, 'custom');
  assert.ok(f.read().slots.custom);
  app.command('customRandom'); app.command('confirmReplace');
  const next = app.snapshot().round;
  assert.equal(next.speedUp, true);
  assert.equal(next.game.rules.goal, 'fruit');
  assert.equal(next.game.rules.stunOnWall, true);
  assert.equal(next.custom.layout, 1);
  assert.deepEqual(next.custom, f.read().custom);
  assert.equal(f.read().slots.custom, undefined);
});
test('accelerating only after 300 ms and releasing does not rewind movement', () => {
  const s = createClassicSession(random);
  s.start('normal', { mode: 'adventure', reference: true });
  advance(s, 3250);
  s.hold('right'); advance(s, 300);
  assert.equal(s.snapshot().boosting, false);
  advance(s, 50); assert.equal(s.snapshot().boosting, true);
  const position = s.snapshot().progress;
  s.hold(null); advance(s, 25);
  assert.ok(s.snapshot().progress > position);
  const data = s.checkpoint();
  data.game.snake[1] = { x: 1, y: 1 };
  assert.equal(validCheckpoint(data, 'adventure'), false);
});
test('a pointer entering and leaving mid-step does not displace the rendered snake', () => {
  const session = createClassicSession(random);
  session.start('normal', { mode: 'classic', reference: true });
  advance(session, 3375);
  const tracker = createTracker();
  const saved = { ...defaultData(), controlMode: 'follow' };
  const pose = () => createGameCamera({ saved, round: session.snapshot() }, 990, 594, tracker, 0).segment(0);
  const before = pose();
  session.setTarget({ x: 0.6, y: 0.6 }, () => ({ x: 12, y: 8 }));
  assert.deepEqual(pose(), before);
  session.setTarget(null);
  assert.deepEqual(pose(), before);
});
test('a corrupt special type cannot reach the game through an otherwise valid checkpoint', () => {
  const s = createClassicSession(random);
  s.start('normal', { mode: 'custom', reference: true, custom: { ...referenceCustom(), items: true } });
  const slot = s.checkpoint();
  slot.game.items = [{ kind: 'slow', position: { x: 11, y: 9 } }];
  assert.ok(validCheckpoint(slot, 'custom'));
  slot.game.items[0].kind = ['slow'];
  assert.equal(validCheckpoint(slot, 'custom'), false);
  assert.equal(fixture({ ...defaultData(), slots: { custom: slot } }).app().snapshot().saved.slots.custom, undefined);
});
test('eating a mushroom resets Plenty and Eden refill time and freezes it during the stop', () => {
  for (const fruits of [3, 5]) {
    const s = createClassicSession(random);
    s.start('normal', { mode: 'custom', reference: true, custom: { ...referenceCustom(), fruits } });
    const data = s.checkpoint();
    data.foodMs = 4500;
    data.game.food = { x: 11, y: 9 };
    data.game.mushrooms = [data.game.food];
    assert.ok(validCheckpoint(data, 'custom'));
    s.restore(data); advance(s, 3750);
    assert.equal(s.snapshot().game.stunMs, 1500);
    assert.equal(s.checkpoint().foodMs, 2500);
    advance(s, 1500);
    assert.equal(s.checkpoint().foodMs, 2500);
    advance(s, 50);
    assert.equal(s.checkpoint().foodMs, 2450);
  }
});
test('the first frame ending a stun enforces the deadline before spending any leftover movement', () => {
  const s = createClassicSession(random);
  const custom = { ...referenceCustom(), seconds: 60, speedUp: true, goal: 'fruit', goalValue: 3 };
  s.start('fast', { mode: 'custom', reference: true, custom });
  const data = s.checkpoint();
  data.remainingMs = 5;
  Object.assign(data.game, { stunMs: 30, fruitEaten: 2, food: { x: 11, y: 9 } });
  assert.ok(validCheckpoint(data, 'custom'));
  s.restore(data); advance(s, 3250);
  s.boost(true);
  s.advance(10);
  assert.equal(s.snapshot().phase, 'playing');
  assert.equal(s.snapshot().remainingMs, 0);
  assert.deepEqual(s.advance(250), [{ type: 'gameOver', reason: 'time' }]);
  assert.equal(s.snapshot().game.fruitEaten, 2);
});
