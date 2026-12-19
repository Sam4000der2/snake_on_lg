import { createHash } from 'node:crypto';
import { copyFile, readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { buildApp, projectRoot } from './build.mjs';
import { packageApp } from './package.mjs';

const dist = await buildApp();
const info = JSON.parse(await readFile(join(dist, 'appinfo.json'), 'utf8'));
const release = join(projectRoot, 'release');
const ipk = await packageApp(dist, release);
await copyFile(join(projectRoot, 'docs/INSTALL.md'), join(release, 'INSTALL.md'));
await copyFile(join(projectRoot, 'docs/releases', 'v' + info.version + '.md'), join(release, 'RELEASE_NOTES.md'));
const files = [basename(ipk), 'INSTALL.md', 'RELEASE_NOTES.md'];
const sums = await Promise.all(files.map(async file => {
  const hash = createHash('sha256').update(await readFile(join(release, file))).digest('hex');
  return hash + '  ' + file;
}));
await writeFile(join(release, 'SHA256SUMS'), sums.join('\n') + '\n');
console.log('Release prepared locally (publication and hardware acceptance separate): ' + info.version);
console.log(files.concat('SHA256SUMS').join('\n'));
