// The Christmas look (src/data/season.js, lib/season.js, styles/season.css, scripts/home/scene/xmas/), with the page's
// clock pinned inside and outside the season: in season a page is marked and gets the card snow, and nothing on it
// moves; ?christmas= previews it or puts it away for the rest of the tab; the homepage's garden gets its winter, and
// without the look it is the garden as ever; out of season nothing of it loads. With the switch on 'preview' the
// in-season tests ask with ?christmas=on, as Aaron does. A build made after the season, or with the switch off, ships
// none of it, and then every test here is skipped. INVENTORY season-*.
import { test, expect } from './fixtures.mjs';
import { CHRISTMAS } from '../../src/data/season.js';

// The season's own days, at noon on the page's clock: its first day, and the day after its last.
const noon = (iso, days = 0) => new Date(new Date(`${iso}T12:00:00`).getTime() + days * 864e5);
const IN = noon(CHRISTMAS.from);
const AFTER = noon(CHRISTMAS.until, 1);
const ask = (url) => (CHRISTMAS.switch === 'preview' ? `${url}?christmas=on` : url);
const shipped = async (page) => (await (await page.request.get('/ledger/')).text()).includes("h.dataset.season='christmas'");

const marked = (page) => page.evaluate(() => ({
  season: document.documentElement.dataset.season ?? null,
  sheet: [...document.querySelectorAll('link[rel="stylesheet"]')].some((l) => /season/.test(l.href)),
}));

async function at(page, when, url) {
  await page.clock.setFixedTime(when);
  await page.goto(url);
}

// The scene, or null when this browser got the flat page (no WebGL, too slow): then there is no garden to check.
async function scene(page) {
  const ready = await page.waitForFunction(() => (window.__homeScene?.reg ? 'scene'
    : document.documentElement.classList.contains('home-flat') ? 'flat' : null), null, { timeout: 30_000 });
  return (await ready.jsonValue()) === 'scene';
}

test.beforeEach(async ({ page }) => {
  test.skip(!(await shipped(page)), 'this build ships no Christmas look (after the season, or the switch is off)');
});

test('season-1 in season a page is marked and gets the card snow, and nothing on it moves', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await at(page, IN, ask('/ledger/'));
  await expect.poll(() => marked(page)).toEqual({ season: 'christmas', sheet: true });
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0);
  expect(errors).toEqual([]);
});

test('season-2 ?christmas=on previews the look for the rest of the tab, and ?christmas=off puts it away the same way', async ({ page }) => {
  await at(page, AFTER, '/about/?christmas=on');
  expect((await marked(page)).season).toBe('christmas');
  await page.goto('/projects/');
  expect((await marked(page)).season).toBe('christmas');
  await page.goto('/projects/?christmas=off');
  expect(await marked(page)).toEqual({ season: null, sheet: false });
  await page.clock.setFixedTime(IN);
  await page.goto('/ledger/');
  expect((await marked(page)).season).toBe(null);
});

test('season-3 the homepage builds its garden with the winter, and without the look as it always was', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await at(page, IN, ask('/'));
  test.skip(!(await scene(page)), 'no scene in this browser: the flat page has no garden');
  expect(await page.evaluate(() => window.__homeScene.winter)).toBe(true);
  await page.goto('/?christmas=off');
  expect(await scene(page)).toBe(true);
  expect(await page.evaluate(() => window.__homeScene.winter)).toBe(false);
  expect(errors).toEqual([]);
});

test('season-4 out of season, or on preview without ?christmas=on, nothing of the look loads: no mark, no stylesheet, no winter', async ({ page }) => {
  test.skip(CHRISTMAS.switch === 'on', "switched 'on': every day is in season");
  const asked = [];
  page.on('request', (r) => { if (/\/_astro\/(season|winter)\./.test(r.url())) asked.push(r.url()); });
  // on preview the season's own first day, the harder case: a visitor who never asked sees none of it
  await at(page, CHRISTMAS.switch === 'preview' ? IN : AFTER, '/');
  expect(await marked(page)).toEqual({ season: null, sheet: false });
  if (await scene(page)) expect(await page.evaluate(() => window.__homeScene.winter)).toBe(false);
  expect(asked).toEqual([]);
});
