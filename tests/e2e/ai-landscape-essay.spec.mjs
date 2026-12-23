// The AI landscape's 23 December 2026 edition, the visual essay (/ai-landscape/, its dated page and its sources page),
// and the shelf it hangs on (/visual-essays/). A document of its own with a three.js scene behind HTML words. The scene
// is pinned to ?tier=low (no stepping down under software WebGL) and read through window.__landscape. What is measured is
// HTML, so the walks draw at a small pixel ratio. The November edition: ai-landscape.spec.mjs.
import sharp from 'sharp';
import { chromium } from '@playwright/test';
import { test, expect } from './fixtures.mjs';
import { SNAPSHOTS } from '../../src/data/ai-landscape.js';

const DATE = '2026-12-23';
const HOME = `/ai-landscape/${DATE}/`;
const SOURCES = `${HOME}sources/`;
const SECTIONS = ['top', 'jobs', 'inside', 'anthropic', 'openai', 'google', 'meta', 'xai', 'prices', 'away', 'ties', 'changes', 'end'];

async function open(page, path = HOME, tier = 'low', more = '') {
  await page.goto(`${path}?tier=${tier}${more}`);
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
const stops = (page) => page.evaluate(() => window.__landscape.debug.ctx.clock.sections.filter((s) => s.id).map((s) => ({ id: s.id, screens: s.screens })));

test('essay-1 every page answers 200 with a clean console, fetches nothing from another origin, and has its own date, canonical address and share card', async ({ page, request, baseURL }) => {
  test.setTimeout(240_000);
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
  // each section's module and art load as it comes near: visit them all
  await open(page);
  for (const { id, screens } of await stops(page)) await go(page, id, screens * 0.5, 300);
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
  await go(page, 'meta', 0.8);
  expect(await page.evaluate(() => [window.__landscape.section, window.__landscape.world])).toEqual(['meta', 'meta']);
  await go(page, 'top', 0);
  expect(await page.evaluate(() => window.__landscape.section)).toBe('top');
});

// In a window of each size, at four stops of every section: nothing visible of the lit stage leaves the window, no line of
// text prints over another, and what can be scrolled inside itself says so by scrolling.
const faults = () => {
  const stage = document.querySelector('.ail-stage.is-on');
  if (!stage) return ['no stage is lit'];
  const out = [], boxes = [];
  // how much of it shows: none in a closed drawer, for screen readers only, or hidden; else its opacity
  const lit = (el) => { if (!el.checkVisibility({ visibilityProperty: true, contentVisibilityAuto: true })) return 0; let o = 1; for (let n = el; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === 'hidden' || s.display === 'none') return 0; o *= +s.opacity; if (n.classList.contains('ail-vh') || s.clipPath.includes('inset(50%)')) return 0; } return o; };
  const clip = (el) => { for (let n = el.parentElement; n && n !== stage; n = n.parentElement) { const s = getComputedStyle(n); if (s.overflowX !== 'visible' || s.overflowY !== 'visible') return n; } return null; };
  const walk = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT);
  for (let t = walk.nextNode(); t; t = walk.nextNode()) {
    const el = t.parentElement;
    if (!t.textContent.trim() || lit(el) < 0.5) continue;
    const range = document.createRange(); range.selectNodeContents(t);
    const box = clip(el), b = box && box.getBoundingClientRect();
    for (const r of range.getClientRects()) {
      if (r.width < 2 || r.height < 2) continue;
      if (b && (r.bottom > b.bottom + 1 || r.top < b.top - 1 || r.right > b.right + 1 || r.left < b.left - 1)) continue;   // scrolled inside its own box
      if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1) out.push(`off the window: "${t.textContent.trim().slice(0, 40)}"`);
      boxes.push({ r, el, s: t.textContent.trim().slice(0, 30) });
    }
  }
  for (let i = 0; i < boxes.length; i++) for (let k = i + 1; k < boxes.length; k++) {
    const a = boxes[i], c = boxes[k];
    if (a.el === c.el || a.el.contains(c.el) || c.el.contains(a.el)) continue;
    const w = Math.min(a.r.right, c.r.right) - Math.max(a.r.left, c.r.left), h = Math.min(a.r.bottom, c.r.bottom) - Math.max(a.r.top, c.r.top);
    if (w > 3 && h > Math.min(a.r.height, c.r.height) * 0.45) out.push(`"${a.s}" over "${c.s}"`);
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
    for (const { id, screens } of await stops(page)) {
      for (const at of [0.3, 0.5, 0.7]) {
        await go(page, id, screens * at, 700);
        for (const f of await page.evaluate(faults)) bad.push(`${id} ${at}: ${f}`);
      }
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
    expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    await expect(p.locator('.ail-job')).toHaveCount(12);
  };
  await open(page);
  await go(page, 'google', 0.8);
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

test('essay-5 reduced motion: nothing moves by itself, and every section still shows its words', async ({ page }) => {
  test.setTimeout(600_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  for (const { id, screens } of await stops(page)) {
    await go(page, id, screens * 0.5, 500);
    expect(await page.evaluate(() => document.querySelector('.ail-stage.is-on')?.innerText.trim().length || 0), id).toBeGreaterThan(10);
  }
  await go(page, 'openai', 0.8);
  const at = () => page.evaluate(() => JSON.stringify(window.__landscape.debug.ctx.camera?.position ?? window.__landscape.camera));
  const before = await at();
  await page.waitForTimeout(1200);
  expect(await at()).toBe(before);
});

test('essay-6 Just the answers: opens from the bar, holds twelve jobs, closes on Escape with focus back, and a link in it leads into the story', async ({ page }) => {
  test.setTimeout(120_000);
  await open(page);
  const button = page.locator('.ail-bar [data-ail-open="answers"]');
  await button.focus();
  await page.keyboard.press('Enter');
  const sheet = page.locator('#ail-answers');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('a[href^="#job-"]')).toHaveCount(12);
  expect(await sheet.evaluate((d) => d.scrollWidth - d.clientWidth)).toBeLessThanOrEqual(1);
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(button).toBeFocused();
  await button.click();
  await sheet.locator('a[href="#job-picture"]').first().click();
  await expect(sheet).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.__landscape.section)).toBe('jobs');
  await expect(page.locator('#job-picture-h')).toBeVisible();
});

