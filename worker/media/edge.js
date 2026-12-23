// The edge cache in front of R2 and of the media still in git: a file is kept whole in the Cloudflare location that
// served it, under its path and its version, and the Cache API cuts ranges and checks If-None-Match itself. The
// version is the MD5 the build knows (src/data/media-manifest.json for R2, /media-sizes.json for git), so a replaced
// file is a new entry, and a file no build lists, or one deleted from the manifest, is never answered from here. A
// read-aloud recording's name is a hash of its text: the name is the version. Beside the bytes a copy holds only what
// the store says of them; what serve.js decides (how long, CORS, a download's name) it puts on each answer itself.
import { buildJson } from '../lib/build-files.js';

const KEEP_FOR = 7 * 86400;      // seconds an entry may stay at a location
const MAX_BYTES = 32 << 20;      // bigger films (19 of 2,300 files) stay R2's: a copy would outlast the visit
// In the key, so raising it drops every copy at once. Raise it when the store's headers were wrong and were put right
// for the same bytes (a file pushed again with another Content-Type): its MD5 has not changed, so nothing else would.
const SCHEMA = 1;
const RECORDING = /^\/read\/[^/]+\/[0-9a-f]+\.(?:json|mp3)$/;
const RANGE = /^bytes=(?:\d+-\d*|-\d+)$/;

// Parsed on the first media request of an isolate, not at its start.
let listed = null;
const manifest = () => (listed ??= import('../../src/data/media-manifest.json', { with: { type: 'json' } }).then((m) => m.default));

// What the build knows of a file: { version, bytes, etag, git }, or null. etag is R2's; git: the file is an asset.
export async function known(env, path) {
  const r2 = (await manifest())[path];
  if (r2) return { version: r2.etag, bytes: r2.bytes, etag: `"${r2.etag}"` };
  if (RECORDING.test(path)) return { version: 'named' };
  const [bytes, md5] = (await buildJson(env, '/media-sizes.json').catch(() => ({})))[path] ?? [];
  return bytes ? { version: md5, bytes, git: true } : null;
}

const keyOf = (path, { version }) =>
  `https://media.internal${path.split('/').map(encodeURIComponent).join('/')}?s=${SCHEMA}&v=${version}`;

// A question about the stored file itself: no copy answers it and it leaves none, so an answer proves the file is there
// (scripts/media/verify.mjs asks for every file this way). No browser sends these for a video.
export const asksStore = (request) => request.headers.has('If-Match') || request.headers.has('If-Unmodified-Since');

// The whole answer from this location's copy (200, 206 or 304), or null: not here, or a question for the file's own
// store (asksStore, several ranges, a range nobody can satisfy, an If-Range of another version).
export async function fromEdge(request, path, file) {
  const ask = new Headers();
  const [range, none, ifRange] = ['Range', 'If-None-Match', 'If-Range'].map((n) => (request.headers.get(n) ?? '').trim());
  if (asksStore(request) || (range && !RANGE.test(range))) return null;
  if (range) ask.set('Range', range);
  if (none) ask.set('If-None-Match', none);
  const hit = await caches.default.match(new Request(keyOf(path, file), { headers: ask }));
  if (!hit) return null;
  const right = hit.status === 304 ? none
    : range ? hit.status === 206 && hit.headers.has('Content-Range') && (!ifRange || ifRange === hit.headers.get('ETag'))
      : hit.status === 200;
  if (!right) { hit.body?.cancel(); return null; }
  const headers = new Headers(hit.headers);
  headers.delete('Age');   // how long the copy sat here is not how old the visitor's is
  headers.set('X-Media-Edge', 'hit');
  return new Response(hit.body, { status: hit.status, headers });
}

// Keeps the file here after the answer has gone: read() is a fresh, whole { body, headers } of this version, or
// null. One copy at a time per isolate, however many ranges a player asks for at once.
const filling = new Set();
export function keep(request, ctx, path, file, read) {
  const key = keyOf(path, file);
  if (asksStore(request) || filling.has(key) || file.bytes > MAX_BYTES) return;
  filling.add(key);
  ctx.waitUntil((async () => {
    const whole = await read();
    if (!whole) return;
    const headers = new Headers(whole.headers);
    headers.set('Cache-Control', `public, max-age=${KEEP_FOR}`);
    // A body of a stated length, which is what lets the cache cut ranges of it.
    const fixed = new FixedLengthStream(whole.bytes);
    await Promise.all([whole.body.pipeTo(fixed.writable), caches.default.put(key, new Response(fixed.readable, { headers }))]);
  })().catch((e) => console.error('media edge', path, e.message)).finally(() => filling.delete(key)));
}
