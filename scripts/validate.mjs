import { readFile, readdir, lstat } from 'node:fs/promises';
import { join, resolve, relative, isAbsolute } from 'node:path';

export const appFiles = ['app.js', 'appinfo.json', 'index.html', 'styles.css', 'assets/icon.png', 'THIRD_PARTY.txt', 'LICENSE.txt'];
export function safeRelativePath(value) {
  return typeof value === 'string' && value.length > 0 && !isAbsolute(value) &&
    !value.includes('\\') && !value.includes(':') &&
    value.split('/').every(part => part && part !== '.' && part !== '..');
}
export async function readManifest(directory) {
  const app = JSON.parse(await readFile(join(directory, 'appinfo.json'), 'utf8'));
  for (const field of ['id', 'version', 'vendor', 'type', 'main', 'title', 'icon']) {
    if (typeof app[field] !== 'string' || !app[field] || /[\r\n]/.test(app[field])) throw new Error('Invalid manifest field: ' + field);
  }
  if (!/^[a-z0-9]+(?:[.-][a-z0-9]+)+$/.test(app.id)) throw new Error('Invalid app id.');
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(app.version)) throw new Error('Invalid app version.');
  if (app.type !== 'web' || app.resolution !== '1920x1080' || app.disableBackHistoryAPI !== true) throw new Error('Unexpected TV configuration.');
  if (!safeRelativePath(app.main) || !safeRelativePath(app.icon)) throw new Error('Manifest requires safe relative paths.');
  return app;
}
export async function validateDist(directory) {
  const root = resolve(directory);
  const manifest = await readManifest(root);
  const actual = [];
  async function visit(folder) {
    for (const name of await readdir(folder)) {
      const path = join(folder, name);
      const stat = await lstat(path);
      if (stat.isSymbolicLink()) throw new Error('Symlinks are not allowed in dist.');
      if (stat.isDirectory()) await visit(path);
      else actual.push(relative(root, path).replaceAll('\\', '/'));
    }
  }
  await visit(root);
  if (actual.sort().join('\n') !== [...appFiles].sort().join('\n')) throw new Error('Unexpected or missing packaged files: ' + actual.join(', '));
  const html = await readFile(join(root, manifest.main), 'utf8');
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const target = match[1].replace(/^\.\//, '');
    if (!safeRelativePath(target) || !appFiles.includes(target)) throw new Error('Invalid HTML asset reference: ' + match[1]);
  }
  if (/type=["']module/.test(html)) throw new Error('The package must use a classic script.');
  const icon = await readFile(join(root, manifest.icon));
  if (icon.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' ||
      icon.readUInt32BE(16) !== 80 || icon.readUInt32BE(20) !== 80) throw new Error('Expected an 80x80 PNG icon.');
  return manifest;
}
