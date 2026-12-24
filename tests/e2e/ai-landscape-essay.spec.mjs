// The AI landscape's 23 December 2026 edition, the visual essay (/ai-landscape/, its dated page and its sources page),
// and the shelf it hangs on (/visual-essays/). A document of its own: a three.js scene walked stop by stop (data-stops),
// whose words are ink inside the scene on a desktop and HTML on a phone and in the text version. The scene is pinned to
// ?tier=low (no stepping down under software WebGL) and read through window.__landscape. What is measured is where words
// and buttons stand, so the walks draw at a small pixel ratio. The November edition: ai-landscape.spec.mjs.
import sharp from 'sharp';
import { chromium } from '@playwright/test';
import { test, expect } from './fixtures.mjs';
import { SNAPSHOTS } from '../../src/data/ai-landscape.js';

const DATE = '2026-12-23';
const HOME = `/ai-landscape/${DATE}/`;
const SOURCES = `${HOME}sources/`;
const SECTIONS = ['top', 'layers', 'hearing', 'anthropic', 'openai', 'google', 'meta', 'xai', 'sessions', 'show', 'prices', 'ties', 'releases', 'setup', 'ending'];

// guide: the one-gesture-one-stop scroll. Off by default here, so a test stands wherever it puts the page
async function open(page, path = HOME, tier = 'low', guide = false) {
  await page.goto(`${path}?tier=${tier}${guide ? '' : '&guide=off'}`);
  await page.waitForFunction(() => window.__landscape?.ready && (window.__landscape.tier === 'static' || window.__landscape.frames > 1), null, { timeout: 60_000 });
  if (tier === 'static') return;
  expect(await page.evaluate(() => window.__landscape.tier), 'the scene mounted').toBe(tier);
  await page.evaluate(() => {
    const c = window.__landscape.debug.ctx;
    c.quality.ratio = 0.25; c.renderer.setPixelRatio(0.25); c.renderer.setSize(innerWidth, innerHeight, false); c.worlds?.resize(innerWidth, innerHeight, 0.25);
  });
}
const frames = async (page, n) => {
  const f = await page.evaluate(() => window.__landscape.frames);
  await page.waitForFunction(([f, n]) => window.__landscape.frames >= f + n, [f, n], { timeout: 60_000 });
};
// u screens into a section, the story clock there at once
async function go(page, id, u, settle = 800) {
  await page.evaluate(([id, u]) => {
    const c = window.__landscape.debug.ctx.clock;
    window.scrollTo(0, c.pixels(c.sections.find((s) => s.id === id).s0 + u));
  }, [id, u]);
  await page.waitForFunction(() => { const c = window.__landscape.debug.ctx.clock; return Math.abs(window.scrollY - c.pixels(c.target)) < 2; });
  await page.evaluate(() => window.__landscape.debug.ctx.clock.jump());
  await frames(page, 3);
  await page.waitForTimeout(settle);
}
// every stop of the page: [section, screens into it, which of its stops]
const stops = (page) => page.evaluate(() => window.__landscape.debug.ctx.clock.sections.flatMap((s) => (s.el.dataset.stops || '0').trim().split(/\s+/).map((v, k) => [s.id, parseFloat(v), k])));

test('essay-1 every page answers 200 with a clean console, fetches nothing from another origin, and has its own date, canonical address and share card', async ({ page, request, baseURL }) => {
  test.setTimeout(300_000);
  const origin = new URL(baseURL).origin, errors = [], away = [];
  page.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && m.text().startsWith('ai-landscape:'))) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => { const u = new URL(r.url()); if (!['data:', 'blob:'].includes(u.protocol) && u.origin !== origin) away.push(r.url()); });
  for (const path of [HOME, SOURCES, ...(SNAPSHOTS[0].date === DATE ? ['/ai-landscape/'] : [])]) {
    expect((await page.goto(path)).status(), path).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('data-snapshot', DATE);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://aaronorelup.com${path}`);
    expect(await page.locator('meta[name="ao-build"]').getAttribute('content')).toMatch(/\S/);
    await expect(page.locator('#panel-screen')).toHaveCount(0);
  }
  const og = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(og).toBe(`https://aaronorelup.com${HOME}og.jpg`);
  const meta = await sharp(await (await request.get(new URL(og).pathname)).body()).metadata();
  expect([meta.format, meta.width, meta.height]).toEqual(['jpeg', 1200, 630]);
  // each section's module and art load as it comes near: stand at every stop, forward and then a few back
  await open(page);
  expect(await page.evaluate(() => window.__landscape.debug.ctx.clock.sections.map((s) => s.id))).toEqual(SECTIONS);
  const all = await stops(page);
  for (const [id, u] of all) await go(page, id, u, 250);
  for (const [id, u] of all.filter((_, k) => k % 9 === 4).reverse()) await go(page, id, u, 250);
  expect(errors).toEqual([]);
  expect(away).toEqual([]);
});

