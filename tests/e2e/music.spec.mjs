// The music library works with an empty cache and never starts the secret tape deck.
import { test, expect } from './fixtures.mjs';

test('music-1 · a tab on every panel, no eager streams and a direct path to both DJ sets', async ({ page }) => {
  const requests = [];
  page.on('request', r => { if (/\.(mp3|mp4)$|joy\/tape\.js/.test(r.url())) requests.push(r.url()); });
  await page.goto('/about/');
  await page.evaluate(() => sessionStorage.setItem('ao:tape:v1', '{"i":1,"play":true}'));
  await page.locator('[data-nav=music]').click();
  await expect(page).toHaveURL(/\/music\/$/);
  await expect(page.locator('.mu-play').first()).toHaveRole('button');
  await expect(page.locator('.mu-player')).toBeHidden();
  await expect(page.locator('#tapes .mu-play')).toHaveCount(4);
  await expect(page.locator('#films .mu-art')).toHaveCount(11);
  await expect(page.locator('.mu-actions .mu-more').first()).toHaveAttribute('href','/labs/the-professional-audience/');
  await expect(page.locator('.mu-actions .mu-more').last()).toHaveAttribute('href','/labs/all-six-lines/');
  expect(requests).toEqual([]);
});
