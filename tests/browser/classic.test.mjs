import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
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
async function openPage(target = url) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.clock.install({ time: new Date('2026-12-19T12:00:00Z') });
  await page.clock.pauseAt(new Date('2026-12-19T12:00:01Z'));
  await page.addInitScript(() => { Math.random = () => 277.25 / 536; });
  await page.goto(target);
  await page.getByRole('button', { name: 'Spielen', exact: true }).waitFor();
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
    assert.equal(await page.locator('#score').innerText(), '10');
    assert.equal(await page.locator('#best').innerText(), '10');
    await mkdir(join(projectRoot, 'test-results'), { recursive: true });
    await page.screenshot({ path: join(projectRoot, 'test-results/classic.png') });
    await page.clock.runFor(3600);
    assert.equal(await phase(page), 'over');
    await page.keyboard.press('Enter');
    assert.equal(await phase(page), 'ready');
    assert.equal(await page.locator('#score').innerText(), '0');
    assert.equal(await page.locator('#best').innerText(), '10');
    await page.reload();
    assert.equal(await page.locator('#best').innerText(), '10');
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
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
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
    assert.match(await page.locator('#panel-detail').innerText(), /10 Punkte/);
    await page.keyboard.press('Escape');
    await page.clock.runFor(450);
    await page.getByRole('button', { name: 'TV-Diagnose', exact: true }).click();
    await page.getByRole('button', { name: 'Ton prüfen', exact: true }).click();
    assert.match(await page.locator('#panel-detail').innerText(), /Ton: aus/);
    await page.getByRole('button', { name: 'Zurück zum Menü', exact: true }).click();
    await page.getByRole('button', { name: 'Zum Spiel', exact: true }).click();
    assert.equal(await page.locator('#stage').getAttribute('data-mode'), 'classic');
    await page.getByRole('button', { name: 'Spielen', exact: true }).waitFor();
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
    assert.equal(await phase(page), 'ready');
    const box = await page.locator('#stage').boundingBox();
    assert.ok(Math.abs(box.width - 1280) < 1 && Math.abs(box.height - 720) < 1);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});
test('pointer controls and sensitivity are selectable, persistent and independent from menu input', async () => {
  const { page, errors } = await openPage();
  try {
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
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
    await page.keyboard.press('Escape'); await page.keyboard.press('Enter');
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
    await page.getByRole('button', { name: 'Spielen', exact: true }).click();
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
