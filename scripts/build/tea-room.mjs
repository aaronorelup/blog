// The Tea Room's build (docs/TEA_ROOM.md, "Weight"). public/tea-room/ is plain modules and sheets a browser can run
// as they are, which is what `astro dev` serves. After a build this bundles them in dist/: the tour and one chunk a
// room, minified, with only the parts of three the rooms use, its sheets joined into two, every file under
// /_astro/tea-room/ with a hash in its name, so a second visit asks for none of them again. The page's markup is the
// source's own; only its <link> and <script> lines change. The unbundled files stay in dist/ beside it.
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const OUT = '/_astro/tea-room/';
const CHAPTERS = '/labs/tea-room/working/assets/js/chapters/';
const LIB = '/labs/tea-room/working/assets/lib/';
const THREE = createRequire(import.meta.url).resolve('three').replace(/three\.cjs$/, 'three.module.js');

export default function teaRoom() {
  let publicDir;
  return {
    name: 'tea-room',
    hooks: {
      'astro:config:done': ({ config }) => { publicDir = fileURLToPath(config.publicDir); },
      'astro:build:done': async ({ dir, logger }) => {
        const { bytes, files } = await bundle(publicDir, fileURLToPath(dir));
        logger.info(`${files} files, ${Math.round(bytes / 1024)} KB minified`);
      },
    },
  };
}

