#!/usr/bin/env node
// npm run music:press: gets every release in src/data/music.json ready for the music page. For each new or changed
// recording it measures the skyline and the room's light, and cuts the short clips heard through the walls. It fills in
// a missing duration, notices a new take under an old name, and makes the small covers (art.mjs).
//   -- --from <dir>            read masters from a folder (names as in the URL, / written __) before the live site
//   -- --only <words>          only recordings whose address holds these words
//   -- --again               also those already done
//   -- --room <name> <png>     put a painting in every size the page asks for (docs/MUSIC.md)
//            --parts <dir>    with the parts relief.py cut it into, so they slide past each other
// Then npm run media:push sends the clips to R2. Unpressed releases still play: they only miss the extras.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashOf, slugOf, tracksOf } from '../../src/lib/music/tracks.js';
import { shrink } from './art.mjs';
import { liveliest, measure, run } from './measure.mjs';
import { hang } from './rooms.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const at = (...p) => path.join(ROOT, ...p);
const PRESSED = at('src/data/music-pressed.json');
const LEVELS = at('public/music/levels');
const WALLS = at('public/media/music/walls');
const SITE = 'https://aaronorelup.com';
const CLIP = { movement: 8.6, song: 12.6 };

const args = process.argv.slice(2);
const option = (name) => { const i = args.indexOf(name); return i < 0 ? null : args[i + 1]; };

if (args.includes('--room')) {
  const i = args.indexOf('--room');
  console.log(await hang(args[i + 1], args[i + 2], option('--parts')));
  process.exit(0);
}

const MUSIC = at('src/data/music.json');
const music = JSON.parse(fs.readFileSync(MUSIC, 'utf8'));
const pressed = fs.existsSync(PRESSED) ? JSON.parse(fs.readFileSync(PRESSED, 'utf8')) : {};
const only = option('--only');
const tracks = tracksOf(music).filter((t) => !only || t.audio.includes(only));

const md5 = (file) => createHash('md5').update(fs.readFileSync(file)).digest('hex');
const localOf = (track) => [option('--from') && path.join(option('--from'), track.audio.slice(1).replaceAll('/', '__')), at('public', track.audio)]
  .find((f) => f && fs.existsSync(f));
const retaken = (track) => { const file = localOf(track); return !!file && md5(file) !== pressed[track.audio]?.from; };
const stale = tracks.filter((t) => args.includes('--again') || pressed[t.audio]?.hash !== hashOf(t) || retaken(t));

async function master(track) {
  const local = localOf(track);
  if (local) return { file: local, done() {} };
  const answer = await fetch(SITE + track.audio);
  if (!answer.ok) throw new Error(`${track.title}: ${track.audio} is neither under public/ nor on the site (${answer.status})`);
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'press-')), 'master.mp3');
  fs.writeFileSync(file, Buffer.from(await answer.arrayBuffer()));
  return { file, done: () => fs.rmSync(path.dirname(file), { recursive: true }) };
}

async function press(track) {
  const { file, done } = await master(track);
  try {
    const { duration, loud, levels, sky } = await measure(file);
    if (track.duration == null) {
      track.duration = Math.round(duration * 100) / 100;
      const key = new RegExp(`"audio":\\s*${JSON.stringify(track.audio).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);
      fs.writeFileSync(MUSIC, fs.readFileSync(MUSIC, 'utf8').replace(key, (mine) => `${mine}, "duration": ${track.duration}`));
    } else if (Math.abs(duration - track.duration) > 2) {
      console.warn(`${track.title}: music.json says ${track.duration} s, the recording is ${duration.toFixed(2)} s`);
    }
    const slug = slugOf(track);
    fs.writeFileSync(path.join(LEVELS, `${slug}.bin`), levels);
    const parts = track.movements ?? [[0]];
    const length = track.movements ? CLIP.movement : CLIP.song;
    const clips = parts.map(([from], i) => liveliest(loud, from, parts[i + 1]?.[0] ?? duration, length));
    const mine = new RegExp(`^${slug.replace(/[^\w-]/g, '\\$&')}-\\d+-\\d+\\.mp3$`);
    for (const f of fs.readdirSync(WALLS)) if (mine.test(f)) fs.rmSync(path.join(WALLS, f));
    await Promise.all(clips.map((start, i) => run('ffmpeg', ['-v', 'error', '-y', '-ss', String(start), '-t', String(length),
      '-i', file, '-ac', '1', '-ar', '32000', '-b:a', '56k', '-map_metadata', '-1',
      '-af', `afade=t=in:d=0.25,afade=t=out:st=${(length - 0.7).toFixed(1)}:d=0.7`, path.join(WALLS, `${slug}-${i}-${start}.mp3`)])));
    pressed[track.audio] = { hash: hashOf(track), from: md5(file), sky, clips };
  } finally { done(); }
}

for (const dir of [LEVELS, WALLS]) fs.mkdirSync(dir, { recursive: true });
const queue = [...stale];
const failures = [];
await Promise.all(Array.from({ length: Math.min(4, os.cpus().length) }, async () => {
  for (let t = queue.shift(); t; t = queue.shift()) {
    try { await press(t); console.log(`pressed ${t.title}`); } catch (e) { failures.push(e.message); }
  }
}));

const known = new Set(tracksOf(music).map((t) => t.audio));
const rows = tracksOf(music).filter((t) => pressed[t.audio]).map((t) => `  ${JSON.stringify(t.audio)}: ${JSON.stringify(pressed[t.audio])}`);
fs.writeFileSync(PRESSED, `{\n${rows.join(',\n')}\n}\n`);
const slugs = new Set(tracksOf(music).map(slugOf));
for (const f of fs.readdirSync(LEVELS)) if (!slugs.has(f.replace(/\.bin$/, ''))) fs.rmSync(path.join(LEVELS, f));
const covers = await shrink(music, { at, site: SITE, again: args.includes('--again'), only: only && tracks.map((t) => t.art) });
if (covers.made) console.log(`${covers.made} small covers made.`);
const broken = failures.length;
failures.push(...covers.failures);
console.log(`${stale.length - broken} pressed, ${tracks.length - stale.length} already done, ${known.size} in the building.`);
if (stale.length) console.log('Next: npm run media:push, then commit.');
for (const line of failures) console.error(line);
process.exitCode = failures.length ? 1 : 0;
