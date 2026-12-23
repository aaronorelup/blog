// The homepage's baked world (src/scripts/home/scene/baked/) against what it is made from: its sources have not moved on
// since the last npm run bake, each file unpacks whole, and every number in it is one the browser can use.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { MATERIALS } from '../../src/scripts/home/scene/materials.js';
import { unpack } from '../../src/scripts/home/scene/unpack.js';
import { stamp } from '../../scripts/tools/tea-house/stamp.js';

const file = (name) => fileURLToPath(new URL(`../../src/scripts/home/scene/baked/${name}`, import.meta.url));

test('the bake is fresh: run npm run bake and commit src/scripts/home/scene/baked/', () => {
  assert.deepEqual(JSON.parse(readFileSync(file('sources.json'), 'utf8')), stamp());
});

for (const [name, sets] of [['world.bin', ['', 'andon', 'far', 'ground', 'noren', 'pond']], ['winter-wide.bin', ['', 'bulbs']], ['winter-tall.bin', ['', 'bulbs']]]) {
  test(`${name} unpacks whole`, async () => {
    const { data, index, sets: got } = await unpack(new Uint8Array(readFileSync(file(name))));
    const n = data.byteLength / 16, bytes = new Uint8Array(data);
    assert.deepEqual(got.map((s) => s.name).sort(), sets);
    assert.equal(got.reduce((a, s) => a + s.count, 0), index.length, 'the sets cover every index');
    assert.ok(index.every((i) => i < n), 'every index names a vertex');
    for (let i = 0; i < n; i++) assert.ok(bytes[i * 16 + 12] < MATERIALS.length, `vertex ${i} has a material`);
  });
}