test('essay-2 WebGL draws, and scrolling moves the story forward and back', async ({ page }) => {
  test.setTimeout(480_000);
  await open(page);
  const hide = await page.addStyleTag({ content: 'body > :not(canvas) { visibility: hidden !important; }' });
  await frames(page, 2);
  const { channels } = await sharp(await page.screenshot()).stats();
  expect(Math.max(...channels.slice(0, 3).map((c) => c.stdev))).toBeGreaterThan(8);
  await hide.evaluate((el) => el.remove());
  await go(page, 'meta', 0.95);
  expect(await page.evaluate(() => [window.__landscape.section, window.__landscape.world])).toEqual(['meta', 'meta']);
  await go(page, 'top', 0);
  expect(await page.evaluate(() => window.__landscape.section)).toBe('top');
});

// At every stop, in windows of each size. On a desktop the words are ink in the scene: each line that is written is a
// quad, thrown onto the window by the camera. On a phone they are the lit stage's HTML. Either way no line leaves the
// window and none prints over another, every stop has its words, and nothing that is pinned to the window stands inside
// something that is moved (the paragraph that flashed, 23 December 2026).
const faults = () => {
  const stage = document.querySelector('.ail-stage.is-on');
  if (!stage) return ['no stage is lit'];
  const out = [], boxes = [];
  const ctx = window.__landscape.debug.ctx;
  if (!ctx.phone) {
    const v = ctx.camera.position.clone();
    for (const note of ctx.ink.notes) {
      if (!note.group.visible || note.k < 0.6) continue;
      for (const l of note.lines) {
        if (l.mesh.material.uniforms.uOpacity.value < 0.5) continue;
        const xs = [], ys = [];
        for (const [x, y] of [[-0.5, -0.32], [0.5, -0.32], [-0.5, 0.32], [0.5, 0.32]]) { v.set(x, y, 0).applyMatrix4(l.mesh.matrixWorld).project(ctx.camera); xs.push((v.x + 1) / 2 * innerWidth); ys.push((1 - v.y) / 2 * innerHeight); }
        // the number that is paint on the far wall may stand behind the words
        if (l.h * innerHeight > innerHeight * 0.3) continue;
        const r = { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
        boxes.push({ r, el: note, s: `ink ${note.lines.indexOf(l)} of "${(note.spec.name || '')}" at ${Math.round(r.left)},${Math.round(r.top)}` });
      }
    }
  }
  const lit = (el) => { if (!el.checkVisibility({ visibilityProperty: true, contentVisibilityAuto: true })) return 0; let o = 1; for (let n = el; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === 'hidden' || s.display === 'none') return 0; o *= +s.opacity; if (n.classList.contains('ail-vh') || s.clipPath.includes('inset(50%)')) return 0; } return o; };
  const clip = (el) => { for (let n = el.parentElement; n && n !== stage; n = n.parentElement) { const s = getComputedStyle(n); if (s.overflowX !== 'visible' || s.overflowY !== 'visible') return n; } return null; };
  const walk = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT);
  for (let t = walk.nextNode(); t; t = walk.nextNode()) {
    const el = t.parentElement;
    // see-through text is a link that lies over the same words drawn in the scene
    if (!t.textContent.trim() || lit(el) < 0.5 || getComputedStyle(el).color === 'rgba(0, 0, 0, 0)') continue;
    const range = document.createRange(); range.selectNodeContents(t);
    const box = clip(el), b = box && box.getBoundingClientRect();
    for (const r of range.getClientRects()) {
      if (r.width < 2 || r.height < 2) continue;
      if (b && (r.bottom > b.bottom + 1 || r.top < b.top - 1 || r.right > b.right + 1 || r.left < b.left - 1)) continue;   // scrolled inside its own box
      boxes.push({ r, el, s: `"${t.textContent.trim().slice(0, 40)}"` });
    }
  }
  if (!boxes.length) out.push('no words');
  for (const { r, s } of boxes) if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1) out.push(`off the window: ${s}`);
  for (let i = 0; i < boxes.length; i++) for (let k = i + 1; k < boxes.length; k++) {
    const a = boxes[i], c = boxes[k];
    if (a.el === c.el || (a.el.contains && c.el.contains && (a.el.contains(c.el) || c.el.contains(a.el)))) continue;
    const w = Math.min(a.r.right, c.r.right) - Math.max(a.r.left, c.r.left), h = Math.min(a.r.bottom, c.r.bottom) - Math.max(a.r.top, c.r.top);
    if (w > 4 && h > Math.min(a.r.bottom - a.r.top, c.r.bottom - c.r.top) * 0.45) out.push(`${a.s} over ${c.s}`);
  }
  for (const el of stage.querySelectorAll('*')) {
    if (getComputedStyle(el).position !== 'fixed') continue;
    for (let n = el.parentElement; n && n !== stage.parentElement; n = n.parentElement) { const s = getComputedStyle(n); if (s.transform !== 'none' || /transform/.test(s.transitionProperty)) { out.push(`pinned inside something that moves: ${el.className}`); break; } }
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push(`the page is ${document.documentElement.scrollWidth} wide`);
  return [...new Set(out)];
};
for (const [w, h] of [[2400, 1138], [1440, 900], [1280, 720], [1024, 768], [390, 844], [390, 664], [360, 640]]) {
  test(`essay-3 at ${w} by ${h} every line stands whole in the window and none prints over another`, async ({ page, isMobile }) => {
    test.skip(isMobile && w > 700, 'a phone project walks the phone sizes');
    test.setTimeout(600_000);
    await page.setViewportSize({ width: w, height: h });
    await open(page);
    const bad = [];
    for (const [id, u, k] of await stops(page)) {
      await go(page, id, u, 1500);
      // the paper doors and the curtain of the show open first, and then the words are written
      await expect.poll(async () => (await page.evaluate(faults)).includes('no words'), { timeout: 5000, message: `${id} #${k} has its words` }).toBe(false);
      for (const f of await page.evaluate(faults)) bad.push(`${id} #${k}: ${f}`);
    }
    expect(bad).toEqual([]);
  });
}

