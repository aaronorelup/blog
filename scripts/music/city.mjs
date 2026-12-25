// The city beside the tower (styles/city.css), in the sizes the page asks for:
//   node scripts/music/city.mjs <folder>   with far, mid, left and right (and each again as -day) and earth as .png
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../public/music/city');
const WIDTH = { far: 2400, mid: 1800, left: 900, right: 900, earth: 760 };
const from = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });
for (const file of fs.readdirSync(from ?? '.').filter((f) => /^(far|mid|left|right|earth)(-day)?\.png$/.test(f))) {
  const name = file.slice(0, -4), to = path.join(OUT, `${name}.avif`);
  await sharp(path.join(from, file)).resize(WIDTH[name.split('-')[0]]).avif({ quality: 46, effort: 6 }).toFile(to);
  console.log(`${name}: ${Math.round(fs.statSync(to).size / 1024)} KB`);
}
