// The music page's data: every release was pressed after its last change, its files are where the page asks for them,
// its parts and notes lie inside the recording, and a release with no painting still gets a room.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { artOf, clipUrl, hashOf, slugOf, tracksOf } from '../../src/lib/music/tracks.js';
import { roomOf } from '../../src/lib/music/rooms.js';
import { ROOMS } from '../../src/data/rooms.js';
import { madeOf } from '../../scripts/music/rooms.mjs';

const root = new URL('../../', import.meta.url);
const json = (rel) => JSON.parse(fs.readFileSync(new URL(rel, root), 'utf8'));
const has = (rel) => fs.existsSync(new URL(rel, root));
const music = json('src/data/music.json');
const pressed = json('src/data/music-pressed.json');
const manifest = json('src/data/media-manifest.json');
const media = manifest.files ?? manifest;
const art = json('src/data/room-art.json');
const tracks = tracksOf(music);

test('every release is pressed: if this fails, run npm run music:press and npm run media:push', () => {
  assert.deepEqual(tracks.filter((t) => pressed[t.audio]?.hash !== hashOf(t)).map((t) => t.title), []);
  for (const t of tracks) {
    const { sky, clips } = pressed[t.audio];
    assert.match(sky, /^[0-9a-z]{120}$/, t.title);
    assert.equal(clips.length, t.movements?.length ?? 1, t.title);
    assert.ok(has(`public/music/levels/${slugOf(t)}.bin`), `${t.title} has its levels`);
    clips.forEach((_, i) => {
      const url = clipUrl(t, clips, i);
      assert.ok(media[url] || has('public' + url), `${url} is in R2 (npm run media:push)`);
    });
  }
});

test('every cover has its small copy: if this fails, run npm run music:press', () => {
  const small = json('src/data/music-art.json');
  assert.deepEqual(artOf(music).filter((a) => !small[a] || !has(`public/music/art/${small[a]}.webp`)), []);
});

test('the tea room has every twenty minute set too (public/tea-room/collections.js)', () => {
  const shelf = fs.readFileSync(new URL('public/tea-room/collections.js', root), 'utf8');
  assert.deepEqual(music.sets.filter((s) => s.duration > 900 && !shelf.includes(`"${s.audio}"`)).map((s) => s.title), []);
});

test('levels are 20 frames of three bands a second, as long as the recording', () => {
  for (const t of tracks) {
    const { size } = fs.statSync(new URL(`public/music/levels/${slugOf(t)}.bin`, root));
    assert.ok(Math.abs(size / 60 - t.duration) < 3, `${t.title}: ${size / 60} s of levels for ${t.duration} s`);
  }
});

test('no two recordings share a slug, parts run forward and notes fall inside the set', () => {
  assert.equal(new Set(tracks.map(slugOf)).size, tracks.length);
  for (const t of music.sets) {
    const starts = (t.movements ?? []).map(([at]) => at);
    assert.deepEqual(starts, [...starts].sort((a, b) => a - b), t.title);
    if (starts.length) assert.equal(starts[0], 0, `${t.title} starts with its first part`);
    for (const at of [...starts, ...(t.notes ?? []).map(([s]) => s)]) assert.ok(at >= 0 && at < t.duration, `${t.title}: ${at}`);
  }
});

test('a release with no painting moves into the empty room', () => {
  assert.equal(roomOf({}).name, 'vacant');
  assert.equal(roomOf({ room: 'not-painted-yet' }).name, 'vacant');
  const painted = music.sets.find((s) => art[s.room]);
  assert.equal(roomOf(painted).name, painted.room);
});

test('every painting has its files, and every room with moving things has a painting', () => {
  for (const name of Object.keys(ROOMS)) assert.ok(art[name], `${name} is painted`);
  for (const [name, { parts, sheet, wall, made }] of Object.entries(art)) {
    for (const kind of ['.avif', '-s.avif', '.webp', ...(parts ? ['-parts.json'] : []), ...(sheet ? ['-parts.avif', '-parts-s.avif'] : [])]) assert.ok(has(`public/music/rooms/${name}${kind}`), name + kind);
    assert.match(wall, /^#[0-9a-f]{6}$/);
    assert.equal(made, madeOf(name), `${name} was changed by hand: hang it with npm run music:press -- --room`);
  }
});

test('what the music drives in a painting is on a part that painting was cut into', () => {
  const partsOf = (name) => JSON.parse(fs.readFileSync(new URL(`../../public/music/rooms/${name}-parts.json`, import.meta.url), 'utf8')).parts.map((p) => p.name);
  for (const [name, { props }] of Object.entries(ROOMS)) for (const { kind, on } of props) if (on) assert.ok(partsOf(name).includes(on), `${name}: the ${kind} is on ${on}`);
  const page = fs.readFileSync(new URL('../../src/pages/music/index.astro', import.meta.url), 'utf8'), named = [...page.matchAll(/data-on="([^"]+)"/g)].map((m) => m[1]);
  const all = new Set(Object.keys(art).filter((name) => art[name].parts).flatMap(partsOf));
  for (const on of named) assert.ok(all.has(on), `no painting has a part named ${on}`);
});
