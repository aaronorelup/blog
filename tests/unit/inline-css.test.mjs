// scripts/build/inline-css.mjs: a page's /_astro/ stylesheets are written into its head in their order and place, each
// under its file's name; nothing else is touched. Then the real build, when there is one: each inlined sheet is its
// file's text, and the overlay (load-view.js) finds the homepage's by the same names.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { inlined } from '../../scripts/build/inline-css.mjs';

test('each /_astro/ sheet of the head becomes <style data-href>, in place, and only those', () => {
  const read = (href) => ({ '/_astro/a.css': "a{content:'$&'}\n", '/_astro/b.css': 'b{}' })[href];
  const html = '<head><link rel="preload" href="/fonts/x.woff2"><link rel="stylesheet" href="/_astro/a.css">'
    + '<link rel="stylesheet" href="/_astro/b.css" data-room><link rel="stylesheet" href="/labs/own.css"></head>'
    + '<body><pre>&lt;link></pre><link rel="stylesheet" href="/_astro/b.css"></body>';
  assert.equal(inlined(html, read), '<head><link rel="preload" href="/fonts/x.woff2">'
    + "<style data-href=\"/_astro/a.css\">a{content:'$&'}</style><style data-href=\"/_astro/b.css\" data-room>b{}</style>"
    + '<link rel="stylesheet" href="/labs/own.css"></head>'
    + '<body><pre>&lt;link></pre><link rel="stylesheet" href="/_astro/b.css"></body>');
  assert.equal(inlined('no head', read), 'no head');
});

test('the built homepage and a post carry their sheets, whole', { skip: !fs.existsSync('dist/ledger/index.html') && 'no build' }, () => {
  for (const page of ['index.html', 'ledger/index.html', '404.html']) {
    const sheets = [...fs.readFileSync(path.join('dist', page), 'utf8').matchAll(/<style data-href="([^"]+)">([\s\S]*?)<\/style>/g)];
    assert.ok(sheets.length > 0, page);
    for (const [, href, css] of sheets) assert.equal(css, fs.readFileSync(path.join('dist', href), 'utf8').trim(), `${page} ${href}`);
  }
});
