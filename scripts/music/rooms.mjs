// A painting for a room, in the sizes the page asks for, with its wall colour and what makes it lean: the parts
// relief.py cut it into, or else one depth map that only bends it.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '../../public/music/rooms');
const SIZES = path.join(HERE, '../../src/data/room-art.json');

// The painting as one bent sheet, from a depth map: how near it is on a grid, 0 at the wall and 1 at the front of the
// floor. No slope is so steep that the picture would fold, so edges stretch a little where parts would slide.
async function bent(raw, wide) {
  const nx = wide ? 85 : 65, ny = wide ? 37 : 44;
  const depth = await sharp(raw).greyscale().blur(4).resize(nx, ny, { fit: 'fill' }).raw().toBuffer();
  const middle = (x0, y0, x1, y1) => { const all = []; for (let y = y0 * ny | 0; y < y1 * ny; y++) for (let x = x0 * nx | 0; x < x1 * nx; x++) all.push(depth[y * nx + x]); return all.sort((a, b) => a - b)[all.length >> 1]; };
  const wall = middle(.04, .3, .24, .6), front = middle(.1, .95, .9, 1);
  const z = Float64Array.from(depth, (d) => Math.max(-.3, Math.min(1.2, (d - wall) / Math.max(front - wall, 20))));
  const sx = 12 / (nx - 1), sy = 6 / (ny - 1);
  const under = (v) => {
    const o = v.slice();
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) o[y * nx + x] = Math.min(o[y * nx + x], x ? o[y * nx + x - 1] + sx : 9, y ? o[(y - 1) * nx + x] + sy : 9);
    for (let y = ny; y--;) for (let x = nx; x--;) o[y * nx + x] = Math.min(o[y * nx + x], x < nx - 1 ? o[y * nx + x + 1] + sx : 9, y < ny - 1 ? o[(y + 1) * nx + x] + sy : 9);
    return o;
  };
  const low = under(z), high = under(z.map((v) => -v)), near = z.map((_, i) => (low[i] - high[i]) / 2);
  const [lo, hi] = [Math.min(...near), Math.max(...near)];
  return { parts: [{ name: 'room', rest: [0, 0, 1, 1], at: [0, 0, 1, 1], n: [nx, ny], z: [+lo.toFixed(4), +hi.toFixed(4)],
    near: Buffer.from(Uint8Array.from(near, (v) => Math.round((v - lo) / (hi - lo || 1) * 255))).toString('base64') }] };
}

// The sheet of parts. Colour and alpha are made smaller apart, or the empty places between the parts would turn black.
async function sheetOf(png, share, file, quality) {
  const { width, height } = await sharp(png).metadata(), size = { width: Math.round(width * share), height: Math.round(height * share), fit: 'fill' };
  const [colour, alpha] = await Promise.all([sharp(png).removeAlpha().resize(size).raw().toBuffer(), sharp(png).extractChannel(3).resize(size).raw().toBuffer()]);
  const both = Buffer.alloc(size.width * size.height * 4);
  for (let i = 0; i < alpha.length; i++) { colour.copy(both, i * 4, i * 3, i * 3 + 3); both[i * 4 + 3] = alpha[i]; }
  await sharp(both, { raw: { width: size.width, height: size.height, channels: 4 } }).avif({ quality, effort: 4 }).toFile(file);
}

// What the page adds to a painting's addresses, so a browser that kept the old one asks again.
export function madeOf(name) {
  const hash = createHash('sha256');
  for (const kind of ['.avif', '-s.avif', '.webp', '-parts.avif', '-parts-s.avif', '-parts.json']) {
    const file = path.join(OUT, name + kind);
    // git may check the text one out with other line ends
    if (fs.existsSync(file)) hash.update(kind.endsWith('.json') ? fs.readFileSync(file, 'utf8').replaceAll('\r', '') : fs.readFileSync(file));
  }
  return hash.digest('hex').slice(0, 8);
}

export async function hang(name, png, parts) {
  if (!/^[a-z][a-z0-9-]*$/.test(name ?? '') || !fs.existsSync(png ?? '')) throw new Error('npm run music:press -- --room <name> <picture.png> [--parts <folder>]');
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
  const cut = (kind) => path.join(parts, name + kind);
  if (parts && !fs.existsSync(cut('.json'))) throw new Error(`${cut('.json')} is missing: scripts/music/relief.py writes it`);
  for (const kind of ['-parts.avif', '-parts-s.avif', '-parts.json']) fs.rmSync(file(kind), { force: true });
  let relief = null, sheet;
  if (parts) {
    relief = JSON.parse(fs.readFileSync(cut('.json'), 'utf8'));
    sheet = wide ? 1400 : 1000;
    await Promise.all([sheetOf(cut('.png'), 1, file('-parts.avif'), 50), sheetOf(cut('.png'), sheet / (wide ? 2000 : 1400), file('-parts-s.avif'), 50)]);
  } else {
    const raw = file('-depth.png');
    try {
      const run = (python) => execFileSync(python, [path.join(HERE, 'depth.py'), png, raw], { stdio: 'pipe' });
      // On Windows python3 is missing, or only a link to the Store.
      try { run('python3'); } catch (e) { try { run('python'); } catch (x) { throw x.code === 'ENOENT' ? e : x; } }
      relief = await bent(raw, wide);
      fs.rmSync(raw);
    } catch (e) {
      console.warn(`No depth map, so ${name} stays flat. For one: pip install onnxruntime pillow numpy, then again. (${String(e.stderr ?? e.message).trim().split('\n').pop()})`);
    }
  }
  if (relief) fs.writeFileSync(file('-parts.json'), JSON.stringify(relief) + '\n');
  const all = fs.existsSync(SIZES) ? JSON.parse(fs.readFileSync(SIZES, 'utf8')) : {};
  all[name] = { ratio: +(width / height).toFixed(4), large, small, wall, parts: !!relief, sheet, made: madeOf(name) };
  const rows = Object.keys(all).sort().map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(all[k])}`);
  fs.writeFileSync(SIZES, `{\n${rows.join(',\n')}\n}\n`);
  const kb = (kind) => `${Math.round(fs.statSync(file(kind)).size / 1024)} KB`;
  return `${name}: ${kb('.avif')} large, ${kb('-s.avif')} small, wall ${wall}${sheet ? `, parts ${kb('-parts.avif')} and ${kb('-parts-s.avif')}` : ''}${relief ? `, shape ${kb('-parts.json')}` : ''}`;
}
