// The edge's own copy of a media file (worker/media/edge.js) behind media/serve.js, over a Cache API that cuts ranges
// and answers If-None-Match as Cloudflare's does: the first answer comes from the file's store and leaves a whole
// copy; the next, ranges too, come from the copy without asking the store; a replaced file is a new entry; a browser
// that has the version the build lists is told so with nobody asked; If-Match, which media:verify sends, is answered by
// the file's store alone and leaves no copy; and a miss is the 404 page, kept by nobody.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const manifest = JSON.parse(fs.readFileSync(new URL('../../src/data/media-manifest.json', import.meta.url)));
const VIDEO = '/media/previews/clawd-growth-montage.mp4';
const LESSON = '/courses/x/lesson.mp4';                     // still in git
const PLAYLIST = Object.keys(manifest).find((p) => p.endsWith('.m3u8'));
const FILE = new Uint8Array(1000).map((_, i) => i % 251);
const CHECKED = 'public, max-age=0, must-revalidate';

globalThis.FixedLengthStream = class extends TransformStream { constructor() { super(); } };
const store = new Map();   // key -> { bytes, headers }
globalThis.caches = { default: {
  async match(request) {
    const kept = store.get(request.url);
    if (!kept) return undefined;
    const headers = new Headers({ ...kept.headers, age: '50000' });
    if (request.headers.get('If-None-Match') === headers.get('ETag')) return new Response(null, { status: 304, headers });
    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') ?? '');
    if (!range) return new Response(kept.bytes, { headers });
    const start = range[1] === '' ? kept.bytes.length - Number(range[2]) : Number(range[1]);
    const end = range[1] === '' || range[2] === '' ? kept.bytes.length - 1 : Math.min(Number(range[2]), kept.bytes.length - 1);
    if (start > end) return new Response(null, { status: 416 });
    headers.set('Content-Range', `bytes ${start}-${end}/${kept.bytes.length}`);
    return new Response(kept.bytes.slice(start, end + 1), { status: 206, headers });
  },
  async put(request, response) {
    store.set(String(request.url ?? request), { bytes: new Uint8Array(await response.arrayBuffer()), headers: Object.fromEntries(response.headers) });
  },
} };
const { serve } = await import('../../worker/media/serve.js');

// R2 with one version of every file, its etag the manifest's unless told; what it was asked for is in `asked`.
function world({ etag, gone } = {}) {
  const sizes = { [LESSON]: [1000, 'md5-of-it'] };
  const asked = [];
  const object = (key, range) => ({ size: FILE.length, httpEtag: `"${etag ?? manifest[`/${key}`]?.etag ?? 'none'}"`, range,
    body: new Response(range ? FILE.slice(range.offset, range.offset + range.length) : FILE).body,
    writeHttpMetadata: (h) => h.set('Content-Type', 'video/mp4') });
  const waiting = [];
  const env = {
    MEDIA: { head: async () => null, get: async (key, options) => {
      const range = /^bytes=(\d+)-(\d+)$/.exec(options?.range?.get('Range') ?? '');
      asked.push(`${key}${range ? ` ${range[0]}` : ''}`);
      return gone?.() || key.startsWith('courses/') || key.includes('nope') ? null : object(key, range && { offset: Number(range[1]), length: range[2] - range[1] + 1 });
    } },
    ASSETS: { fetch: async (request) => {
      const { pathname } = new URL(request.url);
      if (pathname === '/media-sizes.json') return Response.json(sizes);
      asked.push(`asset ${pathname}`);
      if (pathname === '/404') return new Response('the 404 page');
      if (sizes[pathname]) return new Response(FILE, { headers: { ETag: '"asset-1"', 'Content-Type': 'video/mp4', 'Cache-Control': CHECKED } });
      return new Response(null, { status: 404 });
    } },
  };
  const get = async (path, headers = {}, method = 'GET') => {
    const res = await serve(new Request(`https://aaronorelup.com${path}`, { headers, method }), env, { waitUntil: (p) => waiting.push(p) });
    const bytes = new Uint8Array(await res.arrayBuffer());
    await Promise.all(waiting);
    return { status: res.status, headers: res.headers, bytes };
  };
  return { get, asked };
}
const key = (path) => `https://media.internal${path}?s=1&v=${manifest[path].etag}`;

