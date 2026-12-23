#!/usr/bin/env node
// npm run music:press: gets every release in src/data/music.json ready for the music page. For each new or changed
// recording it measures the skyline and the room's light, and cuts the short clips heard through the walls.
//   -- --from <dir>            read masters from a folder (names as in the URL, / written __) before the live site
//   -- --only <words>          only recordings whose address holds these words
//   -- --again               also those already done
//   -- --room <name> <png>     put a painting in src/data/rooms.js's place for it, in every size (docs/MUSIC.md)
// Then npm run media:push sends the clips to R2. Unpressed releases still play: they only miss the extras.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashOf, slugOf, tracksOf } from '../../src/lib/music/tracks.js';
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
  console.log(await hang(args[i + 1], args[i + 2]));
  process.exit(0);
}

const music = JSON.parse(fs.readFileSync(at('src/data/music.json'), 'utf8'));
const pressed = fs.existsSync(PRESSED) ? JSON.parse(fs.readFileSync(PRESSED, 'utf8')) : {};
const only = option('--only');
const tracks = tracksOf(music).filter((t) => !only || t.audio.includes(only));
const stale = tracks.filter((t) => args.includes('--again') || pressed[t.audio]?.hash !== hashOf(t));

async function master(track) {
  const local = [option('--from') && path.join(option('--from'), track.audio.slice(1).replaceAll('/', '__')), at('public', track.audio)]
    .find((f) => f && fs.existsSync(f));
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
    if (Math.abs(duration - track.duration) > 2) {
      console.warn(`${track.title}: music.json says ${track.duration} s, the recording is ${duration.toFixed(2)} s`);
    }
    const slug = slugOf(track);
    fs.writeFileSync(path.join(LEVELS, `${slug}.bin`), levels);
    const parts = track.movements ?? [[0]];
    const length = track.movements ? CLIP.movement : CLIP.song;
    const clips = parts.map(([from], i) => liveliest(loud, from, parts[i + 1]?.[0] ?? duration, length));
    await Promise.all(clips.map((start, i) => run('ffmpeg', ['-v', 'error', '-y', '-ss', String(start), '-t', String(length),
      '-i', file, '-ac', '1', '-ar', '32000', '-b:a', '56k', '-map_metadata', '-1',
      '-af', `afade=t=in:d=0.25,afade=t=out:st=${(length - 0.7).toFixed(1)}:d=0.7`, path.join(WALLS, `${slug}-${i}-${start}.mp3`)])));
    pressed[track.audio] = { hash: hashOf(track), sky, clips };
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
console.log(`${stale.length - failures.length} pressed, ${tracks.length - stale.length} already done, ${known.size} in the building.`);
if (stale.length) console.log('Next: npm run media:push, then commit.');
for (const line of failures) console.error(line);
process.exitCode = failures.length ? 1 : 0;
