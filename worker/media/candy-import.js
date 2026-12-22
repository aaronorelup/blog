// One-time transfer for the six approved Candy media assets. Removed by
// the gallery commit. Never replace an object or accept other content.
import { status, readBytes } from '../lib/http.js';

const files = new Map([
  ['/media/tea/candy/land-speed-record.mp4', [4555398, "fa1e8c3187a2cec10bf0206f87b6b90707cfe3f591500b79d96e74c5c05da8c8", "video/mp4"]],
  ['/media/tea/candy/river/chimes.mp3', [88748, "062aca52821cd6e736d17d064eb4dbe5a68d0e0eefd0df30871eb6cf6eecc81b", "audio/mpeg"]],
  ['/media/tea/candy/river/engine.mp3', [52460, "ebeb79c7b4672f7229a4743b593d7626f0aebc8ded5d402a53dd063e0f39eeb1", "audio/mpeg"]],
  ['/media/tea/candy/river/grill.mp3', [43724, "7c39df1269bd5d9cd994f129d0f4bdfb8e903ee6a6d927c0f6e5b0dc9446fa02", "audio/mpeg"]],
  ['/media/tea/candy/river/handbell.mp3', [62540, "e5ef34dc2dbce686ad92062bf2940f32a6d3d6c9137108043fda1498d87fb369", "audio/mpeg"]],
  ['/media/tea/candy/story-time.mp4', [13036009, "c0cf0e0039e135da9e25c690f8abaa72d9a07cc618b8dec8888764598634068b", "video/mp4"]],
]);
const until = 1797965892000;
async function digest(bytes) {
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))]
    .map(v => v.toString(16).padStart(2, '0')).join('');
}

export async function importCandy(request, env) {
  const { pathname, origin } = new URL(request.url);
  const target = files.get(pathname);
  if (request.method !== 'PUT' || !target || Date.now() >= until || origin !== 'https://aaronorelup.com') return status(404);
  const header = request.headers.get('Authorization') || '';
  if (!header.startsWith('Bearer ') || header.length !== 71 ||
      await digest(new TextEncoder().encode(header.slice(7))) !== '4abf5657dfb014596b16b00d1ccfe38bbaa63dbd7f9ce5d4168e2aff336353d2') return status(404);
  const [size, sha256, contentType] = target;
  if (request.headers.get('Content-Length') !== String(size) || request.headers.get('Content-Type') !== contentType) return status(400);
  const data = await readBytes(request, size);
  if (data?.byteLength !== size || await digest(data) !== sha256) return status(400);
  const stored = await env.MEDIA.put(pathname.slice(1), data, {
    httpMetadata: { contentType }, onlyIf: new Headers({ 'If-None-Match': '*' }), sha256
  });
  return status(stored ? 201 : 412);
}
