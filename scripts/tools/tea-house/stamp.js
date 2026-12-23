// What the baked world was made from: a hash of every file the bake reads, so a test can tell a stale bake.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('./', import.meta.url)), SCENE = fileURLToPath(new URL('../../../src/scripts/home/scene/', import.meta.url));
export function stamp() {
  const files = [...readdirSync(HERE, { recursive: true }).filter((f) => /\.js$/.test(f) && f !== 'stamp.js').sort().map((f) => [f.replaceAll('\\', '/'), HERE + f]),
    ...['materials.js', 'plants.js'].map((f) => [`scene/${f}`, SCENE + f])];
  return Object.fromEntries(files.map(([name, path]) => [name, createHash('sha256').update(readFileSync(path, 'utf8').replaceAll('\r\n', '\n')).digest('hex').slice(0, 12)]));
}
