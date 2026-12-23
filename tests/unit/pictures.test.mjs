// src/lib/pictures.js and scripts/build/pictures.mjs: the smaller copies of the site's pictures, their addresses and files.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { copiesIn, make, smaller, sourceOf, widthsFor } from '../../src/lib/pictures.js';
import pictures, { answer } from '../../scripts/build/pictures.mjs';

const pub = fs.mkdtempSync(path.join(os.tmpdir(), 'pictures-'));
after(() => fs.rmSync(pub, { recursive: true, force: true }));
const blank = (width, height) => sharp({ create: { width, height, channels: 3, background: '#b4553f' } });
fs.mkdirSync(path.join(pub, 'a'));
await blank(1600, 900).webp().toFile(path.join(pub, 'a/big.webp'));
await blank(900, 600).png().toFile(path.join(pub, 'a/shot one.png'));
await blank(900, 600).png().toFile(path.join(pub, 'a/shot.png'));
await blank(500, 500).webp().toFile(path.join(pub, 'a/small.webp'));
fs.writeFileSync(path.join(pub, 'a/mark.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900"/>');

test('copies are offered below 80% of the original, which ends the list', async () => {
  const set = await smaller(pub, '/a/big.webp');
  assert.deepEqual([set.width, set.height, set.widths], [1600, 900, [480, 800, 1120]]);
  assert.match(set.srcset, /^\/_astro\/pic\/480-[0-9a-f]{8}\/a\/big\.webp 480w, .* 800w, .* 1120w, \/a\/big\.webp 1600w$/);
  assert.ok(!(await smaller(pub, '/a/big.webp', { original: false })).srcset.includes(' /a/big.webp'));
});

test('a slot gets a copy exactly as wide as itself, at the fine screens\' scales too, and a phone\'s 1080', async () => {
  assert.deepEqual(widthsFor(720), [720, 900, 1080]);
  assert.deepEqual(widthsFor(353), [353, 706, 1080]);
  assert.deepEqual(widthsFor(692 / 3), [231, 462, 1080]);                       // never under 2x of a slot between pixels
  const of = async (sizes) => (await smaller(pub, '/a/big.webp', { sizes })).widths;
  assert.deepEqual(await of('(max-width: 760px) calc(100vw - 48px), 280px'), [280, 560, 1080]);
  assert.deepEqual(await of('80px'), [80, 160, 240]);                            // the same on a phone: 3x of it is enough
  assert.deepEqual(await of('min(100vw - 24px, 88vh)'), [480, 800, 1120]);
});

test('nothing to gain, or nothing sharp can read, is null', async () => {
  for (const src of ['/a/small.webp', '/a/mark.svg', '/a/gone.webp', '/a/shot one.png', 'https://x.test/a.webp', '//x.test/a.webp', '/../../etc/passwd', undefined]) {
    assert.equal(await smaller(pub, src), null, String(src));
  }
});

test('an address leads back to its file, and make() writes that width once', async () => {
  const set = await smaller(pub, '/a/shot.png', { asWebp: true });
  assert.deepEqual(set.widths, [480, 900]);                                     // the PNG's full size, as WebP
  const [copy] = copiesIn(`<img srcset="${set.srcset}">`);
  assert.equal(copy.name, 'a/shot.png.webp');
  assert.equal(sourceOf(pub, copy.name), path.join(pub, 'a/shot.png'));
  assert.equal(sourceOf(pub, '../../etc/passwd'), null);
  const cache = path.join(pub, 'cache');
  const [out] = await make(cache, set.file, [480]);
  const m = await sharp(out).metadata();
  assert.deepEqual([m.format, m.width, m.height], ['webp', 480, 320]);
  const made = fs.statSync(out).mtimeMs;
  assert.equal(fs.statSync((await make(cache, set.file, [480]))[0]).mtimeMs, made);
  // asked for twice at once, and by a second file with the same bytes
  fs.copyFileSync(set.file, path.join(pub, 'a/twin.png'));
  const all = await Promise.all([set.file, set.file, path.join(pub, 'a/twin.png')].map((f) => make(cache, f, [300, 200])));
  assert.equal(new Set(all.map(String)).size, 1);
  assert.deepEqual(await Promise.all(all[0].map(async (f) => (await sharp(f).metadata()).width)), [300, 200]);
});

test('a picture whose name has a bracket or an apostrophe gets its copies, at the address Cloudflare serves without a redirect', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pictures-build-'));
  after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, 'dist'));
  const page = path.join(root, 'dist/index.html');
  const { hooks } = pictures({ publicDir: pub });
  hooks['astro:config:setup']({ command: 'build', config: { root: pathToFileURL(root + '/') } });
  for (const name of ['shot (1).webp', "basil's stall.webp"]) {
    await blank(1600, 900).webp().toFile(path.join(pub, 'a', name));
    const { srcset } = await smaller(pub, `/a/${encodeURIComponent(name)}`);
    assert.ok(srcset.includes(`/a/${encodeURIComponent(name)} 480w`));            // encodeURIComponent leaves ' ( ) alone
    fs.writeFileSync(page, `<img srcset="${srcset.replaceAll("'", '&#x27;')}">`);
    await hooks['astro:build:done']({ dir: pathToFileURL(path.join(root, 'dist/')), logger: { info() {} } });
    for (const { width, h8 } of copiesIn(srcset)) {
      assert.equal((await sharp(path.join(root, `dist/_astro/pic/${width}-${h8}/a`, name)).metadata()).width, width);
    }
    assert.equal(copiesIn(srcset).length, 3);
  }
});

test('a hand-built page gets srcset for data-copies, and nothing else changes', async () => {
  const html = '<p>x</p><img src="big.webp" data-copies="90vw" alt="a"><img src="small.webp" data-copies="90vw" alt="b"><img src="big.webp" alt="c">';
  const out = await answer(html, 'a/index.html', pub);
  assert.match(out, /^<p>x<\/p><img src="big\.webp" srcset="\/_astro\/pic\/480-[^"]*\/a\/big\.webp 1600w" sizes="90vw" alt="a"><img src="small\.webp" alt="b"><img src="big\.webp" alt="c">$/);
});
