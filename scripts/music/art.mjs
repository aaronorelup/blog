// Small copies of the covers and posters, for the windows, the tickets and the player: public/music/art/, listed in
// src/data/music-art.json by the picture they were made from. A new picture takes a new name, or `-- --again`.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { artOf } from '../../src/lib/music/tracks.js';

const nameOf = (art) => art.replace(/\.\w+$/, '').split('/').slice(-2).join('-');

export async function shrink(music, { at, site, again, only }) {
  const out = at('public/music/art'), list = at('src/data/music-art.json');
  fs.mkdirSync(out, { recursive: true });
  const done = fs.existsSync(list) ? JSON.parse(fs.readFileSync(list, 'utf8')) : {};
  const arts = artOf(music), failures = [];
  const wanted = arts.filter((a) => (!done[a] || again || !fs.existsSync(path.join(out, `${done[a]}.webp`))) && (!only || only.includes(a)));
  await Promise.all(wanted.map(async (art) => {
    try {
      const local = at('public', art);
      const picture = fs.existsSync(local) ? fs.readFileSync(local) : await fetch(site + art).then(async (r) => {
        if (!r.ok) throw new Error(`neither under public/ nor on the site (${r.status})`);
        return Buffer.from(await r.arrayBuffer());
      });
      await sharp(picture).resize({ width: 720, withoutEnlargement: true }).webp({ quality: 64 }).toFile(path.join(out, `${nameOf(art)}.webp`));
      done[art] = nameOf(art);
    } catch (e) { failures.push(`${art}: ${e.message}`); }
  }));
  const rows = arts.filter((a) => done[a]).map((a) => `  ${JSON.stringify(a)}: ${JSON.stringify(done[a])}`);
  fs.writeFileSync(list, `{\n${rows.join(',\n')}\n}\n`);
  const kept = new Set(arts.map((a) => done[a]));
  for (const f of fs.readdirSync(out)) if (!kept.has(f.replace(/\.webp$/, ''))) fs.rmSync(path.join(out, f));
  return { made: wanted.length - failures.length, failures };
}
