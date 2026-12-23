#!/usr/bin/env node
// npm run media:verify: asks the live site for every file in src/data/media-manifest.json and
// checks that it comes from R2 with the right length, type and ETag (a one-byte range each, so
// the whole run moves a few kilobytes). If-Match sends the question past the copies Cloudflare's
// locations keep (worker/media/edge.js), and leaves none behind: a file gone from the bucket fails
// here however many copies of it are left. Then a mid-file range, the first two bytes and a 304 on
// one video, and one file from this location's copy, byte for byte. Exits 1 if anything is wrong.
// --site <origin> checks another deployment.
import { readManifest, SITE, typeOf } from './files.mjs';

const at = process.argv.indexOf('--site');
const site = at > 0 ? process.argv[at + 1].replace(/\/+$/, '') : SITE;
const manifest = readManifest();
const paths = Object.keys(manifest);
const failures = [];
const guideDownloads = new Map([
  ['/labs/strange-signals/downloads/strange-signals.html', ['application/octet-stream', 'Barbapapa.html']],
  ['/labs/strange-signals/downloads/strange-signals-library.zip', ['application/zip', 'Barbapapa-library.zip']],
]);
for (const path of guideDownloads.keys()) {
  if (!manifest[path]) failures.push(`${path}: missing from the media manifest`);
}

const check = async (url) => {
  const { bytes, etag } = manifest[url];
  const res = await fetch(site + url, { headers: { Range: 'bytes=0-0', 'If-Match': `"${etag}"` } });
  await res.arrayBuffer();
  const got = {
    status: res.status,
    range: res.headers.get('content-range'),
    type: res.headers.get('content-type'),
    etag: res.headers.get('etag'),
    source: res.headers.get('x-media-source'),
    edge: res.headers.get('x-media-edge'),   // on an answer a copy or the manifest gave: it would prove nothing
  };
  const want = { status: 206, range: `bytes 0-0/${bytes}`, type: url.endsWith('.webp') ? 'image/webp' : typeOf(url), etag: `"${etag}"`, source: 'r2', edge: null };
  if (/^\/labs\/strange-signals\/stills\/case-media-[0-9a-f]{16}\.json$/.test(url)) want.type = 'application/json';
  if (/^\/labs\/strange-signals\/media\/works\/(?:11|14)-[0-9a-f]{16}\.json$/.test(url)) want.type = 'application/json';
  if (url === '/labs/strange-signals/stills/slipper-kuki-388ce5e43da0.otf') want.type = 'font/otf';
  if (url === '/labs/strange-signals/stills/bookkeeping-5d0daf62f146b76e.webp') {
    want.cors = '*';
    got.cors = res.headers.get('access-control-allow-origin');
  }
  if (guideDownloads.has(url)) {
    const [type, filename] = guideDownloads.get(url);
    want.type = type;
    want.disposition = `attachment; filename="${filename}"`;
    want.sniff = 'nosniff';
    got.disposition = res.headers.get('content-disposition');
    got.sniff = res.headers.get('x-content-type-options');
  }
  const wrong = Object.keys(want).filter((k) => got[k] !== want[k]);
  if (wrong.length) failures.push(`${url}: ${wrong.map((k) => `${k} ${got[k]} (want ${want[k]})`).join(', ')}`);
};

const queue = [...paths];
await Promise.all(Array.from({ length: 16 }, async () => {
  for (let url = queue.shift(); url; url = queue.shift()) await check(url).catch((e) => failures.push(`${url}: ${e.message}`));
}));
console.log(`${paths.length - failures.length} of ${paths.length} files answer from R2 with the right length, type and ETag.`);

// The answers a video player depends on, on the largest MP4.
const [video] = paths.filter((p) => p.endsWith('.mp4')).sort((a, b) => manifest[b].bytes - manifest[a].bytes);
const { bytes, etag } = manifest[video];
const mid = Math.floor(bytes / 2);
const probes = [
  ['a mid-file range', { Range: `bytes=${mid}-${mid + 999}` }, 206, `bytes ${mid}-${mid + 999}/${bytes}`, 1000],
  ['the first two bytes', { Range: 'bytes=0-1' }, 206, `bytes 0-1/${bytes}`, 2],
  ['If-None-Match', { 'If-None-Match': `"${etag}"` }, 304, null, 0],
  ['If-None-Match, asked of R2', { 'If-None-Match': `"${etag}"`, 'If-Match': `"${etag}"` }, 304, null, 0],
];
for (const [what, headers, status, range, length] of probes) {
  const res = await fetch(site + video, { headers });
  const body = (await res.arrayBuffer()).byteLength;
  const ok = res.status === status && res.headers.get('content-range') === range && body === length;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}: ${res.status}, ${res.headers.get('content-range') || 'no Content-Range'}, ${body} bytes (${video})`);
  if (!ok) failures.push(`${video}: ${what} answered ${res.status} ${res.headers.get('content-range')} with ${body} bytes`);
}

// The copy of the smallest MP4: the first plain request leaves one, a later one is answered from it.
const small = paths.filter((p) => p.endsWith('.mp4')).sort((a, b) => manifest[a].bytes - manifest[b].bytes)[0];
const ask = async (headers) => {
  const res = await fetch(site + small, { headers: { Range: 'bytes=100-1099', ...headers } });
  return { edge: res.headers.get('x-media-edge'), says: ['content-type', 'content-range', 'etag', 'cache-control'].map((n) => res.headers.get(n)).join(' | '),
    bytes: Buffer.from(await res.arrayBuffer()) };
};
const r2 = await ask({ 'If-Match': `"${manifest[small].etag}"` });
let copy = await ask();
for (let i = 0; i < 5 && copy.edge !== 'hit'; i++) { await new Promise((r) => setTimeout(r, 1000)); copy = await ask(); }
const same = r2.edge === null && copy.says === r2.says && copy.bytes.equals(r2.bytes);
console.log(`${same ? 'ok  ' : 'FAIL'} ${copy.edge === 'hit' ? "this location's copy" : 'no copy here yet, R2 again'}: ${copy.says}, ${copy.bytes.length} bytes (${small})`);
if (!same) failures.push(`${small}: the copy says ${copy.says} (${copy.bytes.length} bytes), R2 says ${r2.says} (${r2.bytes.length} bytes)`);

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
