// Fold this page (components/post/Crane.astro, scripts/crane/): the sheet at the end of a listed post folds into a
// crane and flies off, is counted once a reader and post, and leaves its creases. Every test answers /api/cranes
// itself. Software WebGL is slow, so tests wait on [data-crane] and never on time, and all but crane-2 draw at half
// a pixel per px, which keeps a fold near its real 13 s. INVENTORY rows crane-*.
import sharp from 'sharp';
import { test, expect } from './fixtures.mjs';
import { pagesWhere } from './helpers.mjs';
import { COPY } from '../../src/data/cranes.js';

const POST = '/ledger/why-im-starting-this/';   // listed, and short: its row and its foot are quick to reach
const SLUG = POST.split('/')[2];
const UNLISTED = '/ledger/storm-bell-pop-up/';
const LIVE_NOTEBOOK = '/ledger/teardown-lab/';
const SLOW = { timeout: 90_000 };
const PAPER = 30;   // variety() above this is paper
const MINE = /Yours is crane 12 of a thousand, folded 23 Dec\./;

test.setTimeout(240_000);

// The Worker's answer to a fold; gives back the body of every POST the page sent.
async function counting(page, status = 201) {
  const posts = [];
  await page.route('**/api/cranes', (r) => {
    if (r.request().method() !== 'POST') return r.fulfill({ status: 404, body: '' });
    posts.push(r.request().postDataJSON());
    return r.fulfill(status === 201 ? { status, json: { n: 12, day: '2026-12-23' } } : { status, body: '' });
  });
  return posts;
}
function uncaught(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

// The section and its parts inside `root` (the homepage's reader holds a copy of its own).
function crane(page, root = page.locator('body')) {
  const el = root.locator('[data-crane]');
  const is = (state) => expect(el).toHaveAttribute('data-crane', state, SLOW);
  return { el, is, press: el.locator('button'), note: el.locator('.crane-note'), link: el.locator('.crane-note a'),
    async near() { await el.scrollIntoViewIfNeeded(); await is('ready'); await el.locator('.crane-sheet').scrollIntoViewIfNeeded(); } };
}
async function atFoot(page, url = POST) {
  await page.goto(url);
  const c = crane(page);
  await c.near();
  return c;
}
const sky = (page) => page.locator('canvas.crane-sky');
// Every state the section passed through, in order.
const watchStates = (page) => page.addInitScript(() => {
  const seen = window.__craneStates = [];
  new MutationObserver((rs) => rs.forEach(({ target: { dataset } }) => { if (seen.at(-1) !== dataset.crane) seen.push(dataset.crane); }))
    .observe(document, { subtree: true, attributeFilter: ['data-crane'] });
});
const states = (page) => page.evaluate(() => window.__craneStates);
// How much the picture varies where the sheet is, as a reader sees it: about 90 with paper there, 13 with only its
// creases.
async function variety(page, c) {
  const { x, y, width, height } = await c.el.locator('.crane-sheet').boundingBox();
  const shot = await page.screenshot({ clip: { x, y, width, height } });
  return Math.max(...(await sharp(shot).stats()).channels.slice(0, 3).map((ch) => ch.stdev));
}
// The share of the sheet's own canvas that is painted: all of it before a fold, a crane's worth under reduced motion.
const painted = (c) => c.el.locator('.crane-sheet canvas').evaluate((n) => {
  const { data } = n.getContext('2d').getImageData(0, 0, n.width, n.height);
  let k = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 200) k++;
  return k / (n.width * n.height);
});
const holdsFocus = (c) => c.el.evaluate((el) => el.contains(document.activeElement));

test('crane-1 a listed post ends with the sheet; an unlisted post, the live notebook and a notes page do not', async ({ page }) => {
  await page.goto(POST);
  const c = crane(page);
  await expect(c.el).toHaveCount(1);
  await expect(c.el).toBeVisible();
  await expect(c.press).toHaveText(COPY.fold);
  await expect(c.note).toHaveText(COPY.about);
  for (const url of [UNLISTED, LIVE_NOTEBOOK, pagesWhere((p) => p.kind === 'notes')[0]]) {
    const html = (await (await page.request.get(url)).text()).replace(/<style[^>]*>[\s\S]*?<\/style>/g, '');   // the page carries its CSS, which names it
    expect(html, url).toContain('data-post-article');
    expect(html, url).not.toContain('data-crane');
  }
});

