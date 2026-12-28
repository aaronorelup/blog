// media/serve.js without R2's copy: when the build's list of sizes can't be read, a range request still plays
// (the whole file, 200, Accept-Ranges), never a 416; a read-aloud post file not recorded yet is 200 { ready: false }.
// The edge's copy (media-edge.test.mjs) is empty here, and a miss is the site's 404 page, never kept by a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { serve as handle } from '../../worker/media/serve.js';
import { belongsInR2, typeOf } from '../../scripts/media/files.mjs';

globalThis.caches = { default: { match: async () => undefined, put: async () => {} } };
const serve = (request, env) => handle(request, env, { waitUntil() {} });

const FILE = new Uint8Array(1000).map((_, i) => i % 251);
const MEDIA = { get: async () => null, head: async () => null };
const assets = (sizes) => ({
  fetch: async (request) => {
    const { pathname } = new URL(request.url);
    if (pathname === '/media-sizes.json') return sizes();
    if (pathname === '/404') return new Response('the 404 page');
    if (pathname === '/courses/x/lesson.mp4') return new Response(FILE, { headers: { ETag: '"v1"', 'Content-Type': 'video/mp4' } });
    return new Response('not found', { status: 404 });
  },
});
const down = assets(() => new Response('', { status: 500 }));   // the list of sizes can't be read
const get = (path, headers = {}) => new Request(`https://aaronorelup.com${path}`, { headers });

test('only the bookkeeping WebGL scene texture permits anonymous cross-origin reads', async () => {
  const storage = { async get() {
    return { body: new Response(FILE).body, size: FILE.length, httpEtag: '"v1"', writeHttpMetadata() {} };
  } };
  const base = '/labs/strange-signals/stills/';
  const texture = 'bookkeeping-5d0daf62f146b76e.webp';
  for (const path of [base + texture, base + 'trial-a.webp', '/labs/strange-signals/media/' + texture]) {
    const response = await serve(get(path, { Origin: 'null' }), { MEDIA: storage, ASSETS: down });
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), path === base + texture ? '*' : null);
    assert.equal(response.headers.get('Access-Control-Allow-Credentials'), null);
  }
});

test('legacy Barbapapa URLs download current filenames even on partial responses', async () => {
  const storage = {
    async get(_key, options) {
      const slice = options?.range?.get('Range') === 'bytes=0-0';
      return {
        body: new Response(slice ? 'a' : 'abcd').body, size: 4, httpEtag: '"v1"',
        range: slice ? { offset: 0, length: 1 } : undefined,
        writeHttpMetadata(headers) {
          headers.set('Content-Type', 'text/html');
          headers.set('Content-Disposition', 'inline');
        },
      };
    },
  };
  const prefix = '/labs/strange-signals/downloads/';
  for (const [file, type, name] of [
    ['strange-signals.html', 'application/octet-stream', 'Barbapapa.html'],
    ['strange-signals-library.zip', 'application/zip', 'Barbapapa-library.zip'],
  ]) {
    for (const small of [false, true]) {
      const result = await serve(get(prefix + file, small ? { Range: 'bytes=0-0' } : {}), { MEDIA: storage, ASSETS: down });
      assert.equal(result.status, small ? 206 : 200);
      assert.equal(result.headers.get('Content-Type'), type);
      assert.equal(result.headers.get('Content-Disposition'), `attachment; filename="${name}"`);
      assert.equal(result.headers.get('X-Content-Type-Options'), 'nosniff');
      assert.equal(result.headers.get('Content-Range'), small ? 'bytes 0-0/4' : null);
      assert.equal(await result.text(), small ? 'a' : 'abcd');
    }
  }
  const other = await serve(get('/labs/strange-signals/media/strange-signals.html'), { MEDIA: storage, ASSETS: down });
  assert.equal(other.headers.get('Content-Disposition'), 'inline');
  assert.equal(other.headers.get('Content-Type'), 'text/html');
});

test('a range request gets the whole file when the sizes fetch fails', async () => {
  let asked = 0;
  const env = { MEDIA, ASSETS: assets(() => { asked++; return new Response('', { status: 500 }); }) };
  for (const range of ['bytes=0-', 'bytes=500-599']) {
    const res = await serve(get('/courses/x/lesson.mp4', { Range: range }), env);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('Accept-Ranges'), 'bytes');
    assert.deepEqual(new Uint8Array(await res.arrayBuffer()), FILE);
  }
  assert.equal(asked, 2, 'a failed read of the sizes is tried again, not remembered');
});

