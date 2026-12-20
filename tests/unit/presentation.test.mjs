import test from 'node:test';
import assert from 'node:assert/strict';
import { createAudio, synthesizeMusic } from '../../src/audio/index.ts';
import { createFullscreen } from '../../src/platform/index.ts';
import { createStorage, defaultData } from '../../src/storage/index.ts';

test('public-domain music renders audible finite PCM with headroom and smooth loop boundaries', () => {
  const samples = synthesizeMusic(8000);
  assert.ok(samples.length > 8000 * 20 && samples.length < 8000 * 60);
  let energy = 0, peak = 0;
  for (const sample of samples) { assert.ok(Number.isFinite(sample)); energy += sample * sample; peak = Math.max(peak, Math.abs(sample)); }
  assert.ok(energy / samples.length > 0.001); assert.ok(peak < 1);
  assert.equal(samples[0], 0); assert.ok(Math.abs(samples.at(-1)) < 0.001);
  assert.throws(() => synthesizeMusic(0), RangeError);
});
function audioContext() {
  const nodes = [], gains = [];
  const context = {
    state: 'running', currentTime: 0, destination: {},
    resume: async () => { context.state = 'running'; }, suspend: async () => { context.state = 'suspended'; },
    createBuffer: () => ({ copyToChannel() {} }),
    createBufferSource: () => node('music'), createOscillator: () => node('effect'),
    createGain: () => { const gain = { gain: { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {} }, connect() {}, disconnect() {} }; gains.push(gain); return gain; },
  };
  function node(kind) { const result = { kind, frequency: { value: 0 }, starts: 0, stops: 0, connect() {}, disconnect() {}, start() { result.starts++; }, stop() { result.stops++; } }; nodes.push(result); return result; }
  return { context, nodes, gains };
}
test('music and effect volumes are independent; end jingles stop music and background stops every source', async () => {
  const { context, nodes, gains } = audioContext(), audio = createAudio(() => context);
  await audio.begin({ music: true, musicVolume: 40, effectsVolume: 0 });
  assert.equal(nodes[0].kind, 'music'); assert.equal(nodes[0].loop, true); assert.equal(gains[0].gain.value, 0.12);
  audio.cue('eat'); assert.equal(nodes.length, 1);
  await audio.begin({ music: true, musicVolume: 20, effectsVolume: 60 });
  const music = nodes.at(-1); audio.cue('lose'); assert.equal(music.stops, 1);
  assert.equal(nodes.filter(node => node.kind === 'effect').length, 3);
  audio.stop(); assert.equal(context.state, 'suspended'); assert.ok(nodes.every(node => node.stops > 0));
});
test('a late failed music resume cannot stop a newer audio request', async () => {
  const { context, nodes } = audioContext(), pending = [];
  context.resume = () => new Promise((resolve, reject) => pending.push({ resolve: () => { context.state = 'running'; resolve(); }, reject }));
  const audio = createAudio(() => context);
  const old = audio.begin({ music: true, musicVolume: 40, effectsVolume: 60 });
  const current = audio.begin({ music: false, musicVolume: 0, effectsVolume: 60 });
  pending[1].resolve(); await current;
  pending[0].reject(new Error('late rejection')); await old;
  audio.cue('eat'); assert.equal(nodes.length, 2);
});
test('fullscreen handles actual enter/exit, unsupported environments and denied browser requests', async () => {
  let entries = 0, exits = 0;
  const doc = { fullscreenEnabled: true, fullscreenElement: null,
    documentElement: { requestFullscreen: async () => { entries++; doc.fullscreenElement = {}; } },
    exitFullscreen: async () => { exits++; doc.fullscreenElement = null; } };
  const display = createFullscreen(doc);
  await display.setFullscreen(true); await display.setFullscreen(true); assert.equal(entries, 1);
  await display.setFullscreen(false); assert.equal(exits, 1);
  assert.match(await createFullscreen({ documentElement: {} }).setFullscreen(true), /aktiviert/);
  doc.documentElement.requestFullscreen = async () => { throw new Error('Denied'); };
  assert.match(await display.setFullscreen(true), /nicht verfügbar/);
});
test('older profiles acquire presentation and game-mode defaults; bad new values are rejected', () => {
  const old = { version: 2, muted: true, probeCount: 8, difficulty: 'easy', highScores: { easy: 20, normal: 0, fast: 0 }, controlMode: 'pointer', pointerSensitivity: 5 };
  const load = value => createStorage(() => ({ getItem: key => key.endsWith('.v2') ? JSON.stringify(value) : null, setItem() {} })).load();
  assert.deepEqual(load(old).data, { ...defaultData(), ...old, highScores: defaultData().highScores, legacyHighScores: old.highScores, legacyModeHighScores: defaultData().modeHighScores });
  for (const patch of [{ musicVolume: -1 }, { effectsVolume: 99 }, { snakeColor: 'blue' }, { snakePattern: null }, { fullscreen: 1 }, { custom: { ...defaultData().custom, fruits: 0 } }, { adventureLevel: 50 }, { modeHighScores: { adventure: -1, custom: 0 } }]) assert.equal(load({ ...defaultData(), ...patch }).ok, false);
});

