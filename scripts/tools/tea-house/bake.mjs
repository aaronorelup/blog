// npm run bake: the homepage's world, from the parts in this folder to the small files the browser reads
// (src/scripts/home/scene/baked/): world.bin, and the winter's props for a wide and for a tall window (winter-*.bin),
// their light traced among the garden's. Run it after changing anything here, materials.js or plants.js, and commit
// what it writes; baked/sources.json holds what they were made from, and npm test fails when that has moved on.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MOUNDS, SHRUBS, TREES, crownOf } from '../../../src/scripts/home/scene/plants.js';
import { collect } from './collect.js';
import { seen } from './cull.js';
import { buildGarden } from './garden.js';
import { buildHouse } from './house.js';
import { buildInterior } from './interior.js';
import { group } from './kit.js';
import { LAMPS, buildLamps } from './lamps.js';
import { light } from './light.js';
import { pack } from './pack.js';
import { stamp } from './stamp.js';

const OUT = fileURLToPath(new URL('../../../src/scripts/home/scene/baked/', import.meta.url));
const only = process.argv[2];
mkdirSync(OUT, { recursive: true });

// the crowns stop light here as they will in the browser
const solids = [...TREES.flatMap((t) => crownOf(t).map((b) => [...b, 0.75])), ...MOUNDS.map(([x, z, r]) => [x, -0.5, z, r, 0.9]),
  ...SHRUBS.map(([x, z, r]) => [x, r * 0.55, z, r, 0.9])];

const say = (name, { bin, head, sizes }, t0) => console.log(`${name}: ${(bin.length / 1024).toFixed(1)} KB, ${head.n} vertices, ${head.idx / 3} triangles, ${((performance.now() - t0) / 1000).toFixed(1)} s`,
  head.sets.map((s) => `${s.name || 'main'} ${s.count / 3}`).join(', '), '| KB a stream:', sizes);

const join = (a, b) => {
  const n = a.mat.length, out = {};
  for (const k of ['pos', 'nor', 'hull', 'mat', 'flags', 'sway']) out[k] = a[k].concat(b[k]);
  out.tris = a.tris.concat(b.tris.map((t) => ({ ...t, a: t.a + n, b: t.b + n, c: t.c + n })));
  return out;
};

let t0 = performance.now();
const world = await collect(group(buildHouse(), buildInterior(), buildLamps(), buildGarden()), seen);
if (!only || only === 'world') {
  const file = pack(world, await light(world, { solids, lamps: LAMPS }));
  writeFileSync(OUT + 'world.bin', file.bin);
  say('world', file, t0);
}
if (!only || only === 'winter') {
  const { buildWinter } = await import('./winter/index.js');
  const garden = { ...world, tris: world.tris.filter((t) => t.set !== 'pond' && t.set !== 'noren') };    // put away in winter (view.js)
  for (const tall of [false, true]) {
    t0 = performance.now();
    const props = await collect(buildWinter({ portrait: tall }), (geo) => seen(geo, { kinds: [tall ? 'tall' : 'wide'], among: garden }));
    const from = world.mat.length, all = join(garden, props);
    const file = pack(all, await light(all, { solids, lamps: LAMPS, from }), from);
    writeFileSync(OUT + `winter-${tall ? 'tall' : 'wide'}.bin`, file.bin);
    say(`winter-${tall ? 'tall' : 'wide'}`, file, t0);
  }
}
writeFileSync(OUT + 'sources.json', JSON.stringify(stamp(), null, 1) + '\n');
