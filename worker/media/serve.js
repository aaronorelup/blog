// Every path that isn't an API: video, audio, HLS and /read/*, and any path no build file has (404, not-found.js). A
// file a build lists is answered from the Cloudflare location's own copy when it has one (edge.js). Then R2 (binding
// MEDIA, bucket aaronorelup-site-media, each object under its URL path without the leading slash), which cuts byte
// ranges and checks conditional requests itself. What isn't in R2 is a static asset: those ignore Range, so ranges
// are cut here from its length in /media-sizes.json. A recording not made yet answers 200 { ready: false }, never a 404.
import { json, status } from '../lib/http.js';
import { asksStore, fromEdge, keep, known } from './edge.js';
import { notFound } from './not-found.js';
import { withheld } from './shown.js';

// How long a browser keeps a file before it asks again. A read-aloud recording is named by the hash of its text and
// never changes. Everything else is checked every time, as pictures are (public/_headers), so a file replaced under its
// own name shows on the next look; the check is answered from the manifest, without a trip to R2.
const IMMUTABLE = 'public, max-age=31536000, immutable';
const CHECKED = 'public, max-age=0, must-revalidate';
const cacheOf = (path) => (path.startsWith('/read/') ? IMMUTABLE : CHECKED);

const MEDIA = /\.(mp4|m4v|webm|mov|mp3|m4a|aac|wav|ogg|oga|opus|flac)$/i;
const RECORDING = /^\/read\/[^/]+\/[^/]+\.json$/;
// What the bucket may hold beside MEDIA: run_worker_first's other patterns (wrangler.jsonc). Any other path only comes
// here because no build file has it, so R2 is not asked.
const STORED = /\.(?:m3u8|ts)$|^\/read\/|^\/labs\/strange-signals\/(?:media|stills|downloads)\/|^\/media\/previews\/[^/]+\.webp$|^\/media\/music\/none-of-us-heard-it\/\d\d\//i;
const isMedia = (pathname) => MEDIA.test(pathname);

// These two editions must download even if the object metadata suggests inline HTML.
const GUIDE_DOWNLOADS = new Map([
  ['labs/strange-signals/downloads/strange-signals.html', ['application/octet-stream', 'Barbapapa.html']],
  ['labs/strange-signals/downloads/strange-signals-library.zip', ['application/zip', 'Barbapapa-library.zip']],
]);

export async function serve(request, env, ctx) {
  const url = new URL(request.url);
  let path;
  try { path = decodeURIComponent(url.pathname); } catch { return status(400); } // a broken %-escape names no file
  if (request.method !== 'GET' && request.method !== 'HEAD') return env.ASSETS.fetch(request);
  if (withheld(path) || !(isMedia(path) || STORED.test(path))) return notFound(env);

  const file = await known(env, path);
  // The browser has this very version, and the build already says so: nobody else need be asked.
  if (file?.etag && request.headers.get('If-None-Match')?.trim() === file.etag && !asksStore(request)) return unchanged(path, file.etag);
  const here = file && await fromEdge(request, path, file);
  if (here) {
    dress(here.headers, path);
    return here;
  }
  const stored = file?.git ? null : await fromR2(request, env, path, (object) => {
    if (file && request.method === 'GET' && (!file.etag || file.etag === object.httpEtag)) {
      keep(request, ctx, path, { ...file, bytes: object.size }, () => wholeFromR2(env, path, object.httpEtag));
    }
  });
  if (stored) return stored;
  if (RECORDING.test(path)) return json({ ready: false });
  return fromAssets(request, env, ctx, path, file);
}

// A file still in git (public/courses/, a live notebook's folder), or a build file under /read/.
async function fromAssets(request, env, ctx, path, file) {
  const whole = () => env.ASSETS.fetch(new Request(request.url));
  if (request.method === 'HEAD' || !isMedia(path)) return found(await env.ASSETS.fetch(request), env);
  const range = (request.headers.get('Range') || '').trim();
  if (file) {
    keep(request, ctx, path, file, async () => {
      const asset = await whole();
      if (asset.status !== 200 || !asset.body) return null;
      return { body: asset.body, bytes: file.bytes, headers: { ...named(asset.headers), 'Accept-Ranges': 'bytes' } };
    });
  }
  if (!range) return acceptRanges(await found(await env.ASSETS.fetch(request), env), path);

  // The asset itself, asked for without the Range header it would ignore anyway.
  const asset = await found(await whole(), env);
  if (asset.status !== 200 || !asset.body) return asset;
  const ifRange = request.headers.get('If-Range');
  if (ifRange && ifRange !== asset.headers.get('ETag')) return acceptRanges(asset, path); // changed since: all of it

  const size = file?.bytes;
  if (!size) return acceptRanges(asset, path); // length unknown: it plays from the start, it just can't seek

  const want = parseRange(range, size);
  if (!want) return acceptRanges(asset, path); // several ranges, odd units: the whole file is a valid answer
  if (want === 'unsatisfiable') { asset.body.cancel(); return unsatisfiable(size); }
  const [start, end] = want;
  const length = end - start + 1;
  const body = start === 0 && end === size - 1 ? asset.body : cut(asset.body, start, length);
  const fixed = new FixedLengthStream(length);
  body.pipeTo(fixed.writable).catch(() => {});
  return new Response(fixed.readable, { status: 206, headers: partialHeaders(asset.headers, path, start, end, size) });
}

// The asset's answer, or the 404 page for one the build does not have (the binding answers a miss with nothing).
const found = (asset, env) => (asset.status === 404 ? notFound(env) : asset);

