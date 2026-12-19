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
  browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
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
  await page.goto(target);
  await page.getByRole('button', { name: 'TV-Diagnose', exact: true }).click();
  await page.getByRole('button', { name: 'Bewegungsprobe starten' }).waitFor();
  return { page, errors };
}
test('remote-only navigation, LG Back fallback, click deduplication and pause work', async () => {
  const { page, errors } = await openPage();
  try {
    await page.keyboard.down('Enter');
    await page.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, repeat: false, bubbles: true })));
    await page.waitForTimeout(450);
    await page.locator('[data-command="pause"]').dispatchEvent('click', { detail: 0 });
    assert.equal(await page.locator('#stage').getAttribute('data-running'), 'true');
    await page.keyboard.up('Enter');
    assert.equal(await page.locator('#stage').getAttribute('data-running'), 'true');
    await page.locator('[data-command="pause"]').dispatchEvent('click', { detail: 0 });
    assert.equal(await page.locator('#stage').getAttribute('data-running'), 'true');
    await page.keyboard.press('ArrowUp');
    await page.evaluate(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Unidentified', keyCode: 461, bubbles: true }));
      document.dispatchEvent(new KeyboardEvent('keyup', { key: 'Unidentified', keyCode: 461, bubbles: true }));
    });
    assert.equal(await page.locator('#stage').getAttribute('data-running'), 'false');
    assert.match(await page.locator('#event-log').innerText(), /461/);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#stage').getAttribute('data-running'), 'true');
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    assert.equal(await page.locator('#stage').getAttribute('data-running'), 'false');
    await page.waitForTimeout(80);
    const still = await page.locator('canvas').evaluate(canvas => canvas.toDataURL());
    await page.waitForTimeout(350);
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    assert.equal(await page.locator('canvas').evaluate(canvas => canvas.toDataURL()), still);
    await page.keyboard.down('Enter');
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await page.waitForTimeout(450);
    await page.keyboard.up('Enter');
    await page.locator('[data-command="resume"]').dispatchEvent('click', { detail: 0 });
    assert.equal(await page.locator('#stage').getAttribute('data-running'), 'false');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#stage').getAttribute('data-running'), 'true');
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })));
    assert.equal(await page.locator('#stage').getAttribute('data-running'), 'false');
    await page.keyboard.press('Enter');
    const restored = await page.locator('canvas').evaluate(canvas => canvas.toDataURL());
    await page.waitForFunction(before => document.querySelector('canvas').toDataURL() !== before, restored);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});
test('storage survives reload, audio controls work and all menu content fits FHD', async () => {
  const { page, errors } = await openPage();
  try {
    await page.getByRole('button', { name: 'Speicher prüfen' }).click();
    await page.getByRole('button', { name: 'Testwert speichern (+1)', exact: true }).click();
    assert.match(await page.locator('#panel-detail').innerText(), /Testzähler: 1/);
    await page.reload();
    await page.getByRole('button', { name: 'TV-Diagnose', exact: true }).click();
    await page.getByRole('button', { name: 'Speicher prüfen' }).click();
    assert.match(await page.locator('#panel-detail').innerText(), /Testzähler: 1/);
    await page.getByRole('button', { name: 'Zurück zum Menü' }).click();
    await page.getByRole('button', { name: 'Ton prüfen' }).click();
    await page.getByRole('button', { name: 'Testton abspielen' }).click();
    await page.waitForFunction(() => document.getElementById('panel-detail').textContent.includes('ausgelöst'));
    await page.getByRole('button', { name: 'Stummschalten' }).click();
    assert.match(await page.locator('#panel-detail').innerText(), /Ton: aus/);
    await page.getByRole('button', { name: 'Zurück zum Menü' }).click();
    await page.getByRole('button', { name: 'Geräteinfo' }).click();
    assert.match(await page.locator('#panel-detail').innerText(), /1920 × 1080/);
    await page.getByRole('button', { name: 'Zurück zum Menü' }).click();
    const bounds = await page.locator('button, #event-log, .board-panel, #panel-detail').evaluateAll(elements => elements.map(element => {
      const r = element.getBoundingClientRect(); return { x: r.x, y: r.y, right: r.right, bottom: r.bottom };
    }));
    assert.ok(bounds.every(r => r.x >= 0 && r.y >= 0 && r.right <= 1920 && r.bottom <= 1080), JSON.stringify(bounds));
    await mkdir(join(projectRoot, 'test-results'), { recursive: true });
    await page.screenshot({ path: join(projectRoot, 'test-results/diagnostics.png') });
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});
test('installed-style file URLs and offline operation use only bundled assets', async () => {
  const { page, errors } = await openPage(pathToFileURL(join(projectRoot, 'dist/index.html')).href);
  try {
    await page.context().setOffline(true);
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.locator('#stage').getAttribute('data-running'), 'true');
    assert.deepEqual(errors, []);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.waitForFunction(() => Math.abs(document.getElementById('stage').getBoundingClientRect().width - 1280) < 1);
    const box = await page.locator('#stage').boundingBox();
    assert.ok(Math.abs(box.width - 1280) < 1 && Math.abs(box.height - 720) < 1);
  } finally { await page.close(); }
});
