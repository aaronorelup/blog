// Smaller copies of the site's own pictures, so a phone or a small card never downloads the full-size file.
//
// smaller(publicDir, src) → { width, height, srcset } for a picture in public/: WebP copies at WIDTHS, then the file
// itself, so srcset's largest entry is always the original (the image viewer opens it). Null: nothing to gain (an SVG,
// an animation, a picture already small, one sharp can't read), and the tag keeps its plain src.
// A copy's address is /_astro/pic/<width>-<h8>/<path of the original>, h8 the hash of the file's bytes and of V: it
// never changes under its name, so _headers' rule for /_astro/ lets a browser keep it for a year. The files are written
// by scripts/build/pictures.mjs, which reads the addresses out of the built pages; make() keeps each in
// node_modules/.astro/pic/ beside the share cards (Workers Builds restores that folder when its build cache is on).
// Used by scripts/build/rehype-post-images.mjs (posts) and, through picture(), by .astro components.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const V = 1;                                   // the encoder's settings below: bump it to make every copy again
export const WIDTHS = [480, 800, 1120];        // a card, a post's column (720), and that column on a phone (3x)
// No screen fills a whole column from 480 px, so a slot that wide isn't offered it (and the build is spared making it).
export const widthsFor = (slot) => (slot < 500 ? WIDTHS : WIDTHS.slice(1));
const WORTH = 0.8;                             // a copy is made only below this share of the original's width
export const PREFIX = '/_astro/pic/';
const COPY = /\/_astro\/pic\/(\d+)-([0-9a-f]{8})\/([^\s"<>,\\]+)/g;

const infos = new Map();
// → { width, height, h8, still } of a file, or null when it is missing or not a picture sharp reads.
export function info(file) {
  if (!infos.has(file)) {
    infos.set(file, (async () => {
      const bytes = await fs.promises.readFile(file);
      const m = await sharp(bytes).metadata();
      if (!m.width || !m.height) return null;
      const h8 = createHash('sha256').update(`pic${V}\0`).update(bytes).digest('hex').slice(0, 8);
      return { width: m.width, height: m.height, h8, still: !(m.pages > 1) && ['webp', 'png', 'jpeg'].includes(m.format) };
    })().catch(() => null));
  }
  return infos.get(file);
}

const isWebp = (p) => /\.webp$/i.test(p);
// Throws on a malformed address ("/x/50%.webp"), so a post that has one fails the build.
export const fileOf = (publicDir, src) => {
  if (typeof src !== 'string' || !src.startsWith('/') || src.startsWith('//')) return null;
  const rel = decodeURIComponent(src.split(/[?#]/)[0]);
  const file = path.join(publicDir, rel);
  return file.startsWith(publicDir) ? { file, rel: rel.slice(1) } : null;
};

// original: false leaves the file itself out of the set, for a slot no screen fills with it. asWebp: a PNG or a JPEG is
// also copied at its full size, and that copy takes the file's place in the set (the tag's src still names the file).
export async function smaller(publicDir, src, { widths = WIDTHS, original = true, asWebp = false } = {}) {
  const at = fileOf(publicDir, src);
  const pic = at && await info(at.file);
  if (!pic?.still || /[\s,]/.test(src)) return null;
  const name = at.rel.split('/').map(encodeURIComponent).join('/') + (isWebp(at.rel) ? '' : '.webp');
  const use = widths.filter((w) => w <= pic.width * WORTH);
  if (asWebp && !isWebp(at.rel)) { use.push(pic.width); original = false; }
  if (!use.length) return null;
  const set = use.map((w) => `${PREFIX}${w}-${pic.h8}/${name} ${w}w`);
  if (original) set.push(`${src} ${pic.width}w`);
  return { width: pic.width, height: pic.height, srcset: set.join(', '), widths: use, file: at.file };
}

// The copies a page names: [{ url, width, h8, name }], name the original's path as smaller() encoded it. An address keeps
// ' ( and ) bare, as Cloudflare spells it (%28 is answered with a redirect); HTML may write the ' as &#39;.
export const copiesIn = (html) => [...html.matchAll(COPY)].map(([url, width, h8, name]) =>
  ({ url, width: +width, h8, name: name.replace(/&#(?:39|x27);/gi, "'") }));
export function sourceOf(publicDir, name) {
  const rel = decodeURIComponent(name);
  const file = path.join(publicDir, rel);
  if (!file.startsWith(publicDir)) return null;
  if (fs.existsSync(file)) return file;                   // a WebP keeps its own name
  return isWebp(file) && fs.existsSync(file.slice(0, -5)) ? file.slice(0, -5) : null;   // photo.jpg.webp
}

// One copy, from the cache or made into it → the cached file. Never heavier than the original: an original that was
// already squeezed harder than this stands in for its own copy. Effort 2: a third less work than 4, files 3% larger. Two calls for one copy (the queue and the end of the
// build, or the same picture at two paths) share the work.
const making = new Map();
export async function make(cacheDir, file, width) {
  const pic = await info(file);
  const out = path.join(cacheDir, `${pic.h8}-${width}.webp`);
  if (!making.has(out)) making.set(out, encode(file, width, out).finally(() => making.delete(out)));
  return making.get(out);
}
async function encode(file, width, out) {
  if (fs.existsSync(out)) return out;
  let bytes = await sharp(file).resize({ width }).webp({ quality: 80, effort: 2 }).toBuffer();
  if (isWebp(file)) {
    const own = await fs.promises.readFile(file);
    if (own.length <= bytes.length) bytes = own;
  }
  await fs.promises.mkdir(path.dirname(out), { recursive: true });
  const part = `${out}.${process.pid}.part`;
  await fs.promises.writeFile(part, bytes);
  await fs.promises.rename(part, out);
  return out;
}
