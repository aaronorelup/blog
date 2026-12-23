// public/_headers as Cloudflare applies it to every file of public/ and to the names a build makes. Each rule that
// matches a path is applied, sorted by path, and a second value of a header is joined to the first ("max-age=300,
// max-age=86400"), which no browser reads as either: so every header of every file must come out once, and the same
// whether the rules run sorted or as written.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const root = new URL('../../', import.meta.url);
const rules = [];
for (const line of fs.readFileSync(new URL('public/_headers', root), 'utf8').split('\n').map((l) => l.trim())) {
  if (!line || line.startsWith('#')) continue;
  if (line.startsWith('/')) rules.push({ path: line, clears: [], sets: [] });
  else if (line.startsWith('! ')) rules.at(-1).clears.push(line.slice(2).toLowerCase());
  else rules.at(-1).sets.push([line.slice(0, line.indexOf(':')).toLowerCase(), line.slice(line.indexOf(':') + 1).trim()]);
}
const literal = (s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
for (const rule of rules) rule.matches = new RegExp(`^${rule.path.split('*').map(literal).join('.*')}$`);
const sorted = [...rules].sort((a, b) => Buffer.compare(Buffer.from(a.path), Buffer.from(b.path)));

// { header: [values sent] } for a path, as workers-shared's attachCustomHeaders does it.
function headersOf(path, inOrder = sorted) {
  const out = {};
  for (const { matches, clears, sets } of inOrder) {
    if (!matches.test(path)) continue;
    for (const name of clears) delete out[name];
    for (const [name, value] of sets) (out[name] ??= []).push(value);
  }
  return out;
}
const cacheOf = (path) => headersOf(path)['cache-control']?.join(', ') ?? 'default';

const files = fs.readdirSync(new URL('public/', root), { recursive: true, withFileTypes: true }).filter((f) => f.isFile())
  .map((f) => `${f.parentPath}/${f.name}`.replaceAll('\\', '/').replace(/^.*?\/public\//, '/').replace(/\/index\.html$/, '/'));
const MADE = ['/', '/ledger/', '/ledger/a-post/', '/ledger/a-post.md', '/llms.txt', '/_astro/page.0a1b2c3d.css', '/_astro/picture.0a1b2c3d.webp',
  '/_astro/face.0a1b2c3d.woff2', '/og/a-post.jpg', '/pagefind/pagefind.js', '/pagefind/index/en_1.pf_index', '/pagefind/fragment/en_1.pf_fragment'];

test('each path has one block, and there are no more than Cloudflare reads', () => {
  const paths = rules.map((r) => r.path);
  assert.deepEqual(paths.filter((p, i) => paths.indexOf(p) !== i), [], 'an older wrangler keeps only the last block of a path');
  assert.ok(rules.length <= 100, `${rules.length} rules`);
  assert.deepEqual(paths.filter((p) => p.split('*').length > 2), [], 'one * a path');
});

test('every file gets each header once, whatever order the rules are applied in', () => {
  assert.ok(files.length > 1000 && files.includes('/tea-room/cup/'), `${files.length} files`);
  for (const path of [...files, ...MADE]) {
    const got = headersOf(path);
    for (const [name, values] of Object.entries(got)) {
      const sent = name === 'x-robots-tag' ? [...new Set(values)] : values;   // a folder's two rules say it twice, which is harmless
      assert.equal(sent.length, 1, `${path} has ${name}: ${values.join(', ')}`);
    }
    assert.deepEqual(headersOf(path, rules), got, path);
  }
});

test('how long a browser keeps what', () => {
  const YEAR = 'public, max-age=31536000, immutable', DAY = 'public, max-age=86400, stale-while-revalidate=604800';
  for (const [path, want] of Object.entries({
    '/_astro/page.0a1b2c3d.css': YEAR, '/_astro/picture.0a1b2c3d.webp': YEAR, '/fonts/gelica.0a1b2c3d.woff2': YEAR,
    '/pagefind/index/en_1.pf_index': YEAR, '/pagefind/fragment/en_1.pf_fragment': YEAR, '/pagefind/pagefind.js': 'public, max-age=300',
    '/media/icons/AO-001-96.webp': DAY, '/music/art/keep-warm-cover.webp': DAY, '/music/rooms/a.webp': DAY, '/ledger/previews.json': 'public, max-age=300',
    // Cloudflare's own default, max-age=0, must-revalidate: pages, the scripts and styles that must match them, and
    // pictures by a plain name, which get replaced under it (a sprite sheet together with the grid its script holds).
    '/media/projects/a.webp': 'default', '/tea-room/art/02.webp': 'default', '/tea-room/cup/art/betty-swim.webp': 'default',
    '/': 'default', '/tea-room/': 'default', '/tea-room/cup/': 'default', '/tea-room/cup/cup.js': 'default', '/tea-room/room.css': 'default',
  })) assert.equal(cacheOf(path), want, path);
});
