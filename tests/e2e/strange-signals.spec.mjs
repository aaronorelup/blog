// The Barbapapa guide (public/labs/strange-signals/): its pages are painted into their HTML
// (scripts/tools/strange-signals-paint.mjs), then app.js takes them over.
import { test, expect } from './fixtures.mjs';

const GUIDE = '/labs/strange-signals/';
const FILM = `${GUIDE}films/666-058/`;

// app.js held back until the test lets it go: the page as a slow phone has it.
async function held(page) {
  let go;
  const gate = new Promise((r) => { go = r; });
  await page.route(/strange-signals\/app\.js/, async (route) => { await gate; await route.continue(); });
  return go;
}

test('guide-1 the page is there before its scripts, and stays where the reader is when they take over', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const go = await held(page);
  await page.goto(FILM, { waitUntil: 'commit' });
  await expect(page.locator('#main h1')).toHaveText('666');
  await expect(page.locator('#menu a').first()).toHaveText('About');
  const height = await page.evaluate(() => document.querySelector('#main').offsetHeight);
  await page.evaluate(() => scrollTo(0, 700));
  go();
  await expect(page.locator('#main > [data-painted]')).toHaveCount(0);
  expect(await page.evaluate(() => scrollY)).toBe(700);
  expect(Math.abs(await page.evaluate(() => document.querySelector('#main').offsetHeight) - height)).toBeLessThan(2);
  await page.locator('[data-cue]').nth(1).click();
  await expect(page).toHaveURL(/~t70$/);
  expect(errors).toEqual([]);
});

test('guide-2 the home page paints too; an address inside the guide opens its own view', async ({ page }) => {
  const go = await held(page);
  await page.goto(GUIDE, { waitUntil: 'commit' });
  await expect(page.locator('#broadcast-copy')).not.toBeEmpty();
  go();
  await page.locator('.tunebar button').nth(1).click();
  await expect(page.locator('.broadcast figcaption')).toContainText('Jai Ball');
  await page.goto('about:blank');
  await page.goto(`${GUIDE}#archive`);
  await expect(page.locator('#result-count')).toHaveText('1–12 of 109 videos');
  await expect(page.locator('.opening')).toHaveCount(0);
  await page.locator('#filters input[name=q]').fill('nengu');
  await expect(page.locator('#archive-list')).toContainText('Death-Crazed Hard Mode');
});

test('guide-3 a game comes when it is opened, and not before', async ({ page }) => {
  const asked = [];
  page.on('request', (r) => { if (r.url().includes('/cases.js')) asked.push(r.url()); });
  await page.goto(`${GUIDE}#experiments`);
  const open = page.getByRole('button', { name: 'Open game' });
  await expect(open).toBeVisible();
  expect(asked).toEqual([]);
  await open.click();
  await expect(page.locator('#experiments iframe')).toHaveAttribute('srcdoc', /doctype html/i);
  expect(asked).toHaveLength(1);
});