test('crane-2 a press folds the sheet, counts it once and leaves its creases', async ({ page }) => {
  await watchStates(page);
  const errors = uncaught(page);
  const posts = await counting(page);
  const c = await atFoot(page);
  await c.press.click();
  await c.is('folding');
  await expect(sky(page)).toHaveCount(1);
  expect(await variety(page, c)).toBeGreaterThan(PAPER);
  await c.is('folded');
  expect(await states(page)).toEqual(['ready', 'folding', 'folded']);
  expect(posts).toEqual([{ slug: SLUG }]);
  await expect(c.note).toHaveText(MINE);
  await expect(c.link).toHaveAttribute('href', '/cranes/#crane-12');
  await expect(c.press).toHaveText(COPY.again);
  await expect(sky(page)).toHaveCount(0);
  // the paper is gone and its creases are there: the square, the mountain folds and the valley folds
  await expect(c.el.locator('.crane-sheet canvas')).toHaveCSS('opacity', '0');
  await expect.poll(() => c.el.locator('svg').evaluate((s) => Number(getComputedStyle(s).opacity))).toBeGreaterThan(0.5);
  const drawn = await c.el.locator('svg path').evaluateAll((ps) => ps.map((p) => p.getTotalLength()));
  expect(drawn).toHaveLength(3);
  for (const length of drawn) expect(length).toBeGreaterThan(4);
  const creases = await variety(page, c);
  expect(creases).toBeGreaterThan(3);
  expect(creases).toBeLessThan(PAPER);
  expect(errors).toEqual([]);
});

test('crane-10 a crane that can\'t be loaded leaves the reader where they are, on the same page, without a sheet', async ({ page }) => {
  let lost = 0;
  await page.route('**/_astro/crane.*.js', (r) => { lost++; return r.abort(); });
  await page.goto('/ledger/the-planted-lie/');   // long enough that nothing is loaded at the top
  await page.evaluate(() => { window.__sameDocument = true; });
  const c = crane(page);
  await expect(c.el).toBeVisible();
  expect(lost).toBe(0);
  await c.el.evaluate((el) => el.scrollIntoView());
  await expect(c.el).toBeHidden();
  expect(lost).toBe(1);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.__sameDocument)).toBe(true);
});

