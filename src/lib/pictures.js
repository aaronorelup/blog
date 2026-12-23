// Smaller copies of the site's own pictures, so a phone or a small card never downloads the full-size file.
//
// smaller(publicDir, src) → { width, height, srcset } for a picture in public/: WebP copies at the widths its slot
// needs, then the file itself, so srcset's largest entry is always the original (the image viewer opens it). Null:
// nothing to gain (an SVG, an animation, a picture already small, one sharp can't read), and the tag keeps its plain src.
// A copy's address is /_astro/pic/<width>-<h8>/<path of the original>, h8 the hash of the file's bytes and of V: it
// never changes under its name, so _headers' rule for /_astro/ lets a browser keep it for a year. The files are written
// by scripts/build/pictures.mjs, which reads the addresses out of the built pages; make() keeps each in
// node_modules/.astro/pic/ beside the share cards (Workers Builds restores that folder when its build cache is on).
// Used by scripts/build/rehype-post-images.mjs (posts) and, through picture(), by .astro components.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const V = 2;                                   // the encoder's settings below: bump it to make every copy again
const WINDOW = [480, 800, 1120];               // a slot as wide or as high as the window: no width is exact
// The copies of a slot `slot` px wide on a wide screen: exactly that wide, because a browser that shrinks a copy by a
// little blurs it (in a 720 px column an 800 px copy keeps 0.7 of the original's fine detail, a 720 px one all of it),
// then for a screen at 125% and 150% (a small slot: at 200%), 1080 being also a phone's whole column. A column at 200%
// takes the original. phone: the most pixels the slot fills on a phone.
export const widthsFor = (slot, phone = 1080) => [slot, slot * (slot < 500 ? 2 : 1.25), Math.max(phone, slot * 1.5)].map(Math.ceil);
const slotIn = (sizes) => Number(/(?:^|, )(\d+)px$/.exec(sizes)?.[1]);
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

// The widths come from the px that `sizes` ends with, unless given. original: false leaves the file itself out of the
// set, for a slot no screen fills with it. asWebp: a PNG or a JPEG is also copied at its full size, and that copy takes
// the file's place in the set (the tag's src still names the file).
export async function smaller(publicDir, src, { sizes = '', widths, original = true, asWebp = false } = {}) {
  const slot = slotIn(sizes);
  widths ??= !slot ? WINDOW : widthsFor(slot, sizes === `${slot}px` ? slot * 3 : 1080);   // one size on every screen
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

// A picture's copies, from the cache or made into it → the cached files. One decode serves every width, the larger part
// of the work. Never heavier than the original: an original that was already squeezed harder than this stands in for its
// own copy. Effort 2: a third less work than 4, files 3% larger. Two calls for one copy (the queue and the end of the
// build, or the same picture at two paths) share the work.
const making = new Map();
export async function make(cacheDir, file, widths) {
  const { h8 } = await info(file);
  let pixels = null;
  const decode = () => (pixels ??= sharp(file).raw().toBuffer({ resolveWithObject: true }));
  const outs = [];
  for (const width of widths) {
    const out = path.join(cacheDir, `${h8}-${width}.webp`);
    if (!making.has(out)) making.set(out, encode(decode, file, width, out).finally(() => making.delete(out)));
    outs.push(await making.get(out));
  }
  return outs;
}
async function encode(decode, file, width, out) {
  if (fs.existsSync(out)) return out;
  const { data, info: raw } = await decode();
  let bytes = await sharp(data, { raw }).resize({ width }).webp({ quality: 80, effort: 2 }).toBuffer();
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
