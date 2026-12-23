// scripts/tools/tea-freeze.mjs on a made-up build: a script's folder string ('/x/y/' + name) is pointed at the copy
// only when the copy holds every file of that folder, and never under /media/ (its video is in R2, not in dist/), so a
// prefix of video or of other pages stays live. An inlined sheet keeps its rules, pointed at the copy, and loses its name.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { freeze } from '../../scripts/tools/tea-freeze.mjs';

test('a folder string is pointed at the copy only when the copy holds the whole folder', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'freeze-'));
  const put = (rel, text) => {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), text);
  };
  put('dist/media/previews/a.webp', 'a');
  put('dist/media/previews/b.webp', 'b');
  put('dist/media/previews/clip.mp4', 'v');
  put('dist/x/hero/one.webp', '1');
  put('dist/media/post/still.webp', 's'); // the post's film, /media/post/film.mp4, is in R2: dist/ holds the still alone
  put('dist/fonts/a.woff2', 'f');
  put('dist/p/index.html', '<html><head><meta name="viewport" content="width=device-width">' +
    '<meta name="ao-build" content="abc"><style data-href="/_astro/p.css">@font-face{src:url(/fonts/a.woff2)}</style></head><body><img src="/media/previews/a.webp"><img src="/x/hero/one.webp">' +
    '<img src="/media/post/still.webp">' +
    "<script>const clip = '/media/previews/'; const hero = '/x/hero/'; const film = '/media/post/';</script></body></html>");
  const cwd = process.cwd();
  process.chdir(root);
  try {
    freeze({ page: '/p/', folder: 'public/c', dist: 'dist', log: () => {} });
  } finally {
    process.chdir(cwd);
  }
  const out = fs.readFileSync(path.join(root, 'public/c/index.html'), 'utf8');
  assert.match(out, /src="\/c\/assets\/media\/previews\/a\.webp"/);
  assert.match(out, /const clip = '\/media\/previews\/'/);
  assert.match(out, /const hero = '\/c\/assets\/x\/hero\/'/);
  assert.match(out, /const film = '\/media\/post\/'/);
  assert.match(out, /src="\/c\/assets\/media\/post\/still\.webp"/);
  assert.match(out, /<style>@font-face\{src:url\(\/c\/assets\/fonts\/a\.woff2\)\}<\/style>/);
  assert.ok(!fs.existsSync(path.join(root, 'public/c/assets/media/previews/clip.mp4')));
});
