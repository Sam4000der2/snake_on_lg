import test from 'node:test';
import assert from 'node:assert/strict';
import { createDiagnosticApp } from '../../src/app/index.ts';
import { defaultData } from '../../src/storage/index.ts';

function fixture(overrides = {}) {
  let selected = 'start';
  let saved = defaultData();
  const calls = { resets: 0, cleared: 0, audioStops: 0, beeps: 0 };
  const ports = {
    view: { update() {}, moveFocus() {}, selectedCommand: () => selected },
    drawing: { draw() {} },
    storage: {
      load: () => ({ data: saved, ok: true, message: 'loaded' }),
      save: value => { saved = value; return { data: value, ok: true, message: 'saved' }; },
    },
    audio: { beep: async () => { calls.beeps++; return 'played'; }, stop: () => { calls.audioStops++; } },
    platform: { info: () => ({ environment: 'test', userAgent: 'test', viewport: '1920 × 1080' }), requestExit: () => 'exit requested' },
    resetTiming: () => { calls.resets++; },
    clearInput: () => { calls.cleared++; },
    ...overrides,
  };
  return { app: createDiagnosticApp(ports), calls, select: value => { selected = value; } };
}
test('controller starts, steers, pauses, resumes and returns home through actions', () => {
  const { app, select } = fixture();
  app.input({ kind: 'confirm' });
  assert.equal(app.snapshot().running, true);
  app.input({ kind: 'direction', direction: 'up' });
  app.frame(180);
  assert.deepEqual(app.probe().trail[0], { x: 12, y: 8 });
  app.input({ kind: 'back' });
  const paused = app.probe();
  app.frame(180);
  assert.deepEqual(app.probe(), paused);
  app.input({ kind: 'back' });
  assert.equal(app.snapshot().running, true);
  app.input({ kind: 'confirm' });
  select('home');
  app.input({ kind: 'confirm' });
  assert.equal(app.snapshot().route, 'home');
});
test('background pause clears timing and input, invalidating pending audio', async () => {
  let finish;
  const { app, calls } = fixture({
    audio: { beep: () => new Promise(resolve => { finish = resolve; }), stop() {} },
  });
  app.command('start');
  app.frame(100);
  app.inactive('hidden');
  app.command('resume');
  app.frame(80);
  assert.deepEqual(app.probe().trail[0], { x: 12, y: 9 });
  assert.ok(calls.cleared > 0);
  app.command('audio');
  app.command('beep');
  app.inactive('blur');
  finish('stale audio result');
  await Promise.resolve();
  assert.equal(app.snapshot().audioMessage, 'Audio angehalten.');
});
test('settings persist and mute prevents audio playback', async () => {
  const { app, calls } = fixture();
  app.command('storage'); app.command('save'); app.command('reload');
  assert.equal(app.snapshot().saved.probeCount, 1);
  app.command('audio'); app.command('mute'); app.command('beep');
  await Promise.resolve();
  assert.equal(calls.beeps, 0);
  app.command('mute'); app.command('beep');
  await Promise.resolve();
  assert.equal(calls.beeps, 1);
  assert.equal(app.snapshot().audioMessage, 'played');
});
test('event log stays bounded and exit requires a separate confirmation', () => {
  const { app } = fixture();
  for (let n = 0; n < 100; n++) app.trace('event ' + n);
  assert.equal(app.snapshot().events.length, 5);
  app.input({ kind: 'back' });
  assert.equal(app.snapshot().route, 'exit');
  assert.notEqual(app.snapshot().message, 'exit requested');
  app.command('confirmExit');
  assert.equal(app.snapshot().message, 'exit requested');
});
