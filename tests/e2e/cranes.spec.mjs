// The string of cranes (/cranes/, components/cranes/CranesView.astro, scripts/cranes/). Every test answers
// GET /api/cranes itself. Software WebGL is slow, so the scene is drawn at half a pixel per px and tests wait on
// [data-cranes], .is-up and the label, never on time. INVENTORY rows cranes-*.
import { test, expect } from './fixtures.mjs';
import { COPY } from '../../src/data/cranes.js';

test.use({ deviceScaleFactor: 0.5 });
test.setTimeout(120_000);
const SLOW = { timeout: 60_000 };
const A = 'why-im-starting-this', B = 'the-planted-lie';
const TWO = { total: 3, from: 1, cranes: [[1, A, '2026-12-22'], [2, B, '2026-12-23'], [3, A, '2026-12-23']] };

async function open(page, answer, { hash = '', own } = {}) {
  const asked = [];
  await page.route('**/api/cranes*', (r) => { asked.push(new URL(r.request().url()).search); return answer ? r.fulfill({ json: answer }) : r.fulfill({ status: 503, body: '' }); });
  if (own) await page.addInitScript((o) => localStorage.setItem('ao-cranes', JSON.stringify(o)), own);
  await page.goto(`/cranes/${hash}`);
  const el = page.locator('[data-cranes]'), scene = page.locator('.cranes-scene');
  await expect(el).not.toHaveAttribute('data-cranes', 'asking', SLOW);
  return { el, scene, tag: page.locator('.cranes-tag'), count: page.locator('.cranes-count'), asked: () => asked,
    up: () => expect(scene).toHaveClass(/is-up/, SLOW) };
}

test('cranes-1 the page counts the string, hangs it, asks once, and lists what was folded with a link to each', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const c = await open(page, TWO);
  await c.up();
  await expect(c.el).toHaveAttribute('data-cranes', 'hung');
  await expect(c.count).toHaveText(COPY.count(3)[0]);
  const rows = page.locator('.cranes-list li');
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toContainText('2 cranes');
  await expect(rows.first().locator('a')).toHaveAttribute('href', `/ledger/${A}/`);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(c.asked()).toEqual(['']);
  expect(errors).toEqual([]);
});

test('cranes-2 the arrow keys step through the cranes, say each one, and Enter opens its post', async ({ page }) => {
  const c = await open(page, TWO);
  await c.up();
  await c.scene.focus();
  await page.keyboard.press('ArrowRight');
  await expect(c.tag).toBeVisible();
  await expect(c.tag).toContainText('Crane 1, folded 22 Dec');
  await page.keyboard.press('ArrowRight');
  await expect(c.tag).toContainText('Crane 2, folded 23 Dec');
  await expect(page.locator('.cranes-heard')).toContainText('Crane 2');
  await page.keyboard.press('Escape');
  await expect(c.tag).toBeHidden();
  await page.keyboard.press('ArrowLeft');
  await expect(c.tag).toContainText('Crane 3');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`/ledger/${A}/$`), SLOW);
});

test('cranes-3 a fold\'s own link finds that reader\'s crane, one the answer has not caught up with too', async ({ page }) => {
  const c = await open(page, TWO, { hash: '#crane-4', own: { [B]: [4, '2026-12-23'] } });
  await c.up();
  await expect(c.count).toHaveText(COPY.count(4)[0]);
  await expect(c.tag).toContainText('Crane 4, folded 23 Dec by you');
  await expect(c.tag.locator('a')).toHaveAttribute('href', `/ledger/${B}/`);
});

test('cranes-4 an empty string says so and offers the first fold; an answer that fails says it cannot be reached', async ({ page }) => {
  const c = await open(page, { total: 0, from: 1, cranes: [] });
  await expect(c.count).toHaveText(COPY.count(0)[0]);
  await expect(page.locator('.cranes-first a')).toBeVisible();
  await page.unroute('**/api/cranes*');
  const lost = await open(page, null);
  await expect(lost.count).toHaveText(COPY.count(null)[0]);
  await expect(page.locator('.cranes-list')).toBeHidden();
});

test('cranes-5 without WebGL 2 the count and the list stand alone', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return kind === 'webgl2' ? null : get.call(this, kind, ...rest); };
  });
  const c = await open(page, TWO);
  await expect(c.scene).toHaveClass(/is-flat/, SLOW);
  await expect(c.scene.locator('canvas')).toBeHidden();
  await expect(c.count).toBeVisible();
  await expect(page.locator('.cranes-list li')).toHaveCount(2);
});

test('cranes-7 a crane on a finished string opens that string, which leads on to the one being filled', async ({ page }) => {
  const old = { total: 1002, from: 1, cranes: Array.from({ length: 1000 }, (_, i) => [i + 1, A, '2026-12-22']) };
  const c = await open(page, old, { hash: '#crane-57', own: { [A]: [57, '2026-12-22'], [B]: [1002, '2026-12-23'] } });
  await c.up();
  expect(c.asked()).toEqual(['?of=57']);
  await expect(c.count).toHaveText('All thousand are here. See the string being filled now');
  await expect(c.tag).toContainText('Crane 57, folded 22 Dec by you');
});

test('cranes-8 the whole label opens the post, and the string comes back when the browser takes its picture away', async ({ page }) => {
  const c = await open(page, TWO, { hash: '#crane-3' });
  await c.up();
  const gone = await c.scene.locator('canvas').evaluateHandle((n) => n.getContext('webgl2').getExtension('WEBGL_lose_context'));
  await gone.evaluate((g) => g.loseContext());
  await expect(c.scene).not.toHaveClass(/is-up/);
  await expect(c.tag).toBeHidden();
  await gone.evaluate((g) => g.restoreContext());
  await c.up();
  await expect(c.scene).not.toHaveClass(/is-flat/);
  await c.scene.focus();
  await page.keyboard.press('ArrowRight');
  await expect(c.tag).toBeVisible();
  const { x, y, width, height } = await c.tag.boundingBox();
  await page.mouse.click(x + width - 5, y + height - 5);
  await expect(page).toHaveURL(new RegExp(`/ledger/${A}/$`), SLOW);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('cranes-6 the string hangs still: no frame is asked for until the reader turns it', async ({ page }) => {
    await page.addInitScript(() => {
      const ask = window.requestAnimationFrame; window.__asked = 0;
      window.requestAnimationFrame = (f) => { window.__asked++; return ask.call(window, f); };
    });
    const c = await open(page, TWO);
    await c.up();
    await page.waitForTimeout(1500);
    const before = await page.evaluate(() => window.__asked);
    await page.waitForTimeout(1500);
    expect(await page.evaluate(() => window.__asked)).toBe(before);
  });
});