test('a recording that is not in R2 yet answers 200 { ready: false }, uncached', async () => {
  const env = { MEDIA, ASSETS: assets(() => Response.json({})) };
  const res = await serve(get('/read/some-post/0123456789ab.json'), env);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('Cache-Control'), 'no-store');
  assert.deepEqual(await res.json(), { ready: false });
});

test('a path with a broken %-escape answers 400 before R2 or the assets are asked', async () => {
  let asked = 0;
  const env = {
    MEDIA: { get: async () => { asked++; return null; }, head: async () => { asked++; return null; } },
    ASSETS: { fetch: async () => { asked++; return new Response('not found', { status: 404 }); } },
  };
  for (const path of ['/media/%E0%A4%A.mp4', '/read/%zz/0123456789ab.json', '/media/100%.mp3']) {
    for (const method of ['GET', 'HEAD', 'POST']) {
      const res = await serve(new Request(`https://aaronorelup.com${path}`, { method }), env);
      assert.equal(res.status, 400, `${method} ${path}`);
      assert.equal(res.headers.get('Cache-Control'), 'no-store');
    }
  }
  assert.equal(asked, 0);
  assert.equal((await serve(get('/media/caf%C3%A9.mp4'), env)).status, 404, 'a well-formed escape still reaches the asset');
});

test('what the scenes of None of Us Heard It load comes from R2, pictures and models too, and the page itself does not', async () => {
  const asked = [], home = '/media/music/none-of-us-heard-it/07/', types = { 'still.webp': 'image/webp', 'media/room.webp': 'image/webp', 'media/things.json': 'application/json', 'media/hand.glb': 'model/gltf-binary', 'media/night.mp4': 'video/mp4', 'media/hand.woff2': 'font/woff2' };
  const env = { MEDIA: { get: async (key) => { asked.push(key); return { httpEtag: '"e"', size: 4, body: new Response('data').body, writeHttpMetadata() {} }; }, head: async () => null }, ASSETS: assets(() => Response.json({})) };
  for (const [name, type] of Object.entries(types)) {
    assert.ok(belongsInR2(home + name), `${name} is pushed to R2`);
    assert.equal(typeOf(home + name), type);
    assert.equal((await serve(get(home + name), env)).headers.get('X-Media-Source'), 'r2', name);
  }
  assert.deepEqual(asked, Object.keys(types).map((name) => (home + name).slice(1)));
  for (const file of ['/labs/none-of-us-heard-it/cover.webp', '/labs/none-of-us-heard-it/scenes/07/notes.json', '/music/rooms/gallery.webp']) assert.ok(!belongsInR2(file), `${file} stays in git`);
});

test('a folder that shows only some of its files answers the rest as not there, without asking R2', async () => {
  const asked = [];
  const object = () => ({ httpEtag: '"e"', size: 4, body: new Response('data').body, writeHttpMetadata: (h) => h.set('Content-Type', 'video/mp4') });
  const env = { MEDIA: { get: async (key) => { asked.push(key); return object(); }, head: async () => null }, ASSETS: assets(() => Response.json({})) };
  const shown = await serve(get('/media/guitar-tabs-from-video/song-003.mp4'), env);
  assert.equal(shown.status, 200);
  assert.equal(shown.headers.get('X-Media-Source'), 'r2');
  for (const path of [
    '/media/guitar-tabs-from-video/song-000.mp4', '/media/guitar-tabs-from-video%2Fsong-000.mp4',
    '/media/guitar-tabs-from-video/opus-blind-000.mp3', '/media/guitar-tabs-from-video/song-003.mp4.bak.mp4',
    '/labs/strange-signals/media/backwards/backwards-840d73b433.mp3',
    '/labs/strange-signals/media/backwards%2Fbackwards-d6d5c746e2.flac',
  ]) {
    for (const method of ['GET', 'HEAD']) {
      const res = await serve(new Request(`https://aaronorelup.com${path}`, { method }), env);
      assert.equal(res.status, 404, `${method} ${path}`);
      assert.equal(res.headers.get('X-Media-Source'), null);
    }
    assert.equal((await serve(get(path, { Range: 'bytes=0-' }), env)).status, 404, `a range of ${path}`);
  }
  assert.deepEqual(asked, ['media/guitar-tabs-from-video/song-003.mp4'], 'R2 is asked for the shown file only');
  assert.equal((await serve(get('/media/another-post/song-000.mp4'), env)).status, 200, 'other folders are untouched');
});

