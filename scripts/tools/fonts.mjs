// The self-hosted fonts: Google's own woff2 files of the site's families, three a face: `basic` (what nearly every page
// shows), `latin` (Google's whole latin slice, for the rest of its characters) and `signs` (every other character the
// pages show, and EXPECTED ones), saved in public/fonts/ under content-hashed names. Writes their @font-face rules to src/styles/fonts.css
// and src/data/fonts.json (the preload, each face's range, the code points no family has). Run it after a build
// whenever misses() reports any: `node scripts/tools/fonts.mjs [dist]` (needs the network).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isLivePath } from '../../src/data/exempt.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const OUT = path.join(ROOT, 'public/fonts');
const CSS = path.join(ROOT, 'src/styles/fonts.css');
const JSON_FILE = path.join(ROOT, 'src/data/fonts.json');
// The families and weights the pages ask for (tokens.css; JetBrains Mono is the lore course's --mono).
const GOOGLE = 'https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700&family=Karla:wght@400;600' +
  '&family=JetBrains+Mono:wght@400;500;700&display=swap';
// Google picks the font format from the user agent; this one gets woff2.
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';
const PRELOAD = { family: 'Karla', slice: 'basic' };   // the body font
// What `signs` holds before a page shows it, so a new post seldom needs this tool: Latin Extended-A (names), Greek,
// arrows, mathematics, shapes and marks. Only a page that shows one of them loads the file.
const EXPECTED = [[0x100, 0x17f], [0x391, 0x3a9], [0x3b1, 0x3c9], [0x2190, 0x2199], [0x2202, 0x2202], [0x2206, 0x2206],
  [0x2211, 0x2212], [0x221a, 0x221a], [0x221e, 0x221e], [0x2248, 0x2248], [0x2260, 0x2265], [0x25a0, 0x25cf],
  [0x2605, 0x2606], [0x2713, 0x2717]];
const COMMON = 3;   // pages a sign of the latin slice is on before `basic` carries it, with the whole of ASCII

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const entity = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)));

// The code points of `basic`: ASCII, the no-break space, and the signs the latin slices serve (ranges) that COMMON
// pages or more show. No accented letter: one brings its accents, 2 KB more on every page for the few that show it.
function basicPoints(dist, ranges) {
  const on = new Map();
  for (const file of walk(dist).filter((f) => f.endsWith('.html'))) {
    const html = fs.readFileSync(file, 'utf8');
    if (!html.includes('<meta name="ao-build"')) continue;
    const text = entity(html.replace(/<(script|style)\b[\s\S]*?<\/\1>|<[^>]+>/g, ''));
    for (const ch of new Set(text)) on.set(ch.codePointAt(0), (on.get(ch.codePointAt(0)) ?? 0) + 1);
  }
  const ascii = Array.from({ length: 0x80 }, (_, c) => c);
  const signs = [...on].filter(([c, n]) => c >= 0x80 && n >= COMMON && within(ranges, c) && !/\p{L}/u.test(String.fromCodePoint(c)));
  return new Set([...ascii, 0xa0, ...signs.map(([c]) => c)]);
}

// The font files that pages of public/ name themselves (labs, frozen copies): kept whatever this site's faces are.
function namedInPublic() {
  const names = new Set();
  for (const file of walk(path.join(ROOT, 'public')).filter((f) => /\.(html|css|js)$/.test(f))) {
    for (const [, name] of fs.readFileSync(file, 'utf8').matchAll(/["'(]\/fonts\/([\w.-]+\.woff2)/g)) names.add(name);
  }
  return names;
}

// Every code point in the pages Astro built (they carry the ao-build meta) and in the scripts and stylesheets they
// load, which draw text of their own; `keep(rel)` narrows the files.
function codePoints(dist, keep = () => true) {
  const found = new Set();
  for (const file of walk(dist)) {
    const rel = path.relative(dist, file);
    const asset = rel.startsWith('_astro/') && /\.(js|css)$/.test(rel);
    if ((!asset && !rel.endsWith('.html')) || !keep(rel)) continue;
    const text = fs.readFileSync(file, 'utf8');
    if (!asset && !text.includes('<meta name="ao-build"')) continue;
    for (const ch of asset ? text : entity(text)) found.add(ch.codePointAt(0));
  }
  return found;
}

// "U+0000-00FF, U+0131" → [[0, 255], [305, 305]]
const parseRange = (range) => range.split(',').map((r) => {
  const [a, b = a] = r.trim().slice(2).split('-');
  return [parseInt(a, 16), parseInt(b, 16)];
});
const within = (ranges, c) => ranges.some(([a, b]) => c >= a && c <= b);
// Sorted code points → "U+0142, U+2190-2192"
const hex = (c) => c.toString(16).toUpperCase().padStart(4, '0');
export const toRange = (cps) => cps.reduce((runs, c) => {
  const run = runs.at(-1);
  if (run && c === run[1] + 1) run[1] = c;
  else runs.push([c, c]);
  return runs;
}, []).map(([a, b]) => (a === b ? `U+${hex(a)}` : `U+${hex(a)}-${hex(b)}`)).join(', ');

// Display code points that no self-hosted face covers and that the tool has not recorded as missing from every
// family: a new character on a page. A live notebook's characters never count, on its own pages or in its rows and
// cards on others (they are on its own page too).
export function misses(dist, { faces, lacking } = JSON.parse(fs.readFileSync(JSON_FILE, 'utf8'))) {
  const ranges = faces.flatMap((f) => parseRange(f.range));
  const live = codePoints(dist, isLivePath);
  return [...codePoints(dist)].filter((c) => !live.has(c) && !within(ranges, c) && !lacking.includes(c))
    .sort((a, b) => a - b);
}

// Google's stylesheet as faces: family, weight, url, range and a slice name ("latin", or the file's own number).
function parse(css) {
  return [...css.matchAll(/(?:\/\* ([\w-]+) \*\/\s*)?@font-face \{([^}]+)\}/g)].map(([, name, body]) => {
    const url = body.match(/url\(([^)]+)\)/)[1];
    return {
      family: body.match(/font-family: '([^']+)'/)[1],
      weight: Number(body.match(/font-weight: (\d+)/)[1]),
      url,
      range: body.match(/unicode-range: ([^;]+);/)[1],
      slice: name || url.match(/\.(\d+)\.woff2$/)?.[1] || 'cut',
    };
  });
}