const unchanged = (path, etag) => new Response(null, { status: 304, headers: dress(new Headers({
  ETag: etag, 'Accept-Ranges': 'bytes', 'X-Media-Source': 'r2', 'X-Media-Edge': 'known' }), path) });

// What R2 says of an object: all a copy at the edge holds beside the bytes.
function storedHeaders(object) {
  const headers = new Headers({ ETag: object.httpEtag, 'Accept-Ranges': 'bytes', 'X-Media-Source': 'r2' });
  object.writeHttpMetadata(headers);
  return headers;
}

// What this file decides, put on every answer whether R2 or a copy gave it, so a change here is true from its deploy on.
function dress(headers, path) {
  const key = path.slice(1);
  headers.set('Cache-Control', cacheOf(path));
  // The animation lives in a sandboxed frame. Only this public texture may be sampled by its WebGL canvas.
  if (key === 'labs/strange-signals/stills/bookkeeping-5d0daf62f146b76e.webp') {
    headers.set('Access-Control-Allow-Origin', '*');
  }
  if (GUIDE_DOWNLOADS.has(key)) {
    const [type, filename] = GUIDE_DOWNLOADS.get(key);
    headers.set('Content-Type', type);
    headers.set('Content-Disposition', `attachment; filename="${filename}"`);
    headers.set('X-Content-Type-Options', 'nosniff');
  }
  return headers;
}

// The whole object, for the edge's copy, or null when it is not the version asked for any more.
async function wholeFromR2(env, path, etag) {
  const object = await env.MEDIA.get(path.slice(1));
  if (!object) return null;
  if (object.httpEtag !== etag) { object.body.cancel(); return null; }
  return { body: object.body, bytes: object.size, headers: storedHeaders(object) };
}

// The file from R2, or null when R2 doesn't have it; onFound(object) hears of an answer with a body. R2 has already
// cut a single byte range and checked If-None-Match, If-Match, If-Modified-Since and If-Unmodified-Since (no body
// means one of them failed); it ignores If-Range, so that is checked here. The response is the same for HEAD, whose
// body the runtime drops.
async function fromR2(request, env, path, onFound) {
  const key = path.slice(1);
  const range = request.headers.get('Range');
  let object;
  try {
    object = await env.MEDIA.get(key, { range: request.headers, onlyIf: request.headers });
  } catch (e) {
    if (!String(e.message).includes('(10039)')) throw e; // "The requested range is not satisfiable"
    const head = await env.MEDIA.head(key);
    return head && unsatisfiable(head.size);
  }
  if (!object) return null;

  const headers = dress(storedHeaders(object), path);
  if (!object.body) {
    const notModified = request.headers.has('If-None-Match') || request.headers.has('If-Modified-Since');
    return new Response(null, { status: notModified ? 304 : 412, headers });
  }
  onFound(object);
  let partial = range && Array.isArray(parseRange(range, object.size));
  const ifRange = request.headers.get('If-Range');
  if (partial && ifRange && ifRange !== object.httpEtag) { // changed since: all of it
    object.body.cancel();
    object = await env.MEDIA.get(key);
    partial = false;
  }
  if (!partial) {
    headers.set('Content-Length', String(object.size)); // a HEAD has no body to measure
    return new Response(object.body, { headers });
  }
  const { offset, length } = object.range;
  headers.set('Content-Range', `bytes ${offset}-${offset + length - 1}/${object.size}`);
  headers.set('Content-Length', String(length));
  return new Response(object.body, { status: 206, headers });
}

// "bytes=a-b", "bytes=a-" or "bytes=-n". Anything else gets the whole file.
function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!m || (m[1] === '' && m[2] === '')) return null;
  let start, end;
  if (m[1] === '') {
    const n = Number(m[2]);
    if (n === 0) return 'unsatisfiable';
    start = Math.max(0, size - n);
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (start >= size) return 'unsatisfiable';
  if (end < start) return null;
  return [start, end];
}

// Skip `start` bytes of a stream, then pass `length` bytes and stop reading.
function cut(stream, start, length) {
  const reader = stream.getReader();
  let skip = start;
  let left = length;
  return new ReadableStream({
    async pull(controller) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) { controller.close(); return; }
        let chunk = value;
        if (skip) {
          if (chunk.byteLength <= skip) { skip -= chunk.byteLength; continue; }
          chunk = chunk.subarray(skip);
          skip = 0;
        }
        if (chunk.byteLength >= left) {
          controller.enqueue(chunk.subarray(0, left));
          left = 0;
          controller.close();
          reader.cancel().catch(() => {});
          return;
        }
        left -= chunk.byteLength;
        controller.enqueue(chunk);
        return;
      }
    },
    cancel(reason) { return reader.cancel(reason); },
  });
}

// What a file says of itself wherever it is answered from.
const named = (assetHeaders) => Object.fromEntries(['Content-Type', 'ETag', 'Last-Modified']
  .map((n) => [n, assetHeaders.get(n)]).filter(([, v]) => v));

const partialHeaders = (assetHeaders, path, start, end, size) => ({
  ...named(assetHeaders),
  'Cache-Control': cacheOf(path),
  'Accept-Ranges': 'bytes',
  'Content-Range': `bytes ${start}-${end}/${size}`,
  'Content-Length': String(end - start + 1),
});

function unsatisfiable(size) {
  return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}`, 'Accept-Ranges': 'bytes' } });
}

// Say ranges are welcome on a whole-file answer too, so the next seek asks for one.
function acceptRanges(res, path) {
  if (res.status !== 200) return res;
  const out = new Response(res.body, res);
  out.headers.set('Accept-Ranges', 'bytes');
  out.headers.set('Cache-Control', cacheOf(path));
  return out;
}
