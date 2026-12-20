import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { defaultData } from '../../src/storage/index.ts';
import { defaultCustom } from '../../src/levels/index.ts';
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { projectRoot } from '../../scripts/build.mjs';
import { serve } from '../../scripts/server.mjs';

let browser, server, url;
before(async () => {
  const executablePath = process.env.BROWSER_EXECUTABLE ||
    ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(path => existsSync(path));
  browser = await chromium.launch({ ...(executablePath ? { executablePath } : {}), headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  ({ server, url } = await serve(join(projectRoot, 'dist'), { port: 0 }));
});
after(async () => {
  await browser?.close();
  if (server) await new Promise(resolve => server.close(resolve));
});
async function openPage(target = url, arcade = true) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.clock.install({ time: new Date('2026-12-19T12:00:00Z') });
  await page.clock.pauseAt(new Date('2026-12-19T12:00:01Z'));
  await page.addInitScript(() => { Math.random = () => 272.25 / 531; });
  if (arcade) await page.addInitScript(data => {
    if (!localStorage.getItem('snake-on-lg.settings.v2')) localStorage.setItem('snake-on-lg.settings.v2', JSON.stringify(data));
  }, { ...defaultData(), reference: false, custom: defaultCustom(), camera: 'top' });
  await page.goto(target);
  assert.deepEqual(errors, []);
  assert.equal(await page.locator('#stage').count(), 1, await page.locator('body').innerText());
  await page.getByRole('button', { name: arcade ? 'Classic spielen' : 'Neues Spiel', exact: true }).waitFor();
  return { page, errors };
}
async function phase(page) { return page.locator('#stage').getAttribute('data-phase'); }
test('Classic plays a full remote-only round with fruit, record, game-over and restart', async () => {
  const { page, errors } = await openPage();
  try {
    await page.keyboard.press('Enter');
    assert.equal(await phase(page), 'ready');
    await page.clock.runFor(2000);
    assert.equal(await phase(page), 'ready');
    assert.equal(await page.locator('#score').innerText(), '0');
    await page.clock.runFor(1300);
    assert.equal(await phase(page), 'playing');
    assert.equal(await page.locator('#score').innerText(), '5');
    assert.equal(await page.locator('#best').innerText(), '5');
    await mkdir(join(projectRoot, 'test-results'), { recursive: true });
    await page.screenshot({ path: join(projectRoot, 'test-results/classic.png') });
    await page.clock.runFor(3600);
    assert.equal(await phase(page), 'over');
    await page.keyboard.press('Enter');
    assert.equal(await phase(page), 'ready');
    assert.equal(await page.locator('#score').innerText(), '0');
    assert.equal(await page.locator('#best').innerText(), '5');
    await page.reload();
    assert.equal(await page.locator('#best').innerText(), '5');
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});
test('pause, discard dialogs and delayed OK release after blur do not resume a round', async () => {
  const { page, errors } = await openPage();
  try {
    await page.keyboard.press('Enter');
    await page.clock.runFor(3300);
    await page.keyboard.press('Escape');
    assert.equal(await phase(page), 'paused');
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
    assert.equal(await page.locator('#stage').getAttribute('data-route'), 'discard');
    await page.keyboard.press('Escape');
    assert.equal(await phase(page), 'paused');
    await page.keyboard.down('Enter');
    assert.equal(await phase(page), 'ready');
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await page.clock.runFor(600);
    await page.keyboard.up('Enter');
    await page.locator('[data-command="resume"]').dispatchEvent('click', { detail: 0 });
    assert.equal(await phase(page), 'paused');
    await page.keyboard.press('Escape');
    assert.equal(await phase(page), 'ready');
    await page.clock.runFor(2900);
    assert.equal(await phase(page), 'ready');
    await page.clock.runFor(200);
    assert.equal(await phase(page), 'playing');
    await page.clock.fastForward(5000);
    assert.equal(await phase(page), 'paused');
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});
test('settings, help and diagnostic round trips fit FHD and retain the correct menu', async () => {
  const { page, errors } = await openPage();
  try {
    await page.getByRole('button', { name: 'Einstellungen', exact: true }).click();
    await page.getByRole('button', { name: 'Tempo: Normal', exact: true }).click();
    assert.match(await page.locator('#game-tempo').innerText(), /Schnell/);
    await page.getByRole('button', { name: 'Ton: an', exact: true }).click();
    await page.getByRole('button', { name: 'Hauptmenü', exact: true }).click();
    await page.getByRole('button', { name: 'So wird gespielt', exact: true }).click();
    assert.match(await page.locator('#panel-detail').innerText(), /5 Punkte/);
    await page.keyboard.press('Escape');
    await page.clock.runFor(450);
    await page.getByRole('button', { name: 'TV-Diagnose', exact: true }).click();
    await page.getByRole('button', { name: 'Ton prüfen', exact: true }).click();
    assert.match(await page.locator('#panel-detail').innerText(), /Ton: aus/);
    await page.getByRole('button', { name: 'Zurück zum Menü', exact: true }).click();
    await page.getByRole('button', { name: 'Zum Spiel', exact: true }).click();
    assert.equal(await page.locator('#stage').getAttribute('data-mode'), 'classic');
    await page.getByRole('button', { name: 'Classic spielen', exact: true }).waitFor();
    await page.reload();
    assert.match(await page.locator('#game-tempo').innerText(), /Schnell/);
    const boxes = await page.locator('button, #panel-detail, #game-hud, .board-panel').evaluateAll(elements => elements.map(element => {
      const r = element.getBoundingClientRect(); return { x: r.x, y: r.y, right: r.right, bottom: r.bottom };
    }));
    assert.ok(boxes.every(box => box.x >= 0 && box.y >= 0 && box.right <= 1920 && box.bottom <= 1080), JSON.stringify(boxes));
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});
test('Classic starts from a local file and remains playable offline with legacy settings', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.addInitScript(() => {
      localStorage.setItem('snake-on-lg.diagnostics.v1', JSON.stringify({ version: 1, muted: true, probeCount: 7 }));
    });
    await page.goto(pathToFileURL(join(projectRoot, 'dist/index.html')).href);
    await page.context().setOffline(true);
    await page.getByRole('button', { name: 'Einstellungen', exact: true }).click();
    await page.getByRole('button', { name: 'Ton: aus', exact: true }).waitFor();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    assert.equal(await phase(page), 'ready');
    const box = await page.locator('#stage').boundingBox();
    assert.ok(Math.abs(box.width - 1280) < 1 && Math.abs(box.height - 720) < 1);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});
test('pointer controls and sensitivity are selectable, persistent and independent from menu input', async () => {
  const { page, errors } = await openPage();
  try {
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
    assert.match(await page.locator('[data-command="controls"]').innerText(), /Zeigerbewegung/);
    assert.equal(await page.evaluate(() => document.activeElement.dataset.command), 'controls');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter'); await page.keyboard.press('Enter');
    assert.match(await page.locator('[data-command="sensitivity"]').innerText(), /5\/5/);
    assert.equal(await page.evaluate(() => document.activeElement.dataset.command), 'sensitivity');
    const settingsBoxes = await page.locator('button, #panel-detail').evaluateAll(elements => elements.map(element => {
      const rect = element.getBoundingClientRect(); return { bottom: rect.bottom, right: rect.right };
    }));
    assert.ok(settingsBoxes.every(rect => rect.bottom <= 1080 && rect.right <= 1920), JSON.stringify(settingsBoxes));
    await page.keyboard.press('Escape'); await page.keyboard.press('Enter');
    await page.clock.runFor(3300);
    const board = await page.locator('canvas').boundingBox();
    const x = board.x + board.width / 2, y = board.y + board.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.move(x, y - 11);
    await page.keyboard.press('ArrowDown');
    await page.clock.runFor(180);
    assert.equal(await page.locator('#game-direction').innerText(), '↑');
    await page.clock.runFor(450);
    await page.locator('canvas').dispatchEvent('click');
    assert.equal(await phase(page), 'paused');
    await page.locator('canvas').dispatchEvent('click');
    assert.equal(await phase(page), 'paused');
    await page.reload();
    await page.getByRole('button', { name: 'Einstellungen', exact: true }).click();
    assert.match(await page.locator('[data-command="controls"]').innerText(), /Zeigerbewegung/);
    assert.match(await page.locator('[data-command="sensitivity"]').innerText(), /5\/5/);
    await page.getByRole('button', { name: 'Steuerung: Zeigerbewegung', exact: true }).click();
    await page.getByRole('button', { name: 'Steuerung: Zeiger folgen', exact: true }).click();
    await page.keyboard.press('Escape'); await page.locator('[data-command="start"]').click();
    await page.locator('[data-command="confirmReplace"]').click();
    await page.clock.runFor(3300);
    await page.mouse.move(x, y); await page.mouse.move(x, y + 100);
    await page.clock.runFor(180);
    assert.equal(await page.locator('#game-direction').innerText(), '→');
    await page.keyboard.press('ArrowUp'); await page.clock.runFor(180);
    assert.equal(await page.locator('#game-direction').innerText(), '↑');
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});
test('low pointer sensitivity ignores small motion and cursor reentry never applies an old jump', async () => {
  const { page, errors } = await openPage();
  try {
    await page.getByRole('button', { name: 'Einstellungen', exact: true }).click();
    await page.getByRole('button', { name: 'Steuerung: Steuerkreuz', exact: true }).click();
    for (let count = 0; count < 3; count++) await page.locator('[data-command="sensitivity"]').click();
    assert.match(await page.locator('[data-command="sensitivity"]').innerText(), /1\/5/);
    await page.getByRole('button', { name: 'Hauptmenü', exact: true }).click();
    await page.getByRole('button', { name: 'Classic spielen', exact: true }).click();
    await page.clock.runFor(3300);
    const board = await page.locator('canvas').boundingBox();
    const x = board.x + board.width / 2, y = board.y + board.height / 2;
    await page.mouse.move(x, y); await page.mouse.move(x, y - 20);
    await page.clock.runFor(180);
    assert.equal(await page.locator('#game-direction').innerText(), '→');
    await page.evaluate(() => {
      document.dispatchEvent(new CustomEvent('cursorStateChange', { detail: { visibility: false } }));
      document.dispatchEvent(new CustomEvent('cursorStateChange', { detail: { visibility: true } }));
    });
    await page.mouse.move(x - 150, y - 20);
    await page.clock.runFor(180);
    assert.equal(await page.locator('#game-direction').innerText(), '→');
    await page.mouse.move(x - 150, y - 80);
    await page.clock.runFor(180);
    assert.equal(await page.locator('#game-direction').innerText(), '↑');
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test('garden design, sound preferences and full-screen gameplay remain configurable and persistent', async () => {
  const { page, errors } = await openPage();
  try {
    await page.getByRole('button', { name: 'Einstellungen', exact: true }).click();
    await page.getByRole('button', { name: 'Bild und Ton', exact: true }).click();
    await page.getByRole('button', { name: 'Schlange: Koralle', exact: true }).click();
    await page.getByRole('button', { name: 'Muster: Ringel', exact: true }).click();
    await page.getByRole('button', { name: 'Musiklautstärke: 40 %', exact: true }).click();
    await page.getByRole('button', { name: 'Effektlautstärke: 60 %', exact: true }).click();
    await page.getByRole('button', { name: 'Musik: an', exact: true }).click();
    const boxes = await page.locator('button, #panel-detail').evaluateAll(elements => elements.map(element => {
      const rect = element.getBoundingClientRect(); return { bottom: rect.bottom, right: rect.right };
    }));
    assert.ok(boxes.every(rect => rect.bottom <= 1080 && rect.right <= 1920), JSON.stringify(boxes));
    await page.getByRole('button', { name: 'Vollbild: aus', exact: true }).click();
    await page.getByRole('button', { name: 'Zurück zu Einstellungen', exact: true }).click();
    await page.getByRole('button', { name: 'Hauptmenü', exact: true }).click();
    await page.getByRole('button', { name: 'Classic spielen', exact: true }).click();
    await page.clock.runFor(3300);
    assert.equal(await phase(page), 'playing');
    assert.equal(await page.locator('#stage').getAttribute('data-expanded'), 'true');
    assert.equal(await page.locator('#stage').getAttribute('data-skin'), 'lime');
    assert.equal(await page.locator('.control-panel').isVisible(), false);
    const board = await page.locator('canvas').boundingBox();
    assert.ok(board.width >= 1439 && board.y + board.height <= 1080, JSON.stringify(board));
    await page.screenshot({ path: join(projectRoot, 'test-results/fullscreen.png') });
    await page.keyboard.press('Escape');
    assert.equal(await phase(page), 'paused');
    assert.equal(await page.locator('.control-panel').isVisible(), true);
    await page.reload();
    await page.getByRole('button', { name: 'Einstellungen', exact: true }).click();
    await page.getByRole('button', { name: 'Bild und Ton', exact: true }).click();
    for (const name of ['Schlange: Limette', 'Muster: Punkte', 'Vollbild: an', 'Musik: aus', 'Musiklautstärke: 60 %', 'Effektlautstärke: 80 %']) await page.getByRole('button', { name, exact: true }).waitFor();
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test('direct pointer following keeps steering toward a stationary cursor and resets after pause', async () => {
  const { page, errors } = await openPage();
  try {
    await page.getByRole('button', { name: 'Einstellungen', exact: true }).click();
    await page.getByRole('button', { name: 'Steuerung: Steuerkreuz', exact: true }).click();
    await page.getByRole('button', { name: 'Steuerung: Zeigerbewegung', exact: true }).click();
    await page.getByRole('button', { name: 'Steuerung: Zeiger folgen', exact: true }).waitFor();
    await page.getByRole('button', { name: 'Hauptmenü', exact: true }).click();
    await page.getByRole('button', { name: 'Classic spielen', exact: true }).click();
    await page.clock.runFor(3300);
    const board = await page.locator('canvas').boundingBox();
    await page.mouse.move(board.x + board.width * 11.5 / 30, board.y + board.height * 3.5 / 18);
    await page.clock.runFor(540);
    assert.equal(await page.locator('#game-direction').innerText(), '↑');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await page.clock.runFor(3300);
    assert.equal(await phase(page), 'playing');
    assert.equal(await page.locator('#game-direction').innerText(), '↑');
    await page.reload();
    await page.getByRole('button', { name: 'Einstellungen', exact: true }).click();
    await page.getByRole('button', { name: 'Steuerung: Zeiger folgen', exact: true }).waitFor();
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test('Adventure and Custom expose distinct rules, timers, maps and persistent preferences', async () => {
  const { page, errors } = await openPage();
  try {
    await page.getByRole('button', { name: 'Benutzerdefiniert', exact: true }).click();
    const choose = command => page.locator('[data-command="' + command + '"]').click();
    await choose('arena'); await choose('customFruits'); await choose('customLayout'); await choose('customGrowth');
    await choose('custom'); await choose('collisions'); await choose('customCut'); await choose('customStun'); await choose('customWrap');
    await choose('custom'); await choose('goals'); await choose('customGoal'); await choose('customValue'); await choose('customTime');
    await choose('custom'); await choose('startCustom');
    await page.clock.runFor(3300);
    assert.equal(await page.locator('#mode-label').innerText(), 'BENUTZERDEFINIERT');
    assert.match(await page.locator('#round-info').innerText(), /Früchte 1\/5.*Zeit/);
    await page.reload();
    await choose('custom');
    for (const [section, labels] of [
      ['arena', ['Früchte: Eden · 5–10', 'Karte: Die alten Mauern', 'Wachstum: Zufall · 1–5']],
      ['collisions', ['Randdurchgang: an', 'Eigener Körper: Kürzen', 'Wand & Hindernis: Betäubung']],
      ['goals', ['Ziel: Früchte', 'Früchte: 5', 'Zeitlimit: 60 s']],
    ]) {
      await choose(section);
      for (const name of labels) await page.getByRole('button', { name, exact: true }).waitFor({ timeout: 2000 });
      const boxes = await page.locator('button, #panel-detail').evaluateAll(elements => elements.map(element => element.getBoundingClientRect().bottom));
      assert.ok(boxes.every(bottom => bottom <= 1080), JSON.stringify(boxes));
      await page.keyboard.press('Escape');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.command), section);
    }
    await choose('home'); await choose('campaign'); await choose('adventure');
    await page.clock.runFor(3300);
    assert.equal(await page.locator('#mode-label').innerText(), 'ABENTEUER');
    assert.match(await page.locator('#round-info').innerText(), /Level 1\/5 · Arena 1\/10.*Länge.*Zeit/);
    await page.screenshot({ path: join(projectRoot, 'test-results/adventure.png') });
    await page.clock.runFor(6000);
    assert.equal(await phase(page), 'playing');
    if (await phase(page) === 'playing') await page.keyboard.press('Escape');
    await page.locator('[data-command="saveHome"]').click({ timeout: 2000 });
    await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('snake-on-lg.settings.v2'));
      localStorage.setItem('snake-on-lg.settings.v2', JSON.stringify({ ...saved, adventureLevel: 5 }));
    });
    await page.reload();
    await choose('campaign'); await page.getByRole('button', { name: 'Standard von vorne', exact: true }).waitFor();
    const homeBoxes = await page.locator('button, #panel-detail').evaluateAll(elements => elements.map(element => element.getBoundingClientRect().bottom));
    assert.ok(homeBoxes.every(bottom => bottom <= 1080), JSON.stringify(homeBoxes));
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test('cameras, overview and relative remote steering persist and held acceleration releases safely', async () => {
  const { page, errors } = await openPage();
  try {
    await page.getByRole('button', { name: 'Einstellungen', exact: true }).click();
    await page.getByRole('button', { name: 'Bild und Ton', exact: true }).click();
    await page.locator('[data-command="camera"]').click();
    assert.match(await page.locator('[data-command="camera"]').innerText(), /Verfolger/);
    await page.locator('[data-command="camera"]').click();
    assert.match(await page.locator('[data-command="camera"]').innerText(), /Draufsicht/);
    await page.locator('[data-command="camera"]').click();
    for (const command of ['overview', 'overview']) await page.locator('[data-command="' + command + '"]').click();
    const boxes = await page.locator('button, #panel-detail').evaluateAll(elements => elements.map(element => element.getBoundingClientRect().bottom));
    assert.ok(boxes.every(bottom => bottom <= 1080), JSON.stringify(boxes));
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await page.keyboard.press('Enter');
    await page.clock.runFor(3300);
    assert.equal(await page.locator('#stage').getAttribute('data-camera'), 'chaser');
    await page.keyboard.down('ArrowUp'); await page.clock.runFor(100);
    assert.match(await page.locator('#round-info').innerText(), /Beschleunigt/);
    await page.keyboard.up('ArrowUp'); await page.clock.runFor(20);
    assert.doesNotMatch(await page.locator('#round-info').innerText(), /Beschleunigt/);
    await page.keyboard.press('ArrowLeft'); await page.clock.runFor(180);
    assert.equal(await page.locator('#game-direction').innerText(), '↑');
    await page.screenshot({ path: join(projectRoot, 'test-results/chaser.png') });
    await page.keyboard.down('ArrowUp');
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await page.keyboard.up('ArrowUp');
    assert.equal(await phase(page), 'paused');
    assert.doesNotMatch(await page.locator('#round-info').innerText(), /Beschleunigt/);
    if (await phase(page) === 'playing') await page.keyboard.press('Escape');
    await page.locator('[data-command="saveHome"]').click({ timeout: 2000 });
    await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('snake-on-lg.settings.v2'));
      localStorage.setItem('snake-on-lg.settings.v2', JSON.stringify({ ...saved, adventureLevel: 49, adventureCompleted: true }));
    });
    await page.reload();
    await page.getByRole('button', { name: 'Einstellungen', exact: true }).click();
    await page.getByRole('button', { name: 'Bild und Ton', exact: true }).click();
    await page.locator('[data-command="camera"]').click();
    assert.match(await page.locator('[data-command="camera"]').innerText(), /Ego/);
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await page.locator('[data-command="start"]').click();
    await page.locator('[data-command="confirmReplace"]').click();
    await page.clock.runFor(3300);
    await page.screenshot({ path: join(projectRoot, 'test-results/first-person.png') });
    await page.reload();
    assert.equal(await page.locator('#stage').getAttribute('data-camera'), 'first');
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test('cursor following steers in world coordinates through the perspective camera', async () => {
  const { page, errors } = await openPage();
  try {
    await page.getByRole('button', { name: 'Einstellungen', exact: true }).click();
    await page.locator('[data-command="controls"]').click(); await page.locator('[data-command="controls"]').click();
    await page.getByRole('button', { name: 'Bild und Ton', exact: true }).click();
    await page.locator('[data-command="camera"]').click();
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await page.keyboard.press('Enter');
    await page.clock.runFor(3300);
    const box = await page.locator('canvas').boundingBox();
    await page.mouse.move(box.x + box.width * 0.68, box.y + box.height * 0.66);
    await page.clock.runFor(180);
    assert.equal(await page.locator('#game-direction').innerText(), '↓');
    await page.clock.runFor(180);
    assert.equal(await page.locator('#game-direction').innerText(), '←');
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test('the browser starts synthesized music and game effects and suspends audio on pause', async () => {
  const { page, errors } = await openPage();
  try {
    await page.evaluate(() => {
      const report = { music: 0, effects: 0, contexts: [] }; window.__audioReport = report;
      const Original = window.AudioContext;
      window.AudioContext = class extends Original {
        constructor() { super(); report.contexts.push(this); }
        createBufferSource() { const source = super.createBufferSource(), start = source.start.bind(source); source.start = (...args) => { report.music++; start(...args); }; return source; }
        createOscillator() { report.effects++; return super.createOscillator(); }
      };
    });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    const active = await page.evaluate(() => ({ music: window.__audioReport.music, state: window.__audioReport.contexts[0]?.state }));
    assert.equal(active.music, 1); assert.equal(active.state, 'running');
    await page.clock.runFor(3300);
    assert.ok(await page.evaluate(() => window.__audioReport.effects) >= 3);
    await page.keyboard.press('Escape'); await page.waitForTimeout(50);
    assert.equal(await page.evaluate(() => window.__audioReport.contexts[0].state), 'suspended');
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test('remote menus, relaxed adventure and a moving chaser fit the scaled TV stage', async () => {
  const { page, errors } = await openPage();
  try {
    await page.setViewportSize({ width: 1152, height: 648 });
    const shot = async name => {
      await page.clock.runFor(40);
      const bottom = await page.locator('button, #panel-detail, .board-panel').evaluateAll(nodes =>
        Math.max(...nodes.map(node => node.getBoundingClientRect().bottom)));
      assert.ok(bottom <= 648, name + ' exceeds display ' + bottom);
      await page.screenshot({ path: join(projectRoot, 'test-results/v4-' + name + '.png') });
    };
    const go = cmd => page.locator('[data-command="' + cmd + '"]').click({ timeout: 2000 });
    await shot('home');
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
    assert.equal(await page.locator('#stage').getAttribute('data-route'), 'collisions');
    await shot('rules');
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
    await page.clock.runFor(450);
    await go('settings'); await go('presentation'); await go('camera'); await shot('camera');
    await go('settings'); await go('home'); await go('campaign'); await shot('campaign');
    assert.match(await page.locator('#panel-detail').innerText(), /Nach Frucht 2 .*nach rechts/);
    await page.keyboard.press('Enter'); await page.clock.runFor(3200); await shot('play');
    assert.match(await page.locator('#round-info').innerText(), /Früchte 0\/3/);
    assert.doesNotMatch(await page.locator('#round-info').innerText(), /Zeit/);
    await page.clock.runFor(1120);
    assert.match(await page.locator('#round-info').innerText(), /Früchte 2\/3/);
    await page.keyboard.press('ArrowRight'); await page.clock.runFor(320); await shot('turn');
    await page.clock.runFor(250); await shot('turn2');
    await page.clock.runFor(250);
    assert.equal(await phase(page), 'over');
    assert.equal(await page.locator('#motion-status').innerText(), 'GESCHAFFT');
    await page.keyboard.press('Enter');
    assert.match(await page.locator('#round-info').innerText(), /Arena 2\/10.*Früchte 0\/4/);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test('fresh 0.5 profile plays Classic at phone tempo and restores a saved game after reload', async () => {
  const { page, errors } = await openPage(url, false);
  try {
    await page.setViewportSize({ width: 1152, height: 648 });
    const go = command => page.locator('[data-command="' + command + '"]').click();
    const shot = async name => {
      await page.clock.runFor(40);
      const bottom = await page.locator('button, #panel-detail, .board-panel').evaluateAll(nodes =>
        Math.max(...nodes.map(node => node.getBoundingClientRect().bottom)));
      assert.ok(bottom <= 648, name + ' exceeds display ' + bottom);
      await page.screenshot({ path: join(projectRoot, 'test-results/v5-' + name + '.png') });
    };
    await page.keyboard.press('Enter');
    await shot('modes'); await page.keyboard.press('Enter');
    await page.clock.runFor(2400);
    assert.equal(await phase(page), 'playing');
    await page.keyboard.press('ArrowUp');
    await page.clock.runFor(800); await shot('classic');
    await page.clock.runFor(1150);
    assert.equal(await page.locator('#score').innerText(), '5');
    await page.keyboard.press('Escape');
    await go('saveHome'); await shot('home');
    await page.reload(); await go('load'); await shot('load');
    await go('loadClassic'); assert.equal(await phase(page), 'ready');
    assert.equal(await page.locator('#score').innerText(), '5');
    await page.keyboard.press('Escape'); await go('saveHome');
    await go('records'); await shot('scores');
    assert.match(await page.locator('#panel-detail').innerText(), /Classic · Normal.*5/);
    await go('profile'); await page.keyboard.press('Enter'); await page.clock.runFor(450); await go('applyName');
    assert.equal(await page.locator('#panel-description').innerText(), 'A');
    await go('home'); await go('settings'); await shot('settings');
    await go('presentation'); await go('camera'); await go('settings'); await go('home');
    await go('newGame'); await go('campaign'); await shot('campaign'); await go('tiers'); await shot('tiers');
    await go('tier2'); assert.equal(await page.locator('#stage').getAttribute('data-route'), 'tiers');
    await go('tier1'); await go('adventure'); await page.clock.runFor(3500);
    assert.match(await page.locator('#round-info').innerText(), /Tor rechts/); await shot('chaser');
    await page.keyboard.press('ArrowLeft'); await page.clock.runFor(450); await shot('turn');
    await page.keyboard.press('Escape'); await go('saveHome'); await go('load');
    await page.locator('[data-command="loadAdventure"]').waitFor();
    await page.locator('[data-command="loadClassic"]').waitFor();
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});
