import { build } from 'esbuild';
import { mkdir, rm, copyFile, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { makeIcon } from './icon.mjs';
import { readManifest, validateDist } from './validate.mjs';

export const projectRoot = fileURLToPath(new URL('../', import.meta.url));
export async function buildApp() {
  const info = await readManifest(join(projectRoot, 'public'));
  const pkg = JSON.parse(await readFile(join(projectRoot, 'package.json'), 'utf8'));
  if (info.version !== pkg.version) throw new Error('App and npm versions differ.');
  const dist = join(projectRoot, 'dist');
  await rm(dist, { recursive: true, force: true });
  await mkdir(join(dist, 'assets'), { recursive: true });
  for (const file of ['index.html', 'styles.css', 'appinfo.json']) await copyFile(join(projectRoot, 'public', file), join(dist, file));
  await writeFile(join(dist, 'assets/icon.png'), makeIcon());
  await copyFile(join(projectRoot, 'THIRD_PARTY.md'), join(dist, 'THIRD_PARTY.txt'));
  await copyFile(join(projectRoot, 'LICENSE'), join(dist, 'LICENSE.txt'));
  await build({
    entryPoints: [join(projectRoot, 'src/main.ts')], outfile: join(dist, 'app.js'),
    bundle: true, format: 'iife', target: 'chrome108', platform: 'browser',
    minify: false, legalComments: 'eof',
    define: { __APP_VERSION__: JSON.stringify(info.version) },
  });
  await validateDist(dist);
  return dist;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const dist = await buildApp();
  console.log('Built and validated: ' + dist);
}