// The files under pub/tea-room/, bundled into dist.
export async function bundle(pub, dist) {
  const page = path.join(pub, 'tea-room/index.html');
  let html = fs.readFileSync(page, 'utf8');
  const site = (file) => '/' + path.relative(pub, file).split(path.sep).join('/');
  const local = (url) => path.join(pub, url);

  // ---- the sheets: the page's own, in its order, on either side of where a room's own goes in
  const links = [...html.matchAll(/^<link rel="stylesheet" href="([^"]+)"( data-room)?>\n/gm)];
  const split = links.findIndex((m) => m[2]);
  if (split < 1) throw new Error('tea-room: public/tea-room/index.html lost its <link data-room>');
  const at = (href) => local(href.startsWith('/') ? href : '/tea-room/' + href);
  const { sheets: rooms } = await import(pathToFileURL(path.join(pub, 'tea-room/sheets.js')));
  const css = await styles({ first: links.slice(0, split).map((m) => at(m[1])), room: links.slice(split).map((m) => at(m[1])),
    ...Object.fromEntries(Object.entries(rooms).map(([id, url]) => [`room-${id}`, [local(url)]])) }, { site, pub, dist });

  // ---- the modules: the tour, and any other script the page starts
  const scripts = [...html.matchAll(/^<script type="module" src="([\w-]+\.js)"><\/script>\n/gm)];
  if (!scripts.length) throw new Error('tea-room: public/tea-room/index.html starts no module');
  const js = await build({
    entryPoints: Object.fromEntries(scripts.map((m) => [m[1].slice(0, -3), path.join(pub, 'tea-room', m[1])])),
    bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2022', legalComments: 'none',
    outdir: path.join(dist, OUT), entryNames: '[name].[hash]', chunkNames: '[name].[hash]', write: false, metafile: true,
    absWorkingDir: pub, logLevel: 'silent',
    plugins: [{ name: 'tea-room', setup(b) {
      // the page's import map, and the one three the whole site is built on, which can be shaken
      b.onResolve({ filter: /^three$/ }, () => ({ path: THREE, sideEffects: false }));
      b.onResolve({ filter: /^scenes\// }, (a) => ({ path: local(CHAPTERS + a.path.slice(7)) }));
      // a file named by its address on the site: the vendored helpers come along, another page's own code stays its own
      b.onResolve({ filter: /^\// }, (a) => (a.kind === 'entry-point' ? null
        : a.path.startsWith(LIB) ? { path: local(a.path) } : { path: a.path, external: true }));
      // import.meta.url is how a module finds its pictures: it goes on meaning the file it was written in
      b.onLoad({ filter: /\.js$/ }, (a) => {
        if (!a.path.startsWith(pub)) return null;
        if (site(a.path) === '/tea-room/sheets.js') {
          return { contents: `export const sheets = ${JSON.stringify(Object.fromEntries(Object.keys(rooms).map((id) => [id, css[`room-${id}`]])))}` };
        }
        const code = fs.readFileSync(a.path, 'utf8');
        return { contents: code.replaceAll('import.meta.url', `(location.origin + ${JSON.stringify(site(a.path))})`), loader: 'js' };
      });
    } }],
  });
  const files = js.outputFiles.map((f) => ({ url: OUT + path.basename(f.path), file: f }));
  for (const { url, file } of files) write(dist, url, file.contents);

  // ---- the page: its scripts, everything they import before their first line runs, the two sheets
  const outputs = Object.fromEntries(Object.entries(js.metafile.outputs).map(([k, v]) => [OUT + path.basename(k), v]));
  const entries = scripts.map((m) => Object.keys(outputs).find((k) => outputs[k].entryPoint === 'tea-room/' + m[1]));
  const first = new Set();
  const follow = (url) => {
    for (const i of outputs[url].imports) {
      const next = OUT + path.basename(i.path);
      if (i.kind === 'import-statement' && outputs[next] && !first.has(next)) { first.add(next); follow(next); }
    }
  };
  entries.forEach(follow);
  const swap = (from, to) => {
    if (!html.match(from)) throw new Error(`tea-room: public/tea-room/index.html has no ${from}`);
    html = html.replace(from, to);
  };
  for (const [i, m] of links.entries()) {
    swap(m[0], i === 0 ? `<link rel="stylesheet" href="${css.first}">\n` : i === split ? `<link rel="stylesheet" href="${css.room}" data-room>\n` : '');
  }
  swap(/<script type="importmap">.*?<\/script>\n/, '');
  for (const [i, m] of scripts.entries()) {
    swap(m[0], (i ? '' : [...first].map((url) => `<link rel="modulepreload" href="${url}">\n`).join('')) + `<script type="module" src="${entries[i]}"></script>\n`);
  }
  html = html.replace(/(<link rel="preload" as="font"[^>]* href=")([^"]+)"/g, (_, tag, url) => `${tag}${sharedFont(url, pub)}"`);
  write(dist, '/tea-room/index.html', html);
  return { files: files.length + Object.keys(css).length, bytes: files.reduce((n, f) => n + f.file.contents.length, 0) };
}

// { name: [file, ...] } -> { name: the address of one sheet holding them in that order }
async function styles(sets, { site, pub, dist }) {
  const out = await build({
    entryPoints: Object.keys(sets).map((name) => ({ in: `set:${name}`, out: name })),
    bundle: true, minify: true, outdir: path.join(dist, OUT), entryNames: '[name].[hash]', write: false, metafile: true, logLevel: 'silent',
    plugins: [{ name: 'sheets', setup(b) {
      b.onResolve({ filter: /^set:/ }, (a) => ({ path: a.path.slice(4), namespace: 'set' }));
      b.onLoad({ filter: /./, namespace: 'set' }, (a) => ({ loader: 'css', resolveDir: '/',
        contents: sets[a.path].map((f) => `@import ${JSON.stringify(f)};`).join('\n') }));
      // a picture or a font keeps its own address, written out from the root
      b.onResolve({ filter: /./ }, (a) => {
        if (a.kind !== 'url-token') return null;
        if (/^(data|https?):|^#/.test(a.path)) return { path: a.path, external: true };
        const url = a.path.startsWith('/') ? a.path : site(path.resolve(path.dirname(a.importer), a.path));
        return { path: sharedFont(url, pub), external: true };
      });
    } }],
  });
  const urls = {};
  for (const f of out.outputFiles) {
    const url = OUT + path.basename(f.path);
    write(dist, url, f.contents);
    urls[path.basename(f.path).split('.')[0]] = url;
  }
  return urls;
}

// A font the whole site serves is taken from there: a visitor who came from another page already has it.
function sharedFont(url, pub) {
  const shared = '/fonts/' + path.basename(url);
  return url.endsWith('.woff2') && fs.existsSync(path.join(pub, shared)) ? shared : url;
}

function write(dist, url, contents) {
  const file = path.join(dist, url);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, contents);
}
