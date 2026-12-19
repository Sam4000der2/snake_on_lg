import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { run } from './process.mjs';
import { appFiles, validateDist } from './validate.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
// GNU tar and ar create standard webOS IPK members; no install scripts or services.
export async function packageApp(dist = join(root, 'dist'), release = join(root, 'release')) {
  const info = await validateDist(dist);
  const temporary = await mkdtemp(join(tmpdir(), 'snake-on-lg-package-'));
  try {
    const appDirectory = join(temporary, 'data/usr/palm/applications', info.id);
    const packageDirectory = join(temporary, 'data/usr/palm/packages', info.id);
    await mkdir(appDirectory, { recursive: true });
    await mkdir(packageDirectory, { recursive: true });
    await cp(dist, appDirectory, { recursive: true });
    const packageInfo = {
      id: info.id, version: info.version, app: info.id, services: [],
      vendor: info.vendor, loc_name: info.title, package_format_version: 2,
    };
    const packageData = JSON.stringify(packageInfo, null, 2) + '\n';
    await writeFile(join(packageDirectory, 'packageinfo.json'), packageData);
    const size = (await Promise.all(appFiles.map(file => readFile(join(dist, file))))).reduce((sum, buffer) => sum + buffer.length, Buffer.byteLength(packageData));
    const control = [
      'Package: ' + info.id, 'Version: ' + info.version,
      'Section: misc', 'Priority: optional', 'Architecture: all',
      'Installed-Size: ' + Math.ceil(size / 1024), 'Maintainer: ' + info.vendor,
      'Description: Snake on LG - three garden game modes',
      'webOS-Package-Format-Version: 2', 'webOS-Packager-Version: snake-on-lg-1', '',
    ].join('\n');
    await mkdir(join(temporary, 'control'));
    await writeFile(join(temporary, 'control/control'), control);
    for (const name of ['control', 'data']) {
      const { stdout } = await run('tar', [
        '--format=ustar', '--sort=name', '--mtime=@0', '--owner=0', '--group=0',
        '--numeric-owner', '--mode=u+rwX,go+rX', '-cf', '-', '-C', join(temporary, name), '.',
      ]);
      await writeFile(join(temporary, name + '.tar.gz'), gzipSync(stdout, { level: 9 }));
    }
    await writeFile(join(temporary, 'debian-binary'), '2.0\n');
    await run('ar', ['rcD', 'app.ipk', 'debian-binary', 'control.tar.gz', 'data.tar.gz'], { cwd: temporary });
    await mkdir(release, { recursive: true });
    const result = join(release, info.id + '_' + info.version + '_all.ipk');
    await cp(join(temporary, 'app.ipk'), result);
    return result;
  } finally { await rm(temporary, { recursive: true, force: true }); }
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  console.log('Packaged (hardware installation pending): ' + await packageApp());
}
