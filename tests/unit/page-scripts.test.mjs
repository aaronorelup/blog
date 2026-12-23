// scripts/build/page-scripts.mjs: what a page preloads is its scripts, their static imports, its view's module and its
// components', each once, and nothing a page doesn't use or a demo loads later. Then the dist/ the last build wrote:
// every panel page names its whole tree in its head, the shared modules are two chunks, and no page asks for the
// resume check as a file.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { scriptGraph, scriptsOf } from '../../scripts/build/page-scripts.mjs';

const built = fileURLToPath(new URL('../../dist', import.meta.url));

test('a page preloads its whole tree of scripts, each once, and no other view or component, nor a demo', () => {
  const dist = fs.mkdtempSync(path.join(os.tmpdir(), 'scripts-'));
  fs.mkdirSync(path.join(dist, '_astro'));
  const put = (name, text) => fs.writeFileSync(path.join(dist, '_astro', name), text);
  put('entry.js', 'import{t as e}from"./page.js";e();');
  put('page.js', 'var v={"./post.js":()=>a(()=>import(`./post.js`).then(e=>e.n),[]),"./ledger.js":()=>a(()=>import(`./ledger.js`),[])};export{v as t};');
  put('post.js', 'import"./page.js";var r={"./ao-x/element.js":()=>a(()=>import(`./x.js`),[]),"./ao-y/element.js":()=>a(()=>import(`./y.js`),[]),"./ao-demo/element.js":()=>a(()=>import(`./demo.js`),[])};var s="import \\"./nowhere.js\\"";');
  put('demo.js', 'var d={"./demos/cf/index.js":()=>a(()=>import(`./cf.js`),[]),"./demos/other/index.js":()=>a(()=>import(`./other.js`),[])};');
  for (const f of ['ledger', 'x', 'y', 'cf', 'other']) put(`${f}.js`, 'import"./page.js";');
  const page = (body) => `<head></head><body>${body}<script type="module" src="/_astro/entry.js"></script></body>`;
  const of = (body) => scriptsOf(page(body), scriptGraph(dist)).map((f) => path.basename(f, '.js'));
  try {
    assert.deepEqual(of('<article data-panel-view="post"><ao-x></ao-x><ao-x></ao-x><ao-demo part="a" name="cf"></ao-demo></article>'),
      ['entry', 'page', 'post', 'x', 'demo'], 'a demo\'s own code is <ao-demo>\'s to ask for');
    assert.deepEqual(of('<div data-panel-view="ledger"></div>'), ['entry', 'page', 'ledger']);
    assert.deepEqual(of('<div data-panel-view="about"></div>'), ['entry', 'page'], 'a view with no module');
    assert.deepEqual(scriptsOf('<head></head><body></body>', scriptGraph(dist)), [], 'a page with no module');
  } finally {
    fs.rmSync(dist, { recursive: true, force: true });
  }
});

test('the last build: every panel page names its scripts in its head', { skip: !fs.existsSync(built) && 'no dist/' }, () => {
  const graph = scriptGraph(built);
  const pages = fs.globSync(['*.html', '{ledger,about,projects,music,stats,now,research,courses}/**/index.html'], { cwd: built });
  let seen = 0;
  for (const f of pages) {
    const html = fs.readFileSync(path.join(built, f), 'utf8');
    const want = scriptsOf(html, graph);
    const got = [...html.matchAll(/<link rel="modulepreload" href="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(got, want, f);
    if (want.length) seen += 1;
    if (html.includes('name="ao-build"')) assert.ok(!html.includes('/joy/resume.js'), `${f} asks for the resume check as a file`);
  }
  assert.ok(seen > 100, `${seen} pages with scripts`);
  const js = fs.readdirSync(path.join(built, '_astro'));
  for (const name of ['page', 'post']) assert.equal(js.filter((f) => f.startsWith(`${name}.`) && f.endsWith('.js')).length, 1, `one ${name} chunk`);
});
