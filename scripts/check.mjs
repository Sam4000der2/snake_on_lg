import ts from 'typescript';
import { readdir, readFile } from 'node:fs/promises';
import { join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { run } from './process.mjs';
import { readManifest } from './validate.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const src = join(root, 'src');
const allowed = {
  game: [], camera: ['game', 'settings'], settings: [], levels: ['game'], probe: ['game'], loop: [], platform: [], storage: ['settings', 'levels', 'play'], audio: [],
  input: ['game', 'settings'], play: ['game', 'input', 'settings', 'levels'], render: ['probe', 'game', 'app', 'settings', 'levels', 'camera'],
  app: ['audio', 'game', 'input', 'platform', 'play', 'probe', 'settings', 'storage', 'levels'],
  ui: ['app', 'settings', 'levels', 'play'],
};
async function walk(directory) {
  const result = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) result.push(...await walk(path));
    else result.push(path);
  }
  return result;
}
const edges = new Map();
for (const path of (await walk(src)).filter(path => path.endsWith('.ts'))) {
  const text = await readFile(path, 'utf8');
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
  const moduleName = relative(src, path).split('/')[0];
  const imports = [];
  function visit(node) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      if (node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) imports.push(node.moduleSpecifier.text);
    }
    if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
      (ts.isIdentifier(node.expression) && node.expression.text === 'require'))) throw new Error('Dynamic runtime imports are not allowed: ' + path);
    ts.forEachChild(node, visit);
  }
  visit(source);
  const targets = [];
  for (const specifier of imports) {
    if (!specifier.startsWith('.')) throw new Error('Runtime dependencies are not allowed: ' + path);
    const target = resolve(path, '..', specifier);
    const targetModule = relative(src, target).split('/')[0];
    if (!target.startsWith(src + '/')) throw new Error('Import leaves src: ' + specifier);
    if (targetModule !== moduleName) {
      if (!target.endsWith('/index.ts')) throw new Error('Import through a public module API: ' + specifier);
      if (moduleName !== 'main.ts' && !allowed[moduleName]?.includes(targetModule)) throw new Error('Forbidden module dependency: ' + moduleName + ' -> ' + targetModule);
    }
    targets.push(target);
  }
  edges.set(path, targets);
}
function visit(path, visiting, completed) {
  if (visiting.has(path)) throw new Error('Cyclic import: ' + path);
  if (completed.has(path)) return;
  visiting.add(path);
  for (const target of edges.get(path) ?? []) visit(target, visiting, completed);
  visiting.delete(path);
  completed.add(path);
}
const completed = new Set();
for (const path of edges.keys()) visit(path, new Set(), completed);
for (const path of [...await walk(join(root, 'scripts')), ...await walk(join(root, 'tests'))].filter(path => path.endsWith('.mjs'))) await run(process.execPath, ['--check', path]);
const manifest = await readManifest(join(root, 'public'));
const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
if (manifest.version !== pkg.version) throw new Error('Version mismatch.');
console.log('Module boundaries, acyclic imports, JavaScript syntax and TV manifest verified.');