test('a terminal cue invalidates delayed music startup without reopening audio after Game over', async () => {
  for (const cue of ['lose', 'win']) {
    const { context, nodes } = audioContext(); let complete;
    context.state = 'suspended';
    context.resume = () => new Promise(resolve => { complete = () => { context.state = 'running'; resolve(); }; });
    const audio = createAudio(() => context);
    const pending = audio.begin({ music: true, musicVolume: 40, effectsVolume: 60 });
    audio.cue(cue); complete();
    assert.match(await pending, /abgebrochen/);
    assert.equal(nodes.length, 0); assert.equal(context.state, 'suspended');
  }
});

test('fullscreen settles the last preference after delayed entry or exit, including a third toggle', async () => {
  for (const third of [false, true]) {
    let enter, exit, entries = 0, exits = 0;
    const doc = { fullscreenEnabled: true, fullscreenElement: null,
      documentElement: { requestFullscreen: () => { entries++; return new Promise(resolve => { enter = () => { doc.fullscreenElement = {}; resolve(); }; }); } },
      exitFullscreen: () => { exits++; return new Promise(resolve => { exit = () => { doc.fullscreenElement = null; resolve(); }; }); },
    };
    const display = createFullscreen(doc), first = display.setFullscreen(true), second = display.setFullscreen(false);
    const last = third ? display.setFullscreen(true) : second;
    enter(); await Promise.resolve();
    if (!third) exit();
    await Promise.all([first, second, last]);
    assert.equal(Boolean(doc.fullscreenElement), third); assert.equal(entries, 1); assert.equal(exits, third ? 0 : 1);
    if (third) {
      const off = display.setFullscreen(false), on = display.setFullscreen(true);
      exit(); await Promise.resolve(); enter(); await Promise.all([off, on]);
      assert.equal(Boolean(doc.fullscreenElement), true);
    }
  }
});

test('a no-op fullscreen request cannot swallow a following opposite request in the same event', async () => {
  const doc = { fullscreenEnabled: true, fullscreenElement: {},
    documentElement: { requestFullscreen: async () => { doc.fullscreenElement = {}; } },
    exitFullscreen: async () => { doc.fullscreenElement = null; } };
  const display = createFullscreen(doc);
  await Promise.all([display.setFullscreen(true), display.setFullscreen(false)]);
  assert.equal(doc.fullscreenElement, null);
  await Promise.all([display.setFullscreen(false), display.setFullscreen(true)]);
  assert.ok(doc.fullscreenElement);
});

test('position cues use stereo panning and cannot restart stopped audio', async () => {
  const { context, nodes } = audioContext(), panners = [];
  context.createStereoPanner = () => { const p = { pan: { value: 0 }, connect() {}, disconnect() {} }; panners.push(p); return p; };
  const audio = createAudio(() => context);
  audio.locate({ pan: 1, distance: 3, special: false }); assert.equal(nodes.length, 0);
  await audio.begin({ music: false, musicVolume: 0, effectsVolume: 60 });
  audio.locate({ pan: -0.75, distance: 3, special: true });
  assert.equal(panners[0].pan.value, -0.75); assert.equal(nodes[0].starts, 1);
  audio.stop(); audio.locate({ pan: 1, distance: 2, special: false });
  assert.equal(nodes.length, 1); assert.ok(nodes[0].stops >= 1);
});