test('essay-4 without WebGL, and from the skip link, the page reads whole as text', async ({ page, browserName, baseURL }) => {
  test.setTimeout(480_000);
  const whole = async (p) => {
    await p.waitForFunction(() => window.__landscape?.ready && window.__landscape.tier === 'static', null, { timeout: 60_000 });
    for (const id of SECTIONS) {
      const words = await p.locator(`#${id}`).evaluate((el) => (el.checkVisibility() ? el.innerText.trim().length : 0));
      expect(words, id).toBeGreaterThan(60);
    }
    // nothing of the scene stays behind: no button over a thing that is not there, no block still hidden
    await expect(p.locator('.ail-spot:visible')).toHaveCount(0);
    expect(await p.evaluate(() => [...document.querySelectorAll('[data-stop]')].filter((el) => !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })).length)).toBe(0);
    expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  };
  await open(page);
  await go(page, 'google', 0.95);
  await page.locator('.ail-skip').evaluate((a) => a.click());
  await whole(page);
  if (browserName !== 'chromium') return;
  const b = await chromium.launch({ executablePath: process.env.E2E_CHROMIUM || undefined, args: ['--disable-gpu', '--disable-3d-apis'] });
  try { const p = await b.newPage(); await p.goto(new URL(HOME, baseURL).href); await whole(p); } finally { await b.close(); }
});

