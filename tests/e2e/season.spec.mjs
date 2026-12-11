// The Christmas look (src/data/season.js, lib/season.js, styles/season.css, scripts/season.js), with the page's clock
// pinned inside and outside the season: it is on by date with the visitor's snowflake beside the day/night switch, a
// press puts it away and the choice outlives a reload, ?christmas= overrides both, the homepage's garden snows over
// and blossoms again, /tea/ keeps the snowflake clear of its strip, and out of season nothing of it loads. A build
// made after the season ships none of it (seasonShips), and then every test here is skipped. INVENTORY season-*.
import { test, expect } from './fixtures.mjs';
import { CHRISTMAS } from '../../src/data/season.js';

// The season's own days, at noon on the page's clock: its first day, and the day after its last.
const noon = (iso, days = 0) => new Date(new Date(`${iso}T12:00:00`).getTime() + days * 864e5);
const IN = noon(CHRISTMAS.from);
const AFTER = noon(CHRISTMAS.until, 1);
const KEY = `season-${CHRISTMAS.id}`;
const ID = CHRISTMAS.id;
const shipped = async (page) => (await (await page.request.get('/ledger/')).text()).includes(`"i":"${ID}"`);

const look = (page) => page.evaluate(() => ({
  season: document.documentElement.dataset.season ?? null,
  offer: document.documentElement.dataset.seasonOffer ?? null,
  lights: getComputedStyle(document.documentElement, '::before').backgroundImage !== 'none',
}));
const box = (loc) => loc.evaluate((n) => { const r = n.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; });
const apart = (a, b) => a.r <= b.l || b.r <= a.l || a.b <= b.t || b.b <= a.t;

async function at(page, when, url) {
  await page.clock.setFixedTime(when);
  await page.goto(url);
}

test.beforeEach(async ({ page }) => {
  test.skip(!(await shipped(page)), 'this build ships no Christmas look (after the season, or the switch is off)');
});

test('season-1 in season a page carries the look, and the snowflake follows the day/night switch, clear of the nav', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await at(page, IN, '/ledger/');
  await expect.poll(() => look(page)).toEqual({ season: 'christmas', offer: ID, lights: true });
  const flake = page.locator('#season-toggle');
  await expect(flake).toHaveAttribute('aria-pressed', 'true');
  await expect(flake).toHaveAccessibleName('Christmas decorations');
  expect(await page.evaluate(() => document.getElementById('mode-toggle').nextElementSibling?.id)).toBe('season-toggle');
  const mine = await box(flake);
  expect(apart(mine, await box(page.locator('#mode-toggle')))).toBe(true);
  for (const link of await page.locator('.pc-navs a').all()) expect(apart(mine, await box(link))).toBe(true);
  expect(errors).toEqual([]);
});

test('season-2 a press puts the look away, the choice outlives a reload, and a second press brings it back', async ({ page }) => {
  await at(page, IN, '/projects/');
  const flake = page.locator('#season-toggle');
  await flake.press('Enter');
  await expect(flake).toHaveAttribute('aria-pressed', 'false');
  expect(await look(page)).toEqual({ season: null, offer: ID, lights: false });
  expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBe('off');
  await page.reload();
  await expect(page.locator('#season-toggle')).toHaveAttribute('aria-pressed', 'false');
  expect((await look(page)).season).toBe(null);
  await page.locator('#season-toggle').click();
  await expect.poll(() => look(page)).toEqual({ season: 'christmas', offer: ID, lights: true });
  expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBe('on');
});

test('season-3 ?christmas=off and ?christmas=on win over the stored choice and the date', async ({ page }) => {
  await at(page, IN, '/about/');
  await page.evaluate((k) => localStorage.setItem(k, 'on'), KEY);
  await page.goto('/about/?christmas=off');
  expect((await look(page)).season).toBe(null);
  await page.evaluate((k) => localStorage.setItem(k, 'off'), KEY);
  await page.goto('/about/?christmas=on');
  await expect.poll(() => look(page)).toEqual({ season: 'christmas', offer: ID, lights: true });
  await page.clock.setFixedTime(AFTER);
  await page.goto('/about/?christmas=on');
  await expect.poll(async () => (await look(page)).season).toBe('christmas');
});

test('season-4 on the homepage the snowflake (Space too) snows the garden over and lets it blossom again', async ({ page }) => {
  await at(page, IN, '/');
  // The garden is the scene's: a browser that gets the flat page instead (no WebGL, too slow) has none to repaint.
  const ready = await page.waitForFunction(() => (window.__homeScene?.reg ? 'scene'
    : document.documentElement.classList.contains('home-flat') ? 'flat' : null), null, { timeout: 20_000 });
  test.skip(await ready.jsonValue() === 'flat', 'no scene in this browser: the flat page has no garden');
  const grass = () => page.evaluate(() => window.__homeScene.reg.find((r) => r.key === 'grass').mat.color.getHex());
  const snowy = await grass();
  // Space presses it here too, though the camera takes Space everywhere else on the page.
  const stop = await page.evaluate(() => window.__homeScene.stopIdx);
  await page.locator('#season-toggle').focus();
  await page.keyboard.press(' ');
  await expect.poll(grass).not.toBe(snowy);
  expect(await page.evaluate(() => window.__homeScene.stopIdx)).toBe(stop);
  await page.locator('#season-toggle').click();
  await expect.poll(grass).toBe(snowy);
});

test('season-5 /tea/ keeps the snowflake beside its switch at the rail\'s foot, and clear of the strip under 1024', async ({ page, isMobile }) => {
  if (!isMobile) await page.setViewportSize({ width: 1440, height: 900 });
  await at(page, IN, '/tea/');
  const flake = page.locator('#season-toggle');
  await expect(flake).toBeVisible();
  expect(apart(await box(flake), await box(page.locator('#mode-toggle')))).toBe(true);
  if (!isMobile) await page.setViewportSize({ width: 390, height: 844 });
  const strip = await box(page.locator('.tea-rail'));
  await expect.poll(async () => apart(await box(flake), strip)).toBe(true);
});

test('season-6 out of season nothing of the look loads: no mark, no stylesheet, no script, no snowflake', async ({ page }) => {
  test.skip(CHRISTMAS.switch !== 'auto', "switched 'on', every day is in season");
  const asked = [];
  page.on('request', (r) => { if (/\/_astro\/season\./.test(r.url())) asked.push(r.url()); });
  await at(page, AFTER, '/ledger/');
  expect(await look(page)).toEqual({ season: null, offer: null, lights: false });
  await expect(page.locator('#season-toggle')).toHaveCount(0);
  expect(asked).toEqual([]);
});
