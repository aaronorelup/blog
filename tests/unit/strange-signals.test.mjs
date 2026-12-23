// The Barbapapa guide's pages carry what app.js draws on them (scripts/tools/strange-signals-paint.mjs), so a reader
// sees them before their scripts. A film whose title or essay changed in data.js needs that tool run again.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const DIR = new URL('../../public/labs/strange-signals/', import.meta.url);
const read = (file) => fs.readFileSync(new URL(file, DIR), 'utf8');
const text = (s) => s.replace(/<[^>]*>/g, '').replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, c) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' })[c]).replace(/\s+/g, ' ').trim();

test('every page of the guide is painted as its data says, the home page and all the films', () => {
  const window = {};
  vm.runInNewContext(read('data.js'), { window, URL, document: { currentScript: { src: 'https://x.test/data.js' } } });
  assert.equal(window.testCases, undefined, 'the three games come when one is opened (cases.js)');
  assert.ok(window.folios.length >= 109);
  const stale = [];
  for (const film of window.folios) {
    const main = /<main\b[^>]*>([^]*?)<script data-painted>/.exec(read(`films/${film.slug}/index.html`))?.[1] ?? '';
    const headings = [...main.matchAll(/<h2><a href="[^"]*~p\d+">([^]*?)<\/a><\/h2>/g)].map((m) => text(m[1]));
    if (text(/<h1>([^]*?)<\/h1>/.exec(main)?.[1] ?? '') !== text(film.title) || !text(main).includes(text(film.hook).slice(0, 80))
      || headings.join('|') !== film.body.map(([heading]) => text(heading)).join('|')) stale.push(film.slug);
  }
  assert.deepEqual(stale, [], 'run node scripts/tools/strange-signals-paint.mjs');
  assert.match(read('index.html'), /<main\b[^>]*>\s*<section class="opening">[^]*<script data-painted>/);
});