test('the first range comes from R2 and leaves a whole copy; the next comes from the copy alone', async () => {
  store.clear();
  const { get, asked } = world();
  const first = await get(VIDEO, { Range: 'bytes=10-19' });
  assert.equal(first.status, 206);
  assert.equal(first.headers.get('X-Media-Edge'), null);
  assert.deepEqual(first.bytes, FILE.slice(10, 20));
  assert.deepEqual(asked, [`${VIDEO.slice(1)} bytes=10-19`, VIDEO.slice(1)]);
  assert.deepEqual(store.get(key(VIDEO)).bytes, FILE);

  for (const [range, from, to] of [['bytes=500-599', 500, 599], ['bytes=0-', 0, 999], ['bytes=-100', 900, 999]]) {
    const next = await get(VIDEO, { Range: range });
    assert.equal(next.status, 206, range);
    assert.equal(next.headers.get('Content-Range'), `bytes ${from}-${to}/1000`);
    assert.deepEqual(next.bytes, FILE.slice(from, to + 1));
    assert.equal(next.headers.get('ETag'), `"${manifest[VIDEO].etag}"`);
    assert.equal(next.headers.get('Accept-Ranges'), 'bytes');
    assert.equal(next.headers.get('X-Media-Source'), 'r2');
    assert.equal(next.headers.get('X-Media-Edge'), 'hit');
    assert.equal(next.headers.get('Cache-Control'), CHECKED, 'the browser hears its own rule, not the copy\'s');
    assert.equal(next.headers.get('Age'), null, 'the copy\'s age is not the visitor\'s');
  }
  assert.equal((await get(VIDEO)).status, 200);
  assert.equal(asked.length, 2, 'R2 was not asked again');
});

test('a browser that has the version the build lists gets a 304 with nobody asked', async () => {
  store.clear();
  const { get, asked } = world();
  const same = await get(VIDEO, { 'If-None-Match': `"${manifest[VIDEO].etag}"` });
  assert.equal(same.status, 304);
  assert.equal(same.headers.get('Cache-Control'), CHECKED);
  assert.equal(same.headers.get('ETag'), `"${manifest[VIDEO].etag}"`);
  assert.deepEqual(asked, []);
});

test('questions the copy cannot settle go to R2: an If-Range of another version, If-Match, several ranges, a range past the end', async () => {
  store.clear();
  const { get, asked } = world();
  await get(VIDEO);
  assert.equal(store.size, 1);
  for (const headers of [{ Range: 'bytes=0-9', 'If-Range': '"older"' }, { 'If-Match': '"older"' }, { Range: 'bytes=0-1,5-6' }, { Range: 'bytes=5000-' }]) {
    const before = asked.length;
    const res = await get(VIDEO, headers);
    assert.ok(asked.length > before, JSON.stringify(headers));
    assert.equal(res.headers.get('X-Media-Edge'), null);
  }
  const kept = await get(VIDEO, { Range: 'bytes=0-9', 'If-Range': `"${manifest[VIDEO].etag}"` });
  assert.equal(kept.headers.get('X-Media-Edge'), 'hit');
});

test('If-Match asks the store: it leaves no copy, and a file gone from R2 is a 404 whatever copy is left', async () => {
  store.clear();
  let gone = false;
  const { get, asked } = world({ gone: () => gone });
  const same = { 'If-Match': `"${manifest[VIDEO].etag}"` };
  assert.equal((await get(VIDEO, { Range: 'bytes=0-0', ...same })).status, 206);
  assert.equal((await get(LESSON, { Range: 'bytes=0-0', 'If-Match': '"asset-1"' })).status, 206);
  assert.equal(store.size, 0);
  await get(VIDEO);
  assert.equal(store.size, 1);
  gone = true;
  assert.equal((await get(VIDEO, { Range: 'bytes=0-0' })).headers.get('X-Media-Edge'), 'hit');
  const before = asked.length;
  const answer = await get(VIDEO, { Range: 'bytes=0-0', ...same });
  assert.equal(answer.status, 404);
  assert.equal(answer.headers.get('X-Media-Edge'), null);
  assert.equal((await get(VIDEO, { 'If-None-Match': same['If-Match'], ...same })).status, 404, 'not a 304 from the manifest');
  assert.ok(asked.length >= before + 2);
});