test.describe('at half a pixel per px', () => {
  test.use({ deviceScaleFactor: 0.5 });

  test('crane-11 a browser that stores nothing still counts one crane, however often it folds', async ({ page }) => {
    await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const posts = await counting(page);
    const c = await atFoot(page);
    await c.press.click();
    await c.is('folded');
    await c.press.click();
    await c.is('folding');
    await expect(c.note).toHaveText(MINE, SLOW);
    expect(posts).toEqual([{ slug: SLUG }]);
  });

  test('crane-3 folding again, and after a reload, sends nothing more and keeps the number', async ({ page }) => {
    const posts = await counting(page);
    const c = await atFoot(page);
    await c.press.click();
    await c.is('folded');
    await expect(c.note).toHaveText(MINE);
    await c.press.click();
    await c.is('folding');
    await expect(c.note).toHaveText(MINE, SLOW);
    await page.reload();
    await c.near();
    await expect(c.note).toHaveText(MINE);
    await expect(c.press).toHaveText(COPY.again);
    await c.press.click();
    await c.is('folding');
    await expect(c.note).toHaveText(MINE, SLOW);
    await expect(c.link).toHaveAttribute('href', '/cranes/#crane-12');
    expect(posts).toEqual([{ slug: SLUG }]);
  });

  test('crane-4 when the count fails the sheet still folds, and the note gives no number', async ({ page }) => {
    const errors = uncaught(page);
    const posts = await counting(page, 503);
    const c = await atFoot(page);
    await c.press.click();
    await c.is('folding');
    await c.is('folded');
    await expect(c.note).toHaveText(COPY.lost.map((part) => part.text ?? part).join(''));
    await expect(c.note).not.toHaveText(/\d/);
    await expect(c.link).toHaveAttribute('href', '/cranes/');
    expect(posts).toEqual([{ slug: SLUG }]);
    expect(await page.evaluate(() => localStorage.getItem('ao-cranes'))).toBe(null);
    expect(errors).toEqual([]);
  });

  test('crane-5 under reduced motion the finished crane is there at once, with no flight, counted once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await watchStates(page);
    const posts = await counting(page);
    const c = await atFoot(page);
    await c.press.click();
    await c.is('still');
    expect(await states(page)).toEqual(['ready', 'still']);
    await expect(sky(page)).toHaveCount(0);
    await expect(c.note).toHaveText(MINE);
    const crane = await painted(c);
    expect(crane).toBeGreaterThan(0.05);
    expect(crane).toBeLessThan(0.8);
    await page.reload();
    await c.near();
    await c.press.click();
    await c.is('still');
    await expect(c.note).toHaveText(MINE);
    expect(posts).toEqual([{ slug: SLUG }]);
  });

  test('crane-6 the button folds from the keyboard and keeps the focus', async ({ page }) => {
    const posts = await counting(page);
    const c = await atFoot(page);
    await c.press.focus();
    await page.keyboard.press('Enter');
    await c.is('folding');
    const during = await holdsFocus(c);
    await c.is('folded');
    const after = await holdsFocus(c);
    expect(posts).toEqual([{ slug: SLUG }]);
    expect({ during, after }, 'the focus is in the section, not on <body>').toEqual({ during: true, after: true });
  });

  test('crane-7 in the homepage reader it folds over the panel, and leaving takes its canvas away', async ({ page }) => {
    const errors = uncaught(page);
    const posts = await counting(page);
    await page.goto('/?tier=low');
    await expect(page.locator('#stop-rail [data-goto]').first()).toBeVisible({ timeout: 20_000 });
    await page.evaluate(() => { window.__sameDocument = true; });
    const card = page.locator('section[data-wp]').filter({ has: page.locator('a[href="/ledger/"]') }).first();
    for (let k = 0; k < 6 && await card.evaluate((s) => s.inert); k++) {
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(3000);
    }
    const at = await card.locator('a[href="/ledger/"]').first().boundingBox();
    await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
    const panel = page.locator('#panel-screen');
    await expect(panel).toHaveAttribute('aria-hidden', 'false');
    const reader = page.locator('[data-panel-host] [data-post-article]');
    const c = crane(page, reader);
    const read = async () => {
      await panel.locator(`[data-panel-view="ledger"] [data-ledger-entry="${SLUG}"]`).first().click();
      await expect(reader).toHaveAttribute('data-slug', SLUG);
      await c.near();
    };
    // back to the ledger as it folds
    await read();
    await c.press.click();
    await c.is('folding');
    await expect(sky(page)).toHaveCount(1);
    expect(await variety(page, c)).toBeGreaterThan(PAPER);
    await reader.locator('[data-close-reader]').first().click();
    await expect(page).toHaveURL(/\/ledger\/$/);
    await expect(sky(page)).toHaveCount(0);
    // the crane was counted all the same; a whole fold, then the panel closed as the next one folds
    await read();
    await expect(c.note).toHaveText(MINE);
    await c.press.click();
    await c.is('folded');
    await expect(c.note).toHaveText(MINE);
    await expect(sky(page)).toHaveCount(0);
    await c.press.click();
    await c.is('folding');
    await expect(sky(page)).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(panel).toHaveAttribute('aria-hidden', 'true');
    await expect(sky(page)).toHaveCount(0);
    expect(posts).toEqual([{ slug: SLUG }]);
    expect(await page.evaluate(() => window.__sameDocument)).toBe(true);
    expect(errors).toEqual([]);
  });

  test.describe('390 px wide', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('crane-5b under reduced motion the crane is whole, even with part of the sheet off the window as it is pressed', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await counting(page);
      const crane = [];
      for (const off of [0, 0.5]) {   // the share of the sheet above the window's top edge
        const c = await atFoot(page);
        const sheet = c.el.locator('.crane-sheet');
        await sheet.evaluate((n, off) => {
          const r = n.getBoundingClientRect();
          if (off) n.closest('#panel-scroll').scrollTop += r.top + r.height * off;
        }, off);
        if (off) expect((await sheet.boundingBox()).y).toBeLessThan(0);
        await c.el.locator('.crane-label').click();
        await c.is('still');
        crane.push(await painted(c));
      }
      expect(crane[1] / crane[0], `share painted, whole and half off: ${crane}`).toBeGreaterThan(0.9);
    });

    test('crane-8 nothing scrolls sideways, from the flat sheet to the end of the flight', async ({ page }) => {
      await counting(page);
      const c = await atFoot(page);
      // the widest the page and its scroller get past the window, frame by frame
      await page.evaluate(() => {
        const boxes = [document.documentElement, document.body, document.querySelector('#panel-scroll')];
        window.__over = 0;
        const look = () => { window.__over = Math.max(window.__over, ...boxes.map((b) => b.scrollWidth - b.clientWidth)); requestAnimationFrame(look); };
        look();
      });
      const sheet = await c.el.locator('.crane-sheet').boundingBox();
      expect(sheet.x).toBeGreaterThanOrEqual(0);
      expect(sheet.x + sheet.width).toBeLessThanOrEqual(390);
      await c.press.click();
      await c.is('folding');
      await c.is('folded');
      await expect(c.note).toHaveText(MINE);
      expect(await page.evaluate(() => window.__over)).toBe(0);
    });

    test('crane-9 what follows the sheet stays where it is as the note empties for the fold', async ({ page }) => {
      await counting(page);
      const c = await atFoot(page);
      const height = () => c.el.evaluate((el) => Math.round(el.getBoundingClientRect().height));
      const before = await height();
      await c.press.click();
      await c.is('folding');
      expect(await height()).toBe(before);
    });
  });
});
