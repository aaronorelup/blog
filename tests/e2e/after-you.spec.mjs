// After You draws itself from the recording's cue file. The brass panel must work by mouse and keyboard, and the page
// must give way to the site's cassette.
import { test, expect } from './fixtures.mjs';

const path = '/labs/strange-signals/play/12/';
const time = page => page.evaluate(() => document.querySelector('audio').currentTime);

test('after-you · rides, changes floor, holds and starts again', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(path);
  await expect(page.locator('#lift')).toBeVisible({ timeout: 30_000 });
  await page.locator('#play').click();
  await expect(page.locator('#play')).toHaveAttribute('aria-label', 'Hold the elevator');
  await expect.poll(() => time(page)).toBeGreaterThan(0.2);
  await page.keyboard.press('5');
  await expect.poll(() => time(page)).toBeGreaterThan(20);
  await page.keyboard.press('Space');
  await expect(page.locator('#play')).toHaveAttribute('aria-label', 'Ride');
  await page.keyboard.press('Home');
  await expect.poll(() => time(page)).toBeLessThan(5);
  expect(errors).toEqual([]);
});

test('after-you · gives way to the cassette', async ({ page }) => {
  await page.goto(path);
  await expect(page.locator('#lift')).toBeVisible({ timeout: 30_000 });
  await page.evaluate(() => { window.paused = 0; document.addEventListener('ao-tape-pause', () => window.paused++); });
  await page.locator('#play').click();
  await expect.poll(() => page.evaluate(() => window.paused)).toBeGreaterThan(0);
  await page.evaluate(() => document.dispatchEvent(new Event('ao-tape-play')));
  await expect(page.locator('#play')).toHaveAttribute('aria-label', 'Ride');
});