test('essay-4b a phone too short for the 3D page reads the text version, a taller one keeps the 3D', async ({ page }) => {
  for (const [w, h, text] of [[375, 553, true], [844, 390, true], [360, 640, false]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto(HOME);
    await page.waitForFunction(() => window.__landscape?.ready);
    expect(await page.evaluate(() => window.__landscape.tier === 'static'), `${w} by ${h}`).toBe(text);
  }
});

test('essay-5 reduced motion: nothing moves by itself, and every stop still shows its words', async ({ page }) => {
  test.setTimeout(600_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  for (const [id, u, k] of await stops(page)) {
    await go(page, id, u, 200);
    expect((await page.evaluate(faults)).filter((f) => f === 'no words'), `${id} #${k}`).toEqual([]);
  }
  await go(page, 'openai', 0.95);
  const at = () => page.evaluate(() => JSON.stringify(window.__landscape.debug.ctx.camera.position));
  const before = await at();
  await page.waitForTimeout(1200);
  expect(await at()).toBe(before);
});

test('essay-6 the guided scroll: a turn of the wheel, a flick with its long tail and a key each carry the reader one stop, and back', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a wheel');
  test.setTimeout(180_000);
  await open(page, HOME, 'low', true);
  const at = () => page.evaluate(() => { const g = window.__landscape.guide; return g.flying ? -1 : g.i; });
  const settles = (n) => expect.poll(at, { timeout: 15_000 }).toBe(n);
  await page.mouse.move(300, 300);
  await settles(0);
  await page.mouse.wheel(0, 100); await settles(1); await page.waitForTimeout(500);
  for (let i = 0; i < 40; i++) { await page.mouse.wheel(0, Math.max(3, 60 * Math.exp(-i / 12))); await page.waitForTimeout(12); }
  await settles(2); await page.waitForTimeout(500);
  await page.keyboard.press('ArrowDown'); await settles(3); await page.waitForTimeout(300);
  await page.mouse.wheel(0, -100); await settles(2); await page.waitForTimeout(500);
  // the page rests exactly on the stop, and one left between two goes to the nearer
  expect(await page.evaluate(() => { const g = window.__landscape.guide, k = window.__landscape.clock; return Math.abs(k.target - g.stops[g.i].s); })).toBeLessThan(0.01);
  await page.evaluate(() => { const g = window.__landscape.guide, k = window.__landscape.clock; window.scrollTo(0, k.pixels(g.stops[2].s + 0.15)); });
  await page.waitForTimeout(600);
  await settles(2);
  expect(await page.evaluate(() => { const g = window.__landscape.guide, k = window.__landscape.clock; return Math.abs(k.target - g.stops[2].s); })).toBeLessThan(0.01);
});

test('essay-6b during a ride: another push the same way waits for it, a push the other way turns it round, and the page never jumps', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a wheel');
  test.setTimeout(120_000);
  await open(page, HOME, 'low', true);
  await page.mouse.move(300, 300);
  // the ride that leaves the last stop of a part: a wheel turn, another push `after` ms later, and where it lands
  const ride = async (id, push) => {
    const from = await page.evaluate((id) => { const L = window.__landscape, g = L.guide, i = g.stops.findLastIndex((s) => s.sec.id === id); g.stop(); scrollTo(0, L.clock.pixels(g.stops[i].s)); return i; }, id);
    await page.waitForTimeout(1500);
    await page.evaluate(() => { const L = window.__landscape, seen = window.__seen = []; const f = () => { seen.push(L.clock.s); if (window.__seen === seen) requestAnimationFrame(f); }; f(); });
    await page.mouse.wheel(0, 100); await page.waitForTimeout(1100);
    expect(await page.evaluate(() => window.__landscape.guide.flying), `${id}: still on the way`).toBe(true);
    await push();
    await expect.poll(() => page.evaluate(() => window.__landscape.guide.flying), { timeout: 15_000 }).toBe(false);
    const end = await page.evaluate(() => { const L = window.__landscape, g = L.guide, seen = window.__seen; window.__seen = null; return { i: g.i, off: Math.abs(L.clock.target - g.stops[g.i].s), jump: Math.max(...seen.slice(1).map((s, k) => Math.abs(s - seen[k]))) }; });
    expect(end.off, `${id}: stands on a stop`).toBeLessThan(0.01);
    expect(end.jump, `${id}: the longest way between two frames, in screens`).toBeLessThan(0.3);
    return end.i - from;
  };
  for (const id of ['sessions', 'anthropic']) {
    expect(await ride(id, () => page.mouse.wheel(0, 100)), `${id}: a push the same way`).toBe(1);
    expect(await ride(id, () => page.mouse.wheel(0, -100)), `${id}: a push back`).toBe(0);
    expect(await ride(id, () => page.keyboard.press('ArrowUp')), `${id}: the up key`).toBe(0);
  }
});

test('essay-7 what can be touched is a real button with a name, inside the window, and touching it breaks nothing', async ({ page }) => {
  test.setTimeout(600_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.text().includes('a frame failed')) errors.push(m.text()); });
  await open(page);
  let touched = 0;
  const where = new Set();
  for (const [id, u] of await stops(page)) {
    await go(page, id, u, 1500);
    const spots = page.locator('.ail-stage.is-on .ail-spot:visible');
    for (let k = 0; k < await spots.count(); k++) {
      const spot = spots.nth(k);
      expect(((await spot.getAttribute('aria-label')) || '').trim().length, `${id}: button ${k} has a name`).toBeGreaterThan(1);
      const b = await spot.boundingBox(), size = page.viewportSize();
      expect(b.x < size.width && b.y < size.height && b.x + b.width > 0 && b.y + b.height > 0, `${id}: button ${k} can be seen`).toBe(true);
      await spot.evaluate((el) => el.click());
      await frames(page, 4);
      touched++; where.add(id);
      if (await page.evaluate((id) => window.__landscape.section !== id, id)) break;          // it led to another part
    }
  }
  expect(errors).toEqual([]);
  expect(touched).toBeGreaterThan(20);
  for (const id of ['anthropic', 'openai', 'google', 'meta', 'xai', 'ending']) expect([...where], 'has something to touch').toContain(id);
});

