import { spawn } from 'node:child_process';

export function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { ...options, stdio: ['ignore', 'pipe', 'pipe'] });
    const output = [];
    const errors = [];
    child.stdout.on('data', chunk => output.push(chunk));
    child.stderr.on('data', chunk => errors.push(chunk));
    child.on('error', reject);
    child.on('close', code => {
      const stdout = Buffer.concat(output);
      const stderr = Buffer.concat(errors);
      if (code !== 0) reject(new Error(command + ' failed (' + code + '): ' + stderr.toString()));
      else resolve({ stdout, stderr });
    });
  });
}