test('essay-7 a source slip opens its proof by key, with the claim\'s own words and links, and Escape gives the focus back', async ({ page }) => {
  await open(page, HOME, 'static');
  const slip = page.locator('#anthropic .ail-ref').first();
  const id = (await slip.getAttribute('data-fact')).split(' ')[0];
  const { CLAIMS, SOURCES: list } = await import(`../../src/components/ai-landscape/${DATE}/data/view.js`);
  await slip.focus();
  await page.keyboard.press('Enter');
  const card = page.locator('#ail-proof');
  await expect(card).toContainText(CLAIMS[id].say);
  await expect(card.locator('a[target="_blank"]').first()).toHaveAttribute('href', list[CLAIMS[id].src[0]].url);
  const r = await card.boundingBox(), size = page.viewportSize();
  expect(r.x >= 0 && r.y >= 0 && r.x + r.width <= size.width + 1 && r.y + r.height <= size.height + 1).toBe(true);
  await page.keyboard.press('Escape');
  await expect(card).toBeHidden();
  await expect(slip).toBeFocused();
});

test('essay-8 every link inside the site answers, and every hash is a place on its page', async ({ page, request }) => {
  test.setTimeout(120_000);
  for (const path of [`${HOME}?tier=static`, SOURCES, '/visual-essays/']) {
    await page.goto(path);
    const hrefs = await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')))]);
    for (const h of hrefs.filter((x) => /^#./.test(x))) expect(await page.locator(`[id="${h.slice(1)}"]`).count(), `${path} ${h}`).toBe(1);
    for (const h of new Set(hrefs.filter((x) => x.startsWith('/')).map((x) => x.split('#')[0]))) expect((await request.get(h)).status(), `${path} ${h}`).toBe(200);
  }
  // a slip's address lands on its claim
  await page.goto(`${SOURCES}#cross-surprise`.replace('#cross-surprise', ''));
  const last = await page.locator('main li[id]').last().getAttribute('id');
  await page.goto(`${SOURCES}#${last}`);
  await expect(page.locator(`[id="${last}"]`)).toBeInViewport();
});

test('essay-9 the bar\'s links reach every section by key, each heading takes the focus', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone\'s menu is opened by touch');
  test.setTimeout(180_000);
  await open(page);
  for (const id of SECTIONS.filter((s) => !['top', 'end'].includes(s))) {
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
  await go(page, 'xai', 0.8);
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
