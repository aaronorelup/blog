#!/usr/bin/env node
// node scripts/tools/strange-signals-paint.mjs: writes what app.js draws on the Barbapapa guide's home page and its 109
// film pages (public/labs/strange-signals/) into their HTML, so a reader sees the page before the half megabyte of
// script behind it. app.js then draws the same page over it. Run it after a change to that folder's app.js or data.js;
// tests/unit/strange-signals.test.mjs says when a page and its film no longer match. It needs a Chromium
// (tests/e2e/browser.mjs finds one); pictures and films from R2 are not asked for.
import { createServer } from 'node:http';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { thisBox } from '../../tests/e2e/browser.mjs';

const PUBLIC = fileURLToPath(new URL('../../public', import.meta.url));
const BASE = '/labs/strange-signals/';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.json': 'application/json' };
// On another view (#archive, a scene of the film) the painted page would be the wrong one: it goes before app.js comes.
const LEAVE = "<script data-painted>{const h=location.hash,b=document.body.dataset;if(h&&h!==(b.first?'#video-'+b.first:'#home'))document.currentScript.parentNode.replaceChildren()}</script>";

const server = createServer((req, res) => {
  const file = path.join(PUBLIC, decodeURIComponent(req.url.split(/[?#]/)[0]).replace(/\/$/, '/index.html'));
  if (!file.startsWith(PUBLIC) || !existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
}).listen(0, '127.0.0.1');
await new Promise((up) => server.once('listening', up));

const browser = await chromium.launch(thisBox().chromium ?? {});
const page = await (await browser.newContext()).newPage();
await page.route(/\.(webp|mp3|mp4|woff2)$/, (route) => route.abort());
const pages = ['', ...readdirSync(path.join(PUBLIC, BASE, 'films')).sort().map((slug) => `films/${slug}/`)];
let changed = 0;
for (const at of pages) {
  const file = path.join(PUBLIC, BASE, at, 'index.html');
  const html = readFileSync(file, 'utf8');
  await page.goto(`http://127.0.0.1:${server.address().port}${BASE}${at}`);
  await page.waitForFunction(() => document.querySelector('#main > :not(noscript, script)') && !document.querySelector('#main > [data-painted]'));
  const [menu, main] = await page.evaluate(() => ['#menu', '#main'].map((q) => document.querySelector(q).innerHTML.trim().replace(/[ \t]*\n\s*/g, '\n')));
  if (/<\/?(?:main|noscript|script)\b/i.test(main)) throw new Error(`${at || 'home'}: a tag inside the page that would end it`);
  const next = html
    .replace(/(<nav aria-label="Main" id="menu">)[^]*?(<\/nav>)/, (_, a, b) => a + menu + b)
    .replace(/(<main\b[^>]*>)[^]*?(<noscript>[^]*?<\/main>)/, (_, a, b) => `${a}\n${main}\n${LEAVE}\n${b}`);
  if (next !== html) { writeFileSync(file, next); changed++; }
}
await browser.close();
server.close();
console.log(`${pages.length} pages painted, ${changed} changed.`);
