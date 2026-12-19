import test from 'node:test';
import assert from 'node:assert/strict';
import { createAudio } from '../../src/audio/index.ts';
import { createPlatform } from '../../src/platform/index.ts';

test('an audio resume completing after backgrounding cannot create a tone', async () => {
  let resume;
  let tones = 0;
  let suspensions = 0;
  const context = {
    resume: () => new Promise(resolve => { resume = resolve; }),
    suspend: async () => { suspensions++; },
    createOscillator: () => { tones++; throw new Error('Should not create a cancelled tone'); },
  };
  const audio = createAudio(() => context);
  const pending = audio.beep();
  audio.stop();
  resume();
  assert.match(await pending, /abgebrochen/);
  assert.equal(tones, 0);
  assert.ok(suspensions > 0);
});
test('unsupported audio reports failure without rejecting', async () => {
  assert.match(await createAudio(() => { throw new Error('Not supported'); }).beep(), /nicht gestartet/);
});
test('a stale resume cannot suspend a newer requested tone', async () => {
  const resumes = [];
  let suspensions = 0;
  let tones = 0;
  const context = {
    currentTime: 0, destination: {},
    resume: () => new Promise(resolve => resumes.push(resolve)),
    suspend: async () => { suspensions++; },
    createOscillator: () => {
      tones++;
      return { frequency: { value: 0 }, connect() {}, disconnect() {}, start() {}, stop() {} };
    },
    createGain: () => ({ gain: { setValueAtTime() {}, linearRampToValueAtTime() {} }, connect() {}, disconnect() {} }),
  };
  const audio = createAudio(() => context);
  const first = audio.beep();
  audio.stop();
  const second = audio.beep();
  resumes[0]();
  assert.match(await first, /abgebrochen/);
  assert.equal(suspensions, 1);
  resumes[1]();
  assert.match(await second, /ausgelöst/);
  assert.equal(tones, 1);
});
test('platform events are removable and TV exit uses only the documented window close path', () => {
  const doc = new EventTarget();
  doc.hidden = false;
  const win = new EventTarget();
  win.navigator = { userAgent: 'Mozilla Web0S Chrome/108' };
  win.innerWidth = 1920; win.innerHeight = 1080;
  let closes = 0;
  win.close = () => { closes++; };
  const platform = createPlatform(win, doc);
  const events = [];
  const remove = platform.subscribeInactive(reason => events.push(reason));
  doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(events.length, 0);
  doc.hidden = true;
  doc.dispatchEvent(new Event('visibilitychange'));
  win.dispatchEvent(new Event('blur'));
  doc.dispatchEvent(new Event('webOSRelaunch'));
  assert.equal(events.length, 3);
  assert.equal(platform.info().environment, 'webOS TV');
  platform.requestExit();
  assert.equal(closes, 1);
  remove();
  win.dispatchEvent(new Event('blur'));
  assert.equal(events.length, 3);
  win.navigator.userAgent = 'Chromium Linux';
  assert.match(platform.requestExit(), /Tab/);
  assert.equal(closes, 1);
});
