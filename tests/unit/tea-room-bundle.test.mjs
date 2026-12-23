// scripts/build/tea-room.mjs over the real public/: the page it writes loads only files it wrote, nothing up front
// is three or a scene, three went in by name and not whole, and a module still finds its pictures by its own address.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { bundle } from '../../scripts/build/tea-room.mjs';

const pub = fileURLToPath(new URL('../../public/', import.meta.url));
const dist = fs.mkdtempSync(path.join(os.tmpdir(), 'tea-room-'));
test.after(() => fs.rmSync(dist, { recursive: true, force: true }));

test('the Tea Room is bundled: one page, its own hashed files, three only in the parts the rooms use', async () => {
  await bundle(pub, dist);
  const html = fs.readFileSync(path.join(dist, 'tea-room/index.html'), 'utf8');
  const out = path.join(dist, '_astro/tea-room');
  const files = fs.readdirSync(out);
  const read = (url) => fs.readFileSync(path.join(dist, url), 'utf8');

  const asked = [...html.matchAll(/<(?:script|link rel="(?:modulepreload|stylesheet)")[^>]* (?:src|href)="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(asked.length >= 3);
  for (const url of asked) assert.ok(files.includes(path.basename(url)) && url.startsWith('/_astro/tea-room/'), url);
  assert.doesNotMatch(html, /importmap|(?:src|href)="[^"/#]*\.(?:js|css)"/);

  // a script whose code did not come has a way back (startAgain, in the page itself: nothing else would be there to run)
  assert.match(html, /function startAgain\(/);
  for (const [tag] of html.matchAll(/<script type="module"[^>]*>/g)) assert.match(tag, /^<script type="module" src="[^"]+" onerror="startAgain\(\)">$/);

  const first = asked.filter((url) => url.endsWith('.js'));
  assert.ok(!first.some((url) => read(url).includes('WebGLRenderer')), 'three is loaded up front');
  assert.ok(first.reduce((n, url) => n + zlib.gzipSync(read(url)).length, 0) < 45_000, 'the code before the first room');

  const code = files.filter((f) => f.endsWith('.js')).map((f) => [f, read('/_astro/tea-room/' + f)]);
  for (const [f, text] of code) {
    assert.doesNotMatch(text, /import\.meta\.url/, f);
    assert.doesNotMatch(text, /(?:from|import\()\s*["'](?:three|scenes\/)/, f);
  }
  // A namespace of three passed as a value would keep every geometry and loader it has.
  const three = code.find(([, text]) => text.includes('WebGLRenderer') && text.includes('isMeshStandardMaterial'));
  assert.ok(three && !code.some(([, text]) => /TorusKnotGeometry|AnimationLoader/.test(text)), 'three went in whole');

  for (const f of files.filter((f) => f.endsWith('.css'))) {
    for (const [, url] of read('/_astro/tea-room/' + f).matchAll(/url\(["']?([^"')]+)/g)) {
      if (/^(data:|#)/.test(url)) continue;
      assert.ok(url.startsWith('/') && fs.existsSync(path.join(pub, url)), `${f}: ${url}`);
    }
  }
});

test('a room other than the garden leaves its pictures to wake()', () => {
  const html = fs.readFileSync(path.join(pub, 'tea-room/index.html'), 'utf8');
  const [header] = html.split('<section');   // (the portrait in it is on screen from the start)
  for (const section of html.split(/(?=<section id=")/).slice(1)) {
    const id = section.match(/^<section id="([^"]+)"/)[1];
    if (id === 'home') continue;
    for (const [, src] of section.split('</section>')[0].matchAll(/<img[^>]* src="([^"]+)"/g)) assert.ok(header.includes(src), `${id}: ${src}`);
  }
});
