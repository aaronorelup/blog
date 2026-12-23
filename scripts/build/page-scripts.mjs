// How a page's scripts reach it in one trip. CHUNKS (astro.config.mjs) joins the small modules every page runs into
// two shared chunks; pageScripts(), at astro:build:done, writes the whole tree a page will ask for into its <head> as
// modulepreload links: its scripts, their static imports, its view's module (views/<data-panel-view>.js), the module
// of each post component in it and each <ao-demo>'s demo. Without them each level is found only once the one above it
// has arrived: page, view, component, demo, a round trip each. The homepage overlay reads the same links (overlay/load-view.js).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const src = (files) => new RegExp(`[\\\\/]src[\\\\/](?:${files.join('|').replaceAll('/', '[\\\\/]')})\\.js$`);
const PAGE = src(['scripts/lazy', 'scripts/ahead', 'scripts/views/index', 'scripts/post/target']);
const POST = src(['scripts/views/(?:post|notes)', 'scripts/post/(?:contents|copy|details)', 'scripts/read-aloud/listen',
  'elements/(?:enhance|registry)', 'elements/_core/(?:media|now-playing|player|viewer)', 'elements/_lib/time']);
// page: what every panel page and the homepage run first. post: the post view, with the players and the viewer hook
// the components share. A view, a component and a scene stay chunks of their own, and so do the bundler's runtime and
// its preload helper (a group of its own, or page would take it in with the modules that use it): the scenes and the
// AI landscape import them, and must neither load our modules nor get a new name when one of ours changes.
export const CHUNKS = [
  { name: 'preload-helper', test: (id) => id.includes('vite/preload-helper'), priority: 3 },
  { name: 'page', test: PAGE, priority: 2 },
  { name: 'post', test: POST, priority: 1 },
];

const IMPORT = /(?:^|[;}\n])\s*(?:import|export)\s*(?:[\w*{}\s,$]*from\s*)?["'`](\.\.?\/[^"'`]+)["'`]/g;
const LOADED = /"\.\/([\w-]+(?:\/[\w-]+)*)\.js":\(\)=>[^"]*?import\([`"]\.\/([^`"]+)[`"]\)/g;   // an import.meta.glob entry

// The built scripts of dist/, each read once: closure(set) adds every static import, all the way down; loads(set) is
// what those scripts import on demand from a folder, by name ('post', 'ao-bars/element', 'demos/cf/index') → its chunk.
export function scriptGraph(dist) {
  const seen = new Map();
  const read = (js) => {
    if (!seen.has(js)) {
      const text = fs.readFileSync(path.join(dist, js), 'utf8');
      const at = (f) => path.posix.join(path.posix.dirname(js), f);
      const built = (f) => fs.existsSync(path.join(dist, f));   // a string that only looks like an import names no file
      seen.set(js, { imports: [...text.matchAll(IMPORT)].map((m) => at(m[1])).filter(built),
        loads: [...text.matchAll(LOADED)].map((m) => [m[1], at(m[2])]).filter(([, f]) => built(f)) });
    }
    return seen.get(js);
  };
  const closure = (set) => {
    for (const js of set) for (const f of read(js).imports) set.add(f);
    return set;
  };
  return { closure, loads: (set) => new Map([...set].flatMap((js) => read(js).loads)) };
}

// The page's scripts, in the order they are needed: [ '/_astro/…js', … ].
export function scriptsOf(html, graph) {
  const js = graph.closure(new Set([...html.matchAll(/<script type="module" src="(\/_astro\/[^"]+\.js)"/g)].map((m) => m[1])));
  if (!js.size) return [];
  const add = (name) => {
    const chunk = graph.loads(js).get(name);
    if (chunk) graph.closure(js.add(chunk));
  };
  const view = html.match(/\sdata-panel-view="([\w-]+)"/)?.[1];
  if (view) add(view);
  for (const tag of new Set([...html.matchAll(/<(ao-[a-z0-9-]+)[\s>]/g)].map((m) => m[1]))) add(`${tag}/element`);
  for (const [, name] of html.matchAll(/<ao-demo\s[^>]*?\bname="([\w-]+)"/g)) add(`demos/${name}/index`);
  return [...js];
}

export default function pageScripts() {
  return {
    name: 'page-scripts',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const graph = scriptGraph(dist);
        let pages = 0;
        for (const f of fs.globSync('**/*.html', { cwd: dist })) {
          const file = path.join(dist, f);
          const html = fs.readFileSync(file, 'utf8');
          const links = scriptsOf(html, graph).map((js) => `<link rel="modulepreload" href="${js}" fetchpriority="low">`);
          if (!links.length) continue;
          fs.writeFileSync(file, html.replace('</head>', () => `${links.join('')}</head>`));
          pages += 1;
        }
        logger.info(`page scripts: preloaded in one trip on ${pages} pages`);
      },
    },
  };
}
