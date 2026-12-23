// The build's side of src/lib/pictures.js: every smaller copy a built page names (/_astro/pic/<width>-<h8>/<path>) is
// written into dist/. The pages say which, because Astro keeps an unchanged post's HTML between builds and never runs
// the Markdown plugins on it. warm(): the plugins ask for a post's copies as they meet them, so sharp works on its own
// threads while Astro renders, and little is left at the end. `astro dev` answers a copy's address with the original.
//
// A page built by hand in public/ asks with data-copies on an <img>: <img src="a/sheet.webp" data-copies="(max-width:
// 700px) 90vw, 340px">, the value being `sizes`. In dist/ the tag gets srcset and sizes instead; opened as it stands, it
// shows its src. No "auto" there unless the tag has a width and a height: sizes="auto" forgets the picture's own shape.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PREFIX, copiesIn, info, make, smaller, sourceOf } from '../../src/lib/pictures.js';

let cache = null;            // set for `astro build` only: nothing is encoded ahead for dev or a unit test
let running = 0;
const queue = [];
const pump = (limit) => {
  while (running < limit && queue.length) {
    running++;
    const { file, widths } = queue.shift();
    make(cache, file, widths).catch(() => {}).finally(() => { running--; pump(limit); });
  }
};
const AHEAD = Math.max(1, os.availableParallelism() - 1);
// A failure here is not an answer: the copy is made again, and may fail the build, at the end.
export function warm(file, widths) {
  if (!cache) return;
  queue.push({ file, widths });
  pump(AHEAD);
}

const pages = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  (e.isDirectory() ? pages(path.join(dir, e.name)) : e.name.endsWith('.html') ? [path.join(dir, e.name)] : []));

// A hand-built page's tags that ask for copies, answered. rel: the page under dist/.
const ASKS = /<img\b[^>]*?\sdata-copies="([^"]*)"[^>]*>/g;
export async function answer(html, rel, publicDir) {
  let out = html;
  for (const [tag, sizes] of html.matchAll(ASKS)) {
    const src = /\ssrc="([^"]*)"/.exec(tag)?.[1] || '';
    const at = new URL(src, `http://x/${rel}`).pathname;
    const set = await smaller(publicDir, at, { sizes, asWebp: true });
    out = out.replace(tag, () => tag.replace(/\sdata-copies="[^"]*"/, () => (set ? ` srcset="${set.srcset}" sizes="${sizes}"` : '')));
  }
  return out;
}

export default function pictures({ publicDir }) {
  return {
    name: 'pictures',
    hooks: {
      'astro:config:setup': ({ command, config }) => {
        cache = command === 'build' ? fileURLToPath(new URL('node_modules/.astro/pic/', config.root)) : null;
      },
      'astro:server:setup': ({ server }) => {
        server.middlewares.use((req, res, next) => {
          if (req.url?.startsWith(PREFIX)) {
            const file = sourceOf(publicDir, copiesIn(req.url)[0]?.name || '');
            if (file) req.url = '/' + path.relative(publicDir, file).split(path.sep).map(encodeURIComponent).join('/');
          }
          next();
        });
      },
      'astro:build:done': async ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const t0 = Date.now();
        const wanted = new Map();                          // file → Map(address → width)
        for (const page of pages(dist)) {
          const html = fs.readFileSync(page, 'utf8');
          const asks = html.includes('data-copies="');
          if (!asks && !html.includes(PREFIX)) continue;
          let now = asks ? await answer(html, path.relative(dist, page).split(path.sep).join('/'), publicDir) : html;
          for (const { url, width, h8, name } of copiesIn(now)) {
            const file = sourceOf(publicDir, name);
            const pic = file && await info(file);
            if (!pic) throw new Error(`${path.relative(dist, page)} names a copy of a picture that isn't in public/: ${url}`);
            // A kept post's HTML may name the picture as it was before its file was replaced: name it as it is.
            if (pic.h8 !== h8) now = now.replaceAll(url, url.replace(`-${h8}/`, `-${pic.h8}/`));
            if (!wanted.has(file)) wanted.set(file, new Map());
            wanted.get(file).set(`${PREFIX}${width}-${pic.h8}/${name}`, width);
          }
          if (now !== html) fs.writeFileSync(page, now);
        }
        const all = [...wanted];
        let i = 0, copies = 0, bytes = 0;
        await Promise.all(Array.from({ length: os.availableParallelism() + 1 }, async () => {
          while (i < all.length) {
            const [file, named] = all[i++];
            const made = await make(cache, file, [...named.values()]);
            for (const [n, url] of [...named.keys()].entries()) {
              const out = path.join(dist, decodeURIComponent(url));
              fs.mkdirSync(path.dirname(out), { recursive: true });
              await fs.promises.copyFile(made[n], out);
              copies++;
              bytes += fs.statSync(out).size;
            }
          }
        }));
        logger.info(`pictures: ${copies} smaller copies, ${(bytes / 1048576).toFixed(1)} MB, ${((Date.now() - t0) / 1000).toFixed(1)} s at the end`);
      },
    },
  };
}