async function main(dist) {
  const used = codePoints(dist);
  const sheet = async (url) => parse(await (await fetch(url, { headers: { 'User-Agent': UA } })).text())
    .map((f) => ({ ...f, ranges: parseRange(f.range) }));
  const all = await sheet(GOOGLE);
  const latin = all.find((f) => f.slice === 'latin').ranges;   // one range for every family
  const basic = basicPoints(dist, latin);
  const own = (ranges) => ranges.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i));
  const signs = [...new Set([...used, ...own(EXPECTED)])].filter((c) => !within(latin, c) && all.some((f) => within(f.ranges, c))).sort((x, y) => x - y);
  // Google cuts a file to a text: one of the basic points and one of every other character the pages show.
  const cut = (points) => sheet(`${GOOGLE}&text=${encodeURIComponent(String.fromCodePoint(...points))}`);
  const cuts = { basic: await cut([...basic].filter((c) => c >= 0x20 && c !== 0x7f)), signs: await cut(signs) };
  const faces = all.filter((f) => f.slice === 'latin').flatMap((f) => {
    const like = (g) => g.family === f.family && g.weight === f.weight;
    const has = signs.filter((c) => all.some((g) => like(g) && within(g.ranges, c)));   // what this family can draw
    return [{ ...cuts.signs.find(like), slice: 'signs', range: toRange(has) },
      { ...f, range: toRange(own(f.ranges).filter((c) => !basic.has(c))) },
      { ...cuts.basic.find(like), slice: 'basic', range: toRange(own(f.ranges).filter((c) => basic.has(c))) }];
  }).filter((f) => f.range);
  const lacking = [...used].filter((c) => !all.some((f) => within(f.ranges, c))).sort((a, b) => a - b);

  // One file per url: a variable family (Karla, JetBrains Mono) serves every weight from one file.
  const slug = (s) => s.toLowerCase().replace(/\s+/g, '-');
  const files = new Map();
  fs.mkdirSync(OUT, { recursive: true });
  for (const f of faces) {
    if (files.has(f.url)) continue;
    const bytes = Buffer.from(await (await fetch(f.url)).arrayBuffer());
    const shared = faces.filter((g) => g.url === f.url).length > 1;
    const name = `${slug(f.family)}${shared ? '' : `-${f.weight}`}-${f.slice}.` +
      `${crypto.createHash('sha256').update(bytes).digest('hex').slice(0, 8)}.woff2`;
    fs.writeFileSync(path.join(OUT, name), bytes);
    files.set(f.url, `/fonts/${name}`);
  }

  const keep = new Set([...namedInPublic(), ...[...files.values()].map((f) => path.basename(f))]);
  for (const name of fs.readdirSync(OUT)) if (!keep.has(name)) fs.rmSync(path.join(OUT, name));

  const rules = faces.map((f) => `@font-face { font-family: '${f.family}'; font-style: normal; font-weight: ${f.weight}; ` +
    `font-display: swap; src: url('${files.get(f.url)}') format('woff2'); unicode-range: ${f.range}; }`);
  fs.writeFileSync(CSS, '/* Written by scripts/tools/fonts.mjs: Google\'s slices of the site\'s fonts, self-hosted. */\n' +
    rules.join('\n') + '\n');
  const preload = files.get(faces.find((f) => f.family === PRELOAD.family && f.slice === PRELOAD.slice).url);
  fs.writeFileSync(JSON_FILE, JSON.stringify({
    preload,
    faces: faces.map((f) => ({ family: f.family, weight: f.weight, file: files.get(f.url), range: f.range })),
    lacking,
  }, null, 1) + '\n');
  console.log(`${faces.length} faces in ${files.size} files; ${lacking.length} code points no family has`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main(path.resolve(process.argv[2] ?? 'dist'));
