// A painting for a room, in the sizes the page asks for, with its wall colour and (when Python has onnxruntime) the
// depth map that lets the room lean as you scroll past.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '../../public/music/rooms');
const SIZES = path.join(HERE, '../../src/data/room-art.json');

export async function hang(name, png) {
  if (!/^[a-z][a-z0-9-]*$/.test(name ?? '') || !fs.existsSync(png ?? '')) throw new Error('npm run music:press -- --room <name> <picture.png>');
  fs.mkdirSync(OUT, { recursive: true });
  const source = sharp(png).removeAlpha();
  const { width, height } = await source.metadata();
  const wide = width / height > 1.9;
  const file = (kind) => path.join(OUT, `${name}${kind}`);
  const [large, small] = wide ? [2000, 1400] : [1100, 760];
  await Promise.all([
    source.clone().resize(large).avif({ quality: 50, effort: 3 }).toFile(file('.avif')),
    source.clone().resize(small).avif({ quality: 50, effort: 4 }).toFile(file('-s.avif')),
    source.clone().resize(wide ? 1400 : 900).webp({ quality: 64 }).toFile(file('.webp')),
  ]);
  // The wall is the empty third the title hangs on; its colour fills the frame until the painting arrives.
  const { data } = await source.clone().extract({ left: Math.round(width * .04), top: Math.round(height * .3), width: Math.round(width * .2), height: Math.round(height * .3) })
    .resize(1, 1).raw().toBuffer({ resolveWithObject: true });
  const wall = '#' + [...data].map((n) => n.toString(16).padStart(2, '0')).join('');
  let depth = false;
  try {
    const raw = file('-depth.png');
    const run = (python) => execFileSync(python, [path.join(HERE, 'depth.py'), png, raw], { stdio: 'pipe' });
    // On Windows python3 is missing, or only a link to the Store.
    try { run('python3'); } catch (e) { try { run('python'); } catch (x) { throw x.code === 'ENOENT' ? e : x; } }
    await sharp(raw).resize(wide ? 640 : 480).blur(.8).webp({ quality: 82 }).toFile(file('-depth.webp'));
    fs.rmSync(raw);
    depth = true;
  } catch (e) {
    console.warn(`No depth map, so ${name} stays flat. For one: pip install onnxruntime pillow numpy, then again. (${String(e.stderr ?? e.message).trim().split('\n').pop()})`);
  }
  const all = fs.existsSync(SIZES) ? JSON.parse(fs.readFileSync(SIZES, 'utf8')) : {};
  all[name] = { ratio: +(width / height).toFixed(4), large, small, wall, depth };
  const rows = Object.keys(all).sort().map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(all[k])}`);
  fs.writeFileSync(SIZES, `{\n${rows.join(',\n')}\n}\n`);
  const kb = (kind) => `${Math.round(fs.statSync(file(kind)).size / 1024)} KB`;
  return `${name}: ${kb('.avif')} large, ${kb('-s.avif')} small, wall ${wall}${depth ? `, depth ${kb('-depth.webp')}` : ''}`;
}
