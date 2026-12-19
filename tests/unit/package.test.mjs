import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildApp, projectRoot } from '../../scripts/build.mjs';
import { packageApp } from '../../scripts/package.mjs';
import { run } from '../../scripts/process.mjs';

test('IPK is deterministic and contains only the validated app and webOS metadata', async () => {
  const output = await mkdtemp(join(tmpdir(), 'snake-package-test-'));
  try {
    await buildApp();
    const first = await packageApp(join(projectRoot, 'dist'), join(output, 'one'));
    const second = await packageApp(join(projectRoot, 'dist'), join(output, 'two'));
    assert.deepEqual(await readFile(first), await readFile(second));
    assert.deepEqual((await run('ar', ['t', first])).stdout.toString().trim().split('\n'), ['debian-binary', 'control.tar.gz', 'data.tar.gz']);
    assert.equal((await run('ar', ['p', first, 'debian-binary'])).stdout.toString(), '2.0\n');
    await run('ar', ['x', first], { cwd: output });
    const data = (await run('tar', ['-tzf', join(output, 'data.tar.gz')])).stdout.toString();
    const app = './usr/palm/applications/de.local.snakeonlg/';
    assert.match(data, /usr\/palm\/packages\/de.local.snakeonlg\/packageinfo.json/);
    const files = data.trim().split('\n').filter(name => !name.endsWith('/'));
    assert.equal(files.length, 8);
    for (const name of files) assert.ok(name.startsWith(app) || name === './usr/palm/packages/de.local.snakeonlg/packageinfo.json');
    const manifest = JSON.parse((await run('tar', ['-xOzf', join(output, 'data.tar.gz'), app + 'appinfo.json'])).stdout.toString());
    assert.equal(manifest.id, 'de.local.snakeonlg');
    assert.equal(manifest.disableBackHistoryAPI, true);
    const license = (await run('tar', ['-xOzf', join(output, 'data.tar.gz'), app + 'LICENSE.txt'])).stdout;
    assert.deepEqual(license, await readFile(join(projectRoot, 'LICENSE')));
    const control = (await run('tar', ['-xOzf', join(output, 'control.tar.gz'), './control'])).stdout.toString();
    assert.match(control, /Architecture: all/);
    assert.match(control, /webOS-Package-Format-Version: 2/);
  } finally { await rm(output, { recursive: true, force: true }); }
});
