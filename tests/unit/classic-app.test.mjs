import test from 'node:test';
import assert from 'node:assert/strict';
import { createClassicApp } from '../../src/app/index.ts';
import { defaultData, createStorage } from '../../src/storage/index.ts';

function fixture(overrides = {}) {
  let selected = 'start';
  // The legacy 180 ms control and score regressions run with the TV-Arcade rules.
  let saved = { ...defaultData(), camera: 'top', reference: false };
  const calls = { resets: 0, cleared: 0, stops: 0, diagnostics: 0, exits: 0, writes: 0 };
  const ports = {
    view: { update() {}, moveFocus() {}, selectedCommand: () => selected },
    drawing: { drawGame() {} },
    storage: {
      load: () => ({ data: saved, ok: true, message: 'loaded' }),
      save: value => { saved = value; calls.writes++; return { data: value, ok: true, message: 'saved' }; },
    },
    audio: { beep: async () => 'tone', begin: async () => 'ready', cue() {}, stop: () => { calls.stops++; } },
    display: { setFullscreen: async () => 'display changed' },
    platform: { info: () => ({ environment: 'test', userAgent: 'test', viewport: '1920 × 1080' }), requestExit: () => { calls.exits++; return 'exit requested'; } },
    random: () => 272.25 / 531,
    resetTiming: () => { calls.resets++; },
    clearInput: () => { calls.cleared++; },
    openDiagnostics: () => { calls.diagnostics++; },
    ...overrides,
  };
  return { app: createClassicApp(ports), calls, select: value => { selected = value; }, ports };
}
function advance(app, milliseconds) {
  for (let remaining = milliseconds; remaining > 0; remaining -= Math.min(20, remaining)) app.frame(Math.min(20, remaining));
}
test('relative pointer gestures remain world directions in a perspective camera', () => {
  const { app } = fixture();
  app.command('settings'); app.command('controls'); app.command('presentation'); app.command('camera');
  app.command('home'); app.command('start'); advance(app, 3000);
  app.input({ kind: 'direction', direction: 'up', source: 'pointer' }); advance(app, 180);
  assert.equal(app.snapshot().round.game.direction, 'up');
  assert.equal(app.snapshot().saved.camera, 'chaser');
});
test('relative remote curves use the last queued heading, including repeated left taps', () => {
  for (const [second, expected] of [['right', 'right'], ['left', 'left']]) {
    const { app } = fixture();
    app.command('settings'); app.command('presentation'); app.command('camera');
    app.command('home'); app.command('start'); advance(app, 3000);
    app.input({ kind: 'direction', direction: 'left' }); app.input({ kind: 'direction', direction: second });
    advance(app, 180); assert.equal(app.snapshot().round.game.direction, 'up');
    advance(app, 180); assert.equal(app.snapshot().round.game.direction, expected);
  }
});
test('a complete Classic round counts down, eats, saves a record, ends and restarts', () => {
  const { app, calls } = fixture();
  app.input({ kind: 'confirm' });
  assert.equal(app.snapshot().round.phase, 'ready');
  advance(app, 3000);
  assert.equal(app.snapshot().round.phase, 'playing');
  advance(app, 180);
  assert.equal(app.snapshot().round.game.score, 5);
  assert.equal(app.snapshot().round.game.snake.length, 10);
  assert.equal(app.snapshot().saved.highScores.normal, 5);
  assert.equal(calls.writes, 1);
  advance(app, 3600);
  assert.equal(app.snapshot().round.phase, 'over');
  assert.equal(app.snapshot().round.game.collision, 'wall');
  app.command('start');
  assert.equal(app.snapshot().round.phase, 'ready');
  assert.equal(app.snapshot().round.game.score, 0);
  assert.equal(app.snapshot().saved.highScores.normal, 5);
});
test('Home and restart require an explicit discard confirmation while a round is live', () => {
  const { app } = fixture();
  app.command('start'); advance(app, 3000);
  app.command('home');
  assert.equal(app.snapshot().route, 'discard');
  assert.equal(app.snapshot().pending, 'home');
  app.input({ kind: 'back' });
  assert.equal(app.snapshot().route, 'game');
  assert.equal(app.snapshot().round.phase, 'paused');
  app.command('restart');
  assert.equal(app.snapshot().pending, 'restart');
  app.command('confirmDiscard');
  assert.equal(app.snapshot().round.phase, 'ready');
  app.command('home'); app.command('confirmDiscard');
  assert.equal(app.snapshot().route, 'home');
  assert.equal(app.snapshot().round.phase, 'idle');
});
test('backgrounding clears a queued turn and resumes through a fresh countdown only', () => {
  const { app, calls } = fixture();
  app.command('start'); advance(app, 3000);
  app.input({ kind: 'direction', direction: 'up' });
  app.frame(100);
  app.inactive('blur');
  const previous = app.snapshot().round.game;
  advance(app, 200);
  assert.equal(app.snapshot().round.phase, 'paused');
  assert.deepEqual(app.snapshot().round.game, previous);
  assert.ok(calls.cleared > 0);
  app.input({ kind: 'back' });
  assert.equal(app.snapshot().round.phase, 'ready');
  advance(app, 3000);
  app.frame(80);
  assert.deepEqual(app.snapshot().round.game, previous);
  app.frame(100);
  assert.equal(app.snapshot().round.game.direction, 'right');
});
test('settings select independent speeds and best scores and stay out of an active round', () => {
  const { app } = fixture();
  app.command('settings');
  app.command('difficulty');
  assert.equal(app.snapshot().saved.difficulty, 'fast');
  app.command('mute');
  assert.equal(app.snapshot().saved.muted, true);
  app.command('home'); app.command('start'); advance(app, 3000); advance(app, 130);
  assert.equal(app.snapshot().saved.highScores.fast, 5);
  assert.equal(app.snapshot().saved.highScores.normal, 0);
  app.command('settings'); app.command('difficulty');
  assert.equal(app.snapshot().route, 'game');
  assert.equal(app.snapshot().saved.difficulty, 'fast');
});
test('diagnostics and exit are explicit menu actions and never discard a running round silently', () => {
  const { app, calls } = fixture();
  app.command('confirmExit');
  assert.equal(calls.exits, 0);
  app.command('diagnostics');
  assert.equal(calls.diagnostics, 1);
  app.activate(); app.input({ kind: 'back' });
  assert.equal(app.snapshot().route, 'exit');
  app.command('cancel'); assert.equal(app.snapshot().route, 'home');
  app.command('exit'); app.command('confirmExit');
  assert.equal(calls.exits, 1);
  app.command('cancel'); app.command('start'); app.command('diagnostics'); app.command('exit');
  assert.equal(calls.diagnostics, 1);
  assert.equal(app.snapshot().route, 'game');
});
test('unavailable storage preserves current-session settings and records across diagnostics', () => {
  const storage = createStorage(() => { throw new Error('Storage disabled'); });
  const { app } = fixture({ storage });
  app.command('settings'); app.command('reference'); app.command('difficulty'); app.command('mute'); app.command('home');
  app.command('start'); advance(app, 3000); advance(app, 130);
  assert.equal(app.snapshot().saved.highScores.fast, 5);
  app.command('home'); app.command('confirmDiscard');
  app.activate();
  assert.equal(app.snapshot().saved.difficulty, 'fast');
  assert.equal(app.snapshot().saved.muted, true);
  assert.equal(app.snapshot().saved.highScores.fast, 5);
});
test('selected controls filter gameplay sources while menus keep directional navigation', () => {
  const { app, ports } = fixture();
  let menuMoves = 0;
  ports.view.moveFocus = () => { menuMoves++; };
  app.command('settings'); app.command('controls'); app.command('sensitivity');
  assert.equal(app.snapshot().saved.controlMode, 'pointer');
  assert.equal(app.snapshot().saved.pointerSensitivity, 4);
  app.input({ kind: 'direction', direction: 'down' });
  app.input({ kind: 'direction', direction: 'down', source: 'pointer' });
  assert.equal(menuMoves, 1);
  app.command('home'); app.command('start'); advance(app, 3000);
  app.input({ kind: 'direction', direction: 'down' });
  app.input({ kind: 'direction', direction: 'up', source: 'pointer' });
  advance(app, 180);
  assert.equal(app.snapshot().round.game.direction, 'up');
  app.command('home'); app.command('confirmDiscard'); app.activate();
  assert.equal(app.snapshot().saved.controlMode, 'pointer');
  assert.equal(app.snapshot().saved.pointerSensitivity, 4);
  app.command('settings'); app.command('controls'); app.command('controls');
  for (let index = 0; index < 5; index++) app.command('sensitivity');
  assert.equal(app.snapshot().saved.pointerSensitivity, 4);
  app.command('home'); app.command('start'); advance(app, 3000);
  app.input({ kind: 'direction', direction: 'down', source: 'pointer' });
  app.input({ kind: 'direction', direction: 'up' });
  advance(app, 180);
  assert.equal(app.snapshot().round.game.direction, 'up');
});

