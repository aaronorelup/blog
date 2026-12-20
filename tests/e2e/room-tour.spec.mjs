import { expect, test } from './fixtures.mjs';

const url = '/tea-room/';

test('A new visitor can reach a show, choose a room and play a song', async ({ page }) => {
  await page.goto(url);
  await expect(page.getByRole('heading', { name: 'The Tea Room' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollHeight / innerHeight)).toBeLessThan(21);
  await page.getByRole('link', { name: 'Step inside' }).click();
  await expect(page.locator('#tv')).toHaveClass(/active/);
  await page.locator('#episodes button').nth(1).click();
  await expect(page.locator('#ep-story')).toContainText('Moon');
  await expect(page.locator('#watch')).toContainText('Watch episode');
  await page.locator('#episodes button').last().click();
  await page.locator('#watch').click();
  await expect(page.locator('#viewer img')).toHaveAttribute('alt', 'The Small One');
  await page.keyboard.press('Escape');
  await page.locator('#mast [data-rooms]').click();
  await page.locator('#directory [href="#music"]').click();
  await page.locator('#listen').click();
  await expect.poll(() => page.locator('audio').evaluate(a => a.currentTime)).toBeGreaterThan(0);
  await page.locator('#next').click();
  await expect(page.locator('#film')).toHaveClass(/active/);
  expect(await page.locator('audio').evaluate(a => a.paused)).toBe(true);
});

test('The sky opens a picture, keeps the chosen spot and offers the full gallery', async ({ page }) => {
  await page.goto(url + '#sky');
  const sky = page.locator('#constellation button');
  await expect(sky).toHaveCount(20);
  await sky.first().click();
  const picture = page.locator('#inside img');
  const first = await picture.getAttribute('src');
  await page.keyboard.press('ArrowRight');
  await expect(picture).not.toHaveAttribute('src', first);
  await page.locator('#all-art').click();
  expect(await page.locator('#inside [data-art]').count()).toBeGreaterThan(20);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#sky$/);
  await expect(sky.first()).toBeVisible();
});

test('The basement has selectable projects and a way back without scrolling', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(url + '#projects');
  await page.locator('#drawers button').filter({ hasText: 'Tools' }).click();
  await page.locator('#samples button').filter({ hasText: 'Wordhord' }).click();
  await expect(page.locator('#sample a')).toHaveAttribute('href', 'https://github.com/aaronorelup/wordhord');
  await page.keyboard.press('End');
  await expect(page.locator('#about')).toHaveClass(/active/);
  await page.locator('#next').click();
  await expect(page.locator('#home')).toHaveClass(/active/);
});

test('The book and the house support keyboard steps and chapter links', async ({ page }) => {
  await page.goto(url + '#learning');
  await expect(page.locator('#learning')).toHaveClass(/painted|unavailable/);
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/#learning-2$/);
  await page.locator('#mast [data-rooms]').click();
  await page.locator('#directory [href="#site"]').click();
  await page.locator('#steps button').last().click();
  await expect(page).toHaveURL(/#site-3$/);
  await expect(page.locator('#site')).toHaveClass(/painted|unavailable/);
  if (await page.locator('#site.painted').count()) {
    await page.locator('a.st-chip[href="#projects"]').click();
    await expect(page.locator('#projects')).toHaveClass(/active/);
  }
});
