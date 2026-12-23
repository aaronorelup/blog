// views.css (the ledger, search, projects, about and research rules) is carried only by the pages that show those views
// and the homepage; a post page carries site.css alone, which is what keeps its weight down. Over the dist/ the last
// npm run build wrote: the homepage carries views.css, every page that has it has it after site.css, and no other
// page with site.css has an element a views.css rule styles (all of a selector's classes on the page; what a
// script adds later is not seen). A hit means the rule belongs in parts.css, or the page should import views.css.
// A page's sheets are the <style data-href> of its head (scripts/build/inline-css.mjs), none left a <link>.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const dist = path.join(root, 'dist');

// Each selector of a stylesheet, with the classes it needs: comments, @-rule preludes and keyframe steps left out.
function selectors(css) {
  const out = [];
  for (const m of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{};]+)\{/g)) {
    const prelude = m[1].trim();
    if (!prelude || prelude.startsWith('@') || /^(from|to|[\d.]+%)(\s*,\s*(from|to|[\d.]+%))*$/.test(prelude)) continue;
    let depth = 0;
    let part = '';
    for (const ch of `${prelude},`) {
      if (ch === ',' && depth === 0) {
        const sel = part.trim();
        if (sel) out.push({ sel, classes: [...new Set([...sel.replace(/\([^)]*\)/g, '').matchAll(/\.([\w-]+)/g)].map((c) => c[1]))] });
        part = '';
        continue;
      }
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      part += ch;
    }
  }
  return out;
}

const sheetsOf = (html) => [...html.matchAll(/<style data-href="([^"]+)"/g)].map((m) => m[1]);
const classesOf = (html) => new Set([...html.matchAll(/\sclass="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)).filter(Boolean));

test('selectors() reads each selector and the classes it needs', () => {
  const got = selectors('/* .x { */ .a, .b .c:hover::after { x: 1 }\n@media (max-width: 9px) { .d:not(.e, .f) > i { y: 2 } }\n'
    + '@keyframes k { from { o: 0 } 50% { o: 1 } to { o: 1 } }\nmark.hl{z:3}');
  assert.deepEqual(got.map((s) => [s.sel, s.classes]), [['.a', ['a']], ['.b .c:hover::after', ['b', 'c']],
    ['.d:not(.e, .f) > i', ['d']], ['mark.hl', ['hl']]]);
});

test('a post page carries site.css alone; views.css comes after it, on the homepage and the views that use it', (t) => {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  const read = (rel) => fs.readFileSync(path.join(dist, rel), 'utf8');
  if (!fs.existsSync(path.join(dist, 'ledger', 'index.html'))) return t.skip('no build: run npm run build first');
  const post = fs.readdirSync(path.join(dist, 'ledger'), { withFileTypes: true })
    .find((e) => e.isDirectory() && fs.existsSync(path.join(dist, 'ledger', e.name, 'index.html'))).name;
  const site = sheetsOf(read(`ledger/${post}/index.html`));
  const views = sheetsOf(read('ledger/index.html')).filter((h) => !site.includes(h));
  assert.equal(site.length, 1, `a post page carries one stylesheet, site.css: ${site}`);
  assert.equal(views.length, 1, `/ledger/ carries one more, views.css: ${views}`);
  assert.ok(sheetsOf(read('index.html')).includes(views[0]), 'the homepage carries views.css, so its overlay adopts none');

  const rules = [...fs.readFileSync(path.join(root, 'src/styles/views.css'), 'utf8').matchAll(/@import '\.\/([\w-]+\.css)'/g)].map((m) => m[1])
    .flatMap((f) => selectors(fs.readFileSync(path.join(root, 'src/styles', f), 'utf8')).map((s) => ({ ...s, file: f })))
    .filter((s) => s.classes.length);
  assert.ok(rules.length > 100, `views.css's selectors read: ${rules.length}`);

  const stray = [];
  for (const file of walk(dist).filter((f) => f.endsWith('.html'))) {
    const html = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(html, /<link rel="stylesheet" href="\/_astro\//, `${path.relative(dist, file)} still waits for a stylesheet`);
    const sheets = sheetsOf(html);
    if (!sheets.includes(site[0])) continue;
    const rel = path.relative(dist, file).replace(/\\/g, '/');
    if (sheets.includes(views[0])) {
      assert.ok(sheets.indexOf(views[0]) > sheets.indexOf(site[0]), `${rel} has views.css before site.css`);
      continue;
    }
    const has = classesOf(html);
    for (const r of rules) if (r.classes.every((c) => has.has(c))) stray.push(`${rel}: ${r.file} ${r.sel}`);
  }
  assert.deepEqual(stray, [], 'pages that use a views.css rule without carrying it');
});
