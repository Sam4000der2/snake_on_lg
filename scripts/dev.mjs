import { watch } from 'node:fs';
import { buildApp, projectRoot } from './build.mjs';
import { serve } from './server.mjs';
import { join } from 'node:path';

await buildApp();
const { server, url } = await serve(join(projectRoot, 'dist'));
console.log('Browser preview: ' + url + '\nSources are watched; reload the browser after changes.');
let building = false;
let pending = false;
async function rebuild() {
  pending = true;
  if (building) return;
  building = true;
  while (pending) {
    pending = false;
    try { await buildApp(); console.log('Rebuilt. Reload the browser.'); }
    catch (error) { console.error(error); }
  }
  building = false;
}
const watchers = ['src', 'public'].map(folder => watch(join(projectRoot, folder), { recursive: true }, rebuild));
function close() {
  watchers.forEach(watcher => watcher.close());
  server.close(() => process.exit(0));
}
process.on('SIGINT', close);
process.on('SIGTERM', close);