test('essay-8 every link inside the site answers, and every hash is a place on its page', async ({ page, request }) => {
  test.setTimeout(120_000);
  for (const path of [`${HOME}?tier=static`, SOURCES, '/visual-essays/']) {
    await page.goto(path);
    const hrefs = await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')))]);
    for (const h of hrefs.filter((x) => /^#./.test(x))) expect(await page.locator(`[id="${h.slice(1)}"]`).count(), `${path} ${h}`).toBe(1);
    for (const h of new Set(hrefs.filter((x) => x.startsWith('/')).map((x) => x.split('#')[0]))) expect((await request.get(h)).status(), `${path} ${h}`).toBe(200);
  }
  // a claim has an address of its own
  await page.goto(SOURCES);
  const last = await page.locator('main li[id]').last().getAttribute('id');
  await page.goto(`${SOURCES}#${last}`);
  await expect(page.locator(`[id="${last}"]`)).toBeInViewport();
});

test('essay-9 the rail reaches every part by key, and each takes the focus', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone\'s menu is opened by touch');
  test.setTimeout(180_000);
  await open(page, HOME, 'low', true);
  for (const id of SECTIONS.filter((s) => s !== 'top')) {
    const link = page.locator(`#ail-nav a[href="#${id}"]`).first();
    await link.focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => page.evaluate(() => window.__landscape.section), { timeout: 20_000 }).toBe(id);
    await expect.poll(() => page.evaluate((id) => document.getElementById(id).contains(document.activeElement), id), { timeout: 10_000 }).toBe(true);
  }
});

test('essay-10 a lost WebGL context leaves the reader in the same section, as text', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'WEBGL_lose_context is checked once');
  await open(page);
  await go(page, 'xai', 0.95);
  await page.evaluate(() => window.__landscape.debug.ctx.renderer.getContext().getExtension('WEBGL_lose_context').loseContext());
  await page.waitForFunction(() => window.__landscape.tier === 'static');
  await expect(page.locator('#xai')).toBeInViewport();
});

test('essay-11 the visual essays hang in the site\'s own frame: nav lit, each scroll a way in, nothing off the side', async ({ page }) => {
  for (const [w, h] of [[2400, 1138], [1280, 720], [390, 844], [320, 640]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/visual-essays/');
    await expect(page.locator('#panel-inner')).toHaveAttribute('data-active-view', 'essays');
    await expect(page.locator('h1')).toHaveText('Visual essays');
    expect(await page.locator('.es-paper img').first().evaluate((i) => i.decode().then(() => i.naturalWidth))).toBeGreaterThan(200);
    expect(await page.locator('#panel-scroll').evaluate((s) => s.scrollWidth - s.clientWidth), `${w}`).toBeLessThanOrEqual(1);
  }
  await page.locator('.es-open').first().click();
  await expect(page).toHaveURL(/\/ai-landscape\/$/);
});

test('essay-12 a wheel that keeps turning walks on, and Back, forward and a reload come back to the stop the reader was at', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a wheel');
  test.setTimeout(180_000);
  await open(page, HOME, 'low', true);
  const at = () => page.evaluate(() => { const g = window.__landscape.guide; return g.flying ? -1 : g.i; });
  const settles = (n) => expect.poll(at, { timeout: 15_000 }).toBe(n);
  await page.mouse.move(300, 300);
  await settles(0);
  for (const until = Date.now() + 60_000; Date.now() < until && await page.evaluate(() => window.__landscape.guide.i) < 3;) { await page.mouse.wheel(0, 100); await page.waitForTimeout(90); }
  expect(await page.evaluate(() => window.__landscape.guide.i)).toBeGreaterThanOrEqual(3);
  await page.waitForTimeout(400);
  await expect.poll(at, { timeout: 15_000 }).toBeGreaterThanOrEqual(3);
  const left = await at();
  await page.locator('#ail-nav a[href="#meta"]').evaluate((a) => a.click());
  await expect.poll(() => page.evaluate(() => window.__landscape.section), { timeout: 20_000 }).toBe('meta');
  await page.waitForTimeout(500);
  const went = await at();
  await page.keyboard.press('ArrowDown'); await settles(went + 1);
  await page.goBack(); await settles(left);
  await page.goForward(); await settles(went + 1);
  await page.reload();
  await page.waitForFunction(() => window.__landscape?.ready && window.__landscape.frames > 1, null, { timeout: 60_000 });
  await settles(went + 1);
});