test('a copy holds only what R2 says of the file; what the Worker decides is put on each answer', async () => {
  store.clear();
  const { get } = world();
  const TEXTURE = '/labs/strange-signals/stills/bookkeeping-5d0daf62f146b76e.webp', DOWNLOAD = '/labs/strange-signals/downloads/strange-signals.html';
  for (const [path, name, want] of [[TEXTURE, 'Access-Control-Allow-Origin', '*'], [DOWNLOAD, 'Content-Disposition', 'attachment; filename="Barbapapa.html"']]) {
    const first = await get(path);
    assert.equal(store.get(key(path)).headers[name.toLowerCase()], undefined, `${name} is not in the copy`);
    const next = await get(path);
    assert.equal(next.headers.get('X-Media-Edge'), 'hit');
    for (const n of [name, 'Content-Type', 'Cache-Control', 'ETag']) assert.equal(next.headers.get(n), first.headers.get(n), `${path} ${n}`);
    assert.equal(next.headers.get(name), want);
  }
});

test('a file R2 holds in another version than the build lists is served, and not kept', async () => {
  store.clear();
  const { get } = world({ etag: 'pushed-before-its-deploy' });
  const res = await get(VIDEO);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('ETag'), '"pushed-before-its-deploy"');
  assert.equal(store.size, 0);
});

test('a HEAD keeps nothing, and a file no build lists is never kept', async () => {
  store.clear();
  const { get } = world();
  assert.equal((await get(VIDEO, {}, 'HEAD')).status, 200);
  assert.equal((await get('/media/not/in-the-manifest.mp4')).status, 200);
  assert.equal(store.size, 0);
});

test('a video, a playlist and a download are checked by the browser every time, a recording never', async () => {
  const { get } = world();
  for (const path of [VIDEO, PLAYLIST, '/labs/strange-signals/downloads/strange-signals-library.zip', '/media/teardown-lab/clip.mp4']) {
    assert.equal((await get(path)).headers.get('Cache-Control'), CHECKED, path);
  }
  assert.match((await get('/read/a-post/0123456789ab.mp3')).headers.get('Cache-Control'), /immutable/);
});

test('media in git is cut from the asset once, then from the copy, and R2 is never asked for it', async () => {
  store.clear();
  const path = LESSON;
  const { get, asked } = world();
  const first = await get(path, { Range: 'bytes=900-' });
  assert.equal(first.status, 206);
  assert.equal(first.headers.get('Content-Range'), 'bytes 900-999/1000');
  assert.equal(first.headers.get('Cache-Control'), CHECKED);
  assert.deepEqual(first.bytes, FILE.slice(900));
  assert.deepEqual(asked, [`asset ${path}`, `asset ${path}`]);
  const next = await get(path, { Range: 'bytes=900-999' });
  assert.equal(next.headers.get('X-Media-Edge'), 'hit');
  assert.equal(next.headers.get('ETag'), '"asset-1"');
  assert.deepEqual(next.bytes, FILE.slice(900));
  assert.equal(asked.length, 2);
});

test('a miss is the 404 page and nobody keeps it; R2 is asked only for a path it could hold', async () => {
  const { get, asked } = world();
  for (const path of ['/_astro/gone.0a1b2c3d.css', '/fonts/gone.woff2', '/ledger/gone.md', '/ledger/gone/', '/media/gone.webp', '/media/nope.mp4']) {
    const res = await get(path);
    assert.equal(res.status, 404, path);
    assert.equal(res.headers.get('Cache-Control'), CHECKED, path);
    assert.equal(res.headers.get('Content-Type'), 'text/html; charset=utf-8', path);
    assert.equal(new TextDecoder().decode(res.bytes), 'the 404 page', path);
  }
  assert.deepEqual(asked.filter((a) => !a.startsWith('asset ')), ['media/nope.mp4']);
});
