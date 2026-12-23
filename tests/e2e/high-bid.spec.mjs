// High Bid draws itself from its own cue file. The controls must work with the picture, without it, and beside the
// site's cassette.
import { test, expect } from './fixtures.mjs';

const path = '/labs/strange-signals/play/10/';
const time = page => page.evaluate(() => document.querySelector('#song').currentTime);

test('high-bid · plays, seeks, pauses and starts again', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(path);
  await expect(page.locator('html')).toHaveClass(/ready|plain/, { timeout: 30_000 });
  await page.locator('#go').click();
  await expect(page.locator('#go')).toHaveAttribute('aria-label', 'Pause');
  await expect.poll(() => time(page)).toBeGreaterThan(0.2);
  await page.locator('#seek').evaluate(el => { el.value = 60; el.dispatchEvent(new Event('input')); el.dispatchEvent(new Event('change')); });
  await expect.poll(() => time(page)).toBeGreaterThan(59);
  await page.locator('#go').click();
  await expect(page.locator('#go')).toHaveAttribute('aria-label', 'Play');
  await page.locator('#again').click();
  await expect.poll(() => time(page)).toBeLessThan(20);
  expect(errors).toEqual([]);
});

test('high-bid · gives way to the cassette', async ({ page }) => {
  await page.goto(path);
  await expect(page.locator('html')).toHaveClass(/ready|plain/, { timeout: 30_000 });
  await page.evaluate(() => { window.paused = 0; document.addEventListener('ao-tape-pause', () => window.paused++); });
  await page.locator('#go').click();
  await expect.poll(() => page.evaluate(() => window.paused)).toBeGreaterThan(0);
  await page.evaluate(() => document.dispatchEvent(new Event('ao-tape-play')));
  await expect(page.locator('#go')).toHaveAttribute('aria-label', 'Play');
});