test('a late audio activation never emits another countdown after the round has ended', async () => {
  let activate; const cues = [];
  const { app } = fixture({ audio: {
    begin: () => new Promise(resolve => { activate = resolve; }), beep: async () => '', stop() {}, cue: sound => cues.push(sound),
  } });
  app.command('start'); advance(app, 3000); advance(app, 4000);
  assert.equal(app.snapshot().round.phase, 'over'); assert.ok(cues.includes('lose'));
  const before = cues.length;
  activate('ready'); await Promise.resolve();
  assert.equal(cues.length, before);
});

test('confirmed restart keeps the random round without replacing saved Custom preferences', () => {
  const { app } = fixture({ random: () => 0.95 });
  const preferences = app.snapshot().saved.custom;
  app.command('custom'); app.command('customRandom');
  const before = app.snapshot().round;
  assert.equal(before.game.rules.goal, 'gate');
  assert.equal(before.game.rules.goalValue, 40);
  advance(app, 3250);
  app.command('restart'); app.command('confirmDiscard');
  const after = app.snapshot().round;
  assert.equal(after.phase, 'ready');
  assert.deepEqual(after.game.rules, before.game.rules);
  assert.equal(after.remainingMs, 180000);
  assert.equal(after.speedUp, before.speedUp);
  for (let i = 0; i < 732; i++) app.frame(250);
  assert.equal(app.snapshot().round.phase, 'over');
  app.command('start');
  assert.deepEqual(app.snapshot().round.game.rules, before.game.rules);
  app.command('home'); app.command('confirmDiscard');
  app.command('custom'); app.command('startCustom');
  assert.deepEqual(app.snapshot().saved.custom, preferences);
  assert.equal(app.snapshot().round.game.rules.goal, preferences.goal);
});
