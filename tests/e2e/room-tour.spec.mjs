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
  await expect(page.locator('#episodes button')).toHaveCount(5);
  await page.locator('#episodes button').nth(2).click();
  await expect(page.locator('#ep-title')).toHaveText('Sorry');
  await expect(page.locator('#making')).toHaveAttribute('href', 'https://www.youtube.com/watch?v=L65w-qpeqtM');
  await page.locator('#episodes button').last().click();
  await page.locator('#watch').click();
  await expect(page.locator('#viewer img')).toHaveAttribute('alt', 'Touch Move');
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
  await expect(sky).toHaveCount(45);
  await sky.first().click();
  const picture = page.locator('#inside img');
  const first = await picture.getAttribute('src');
  await page.keyboard.press('ArrowRight');
  await expect(picture).not.toHaveAttribute('src', first);
  await page.locator('#all-art').click();
  expect(await page.locator('#inside [data-art]').count()).toBeGreaterThan(45);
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
  await expect(page).toHaveURL(new URL('/',page.url()).href);
});

test('The book and the house support keyboard steps and chapter links', async ({ page }) => {
  await page.goto(url + '#learning');
  await expect(page.locator('#learning')).toHaveClass(/painted|unavailable/);
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/#learning-2$/, { timeout: 25_000 });
  await page.locator('#mast [data-rooms]').click();
  await page.locator('#directory [href="#site"]').click();
  await expect(page.locator('#site')).toHaveClass(/active/, { timeout: 25_000 });
  await expect(page.locator('#site-post')).toHaveAttribute('href', '/ledger/what-my-website-runs-on/');
  await page.locator('#steps button').last().click();
  await expect(page).toHaveURL(/#site-3$/, { timeout: 25_000 });
  await expect(page.locator('#site-extra')).toHaveAttribute('href', '/stats/');
  await expect(page.locator('html')).not.toHaveClass(/travelling/, { timeout: 25_000 });
  await expect(page.locator('#site')).toHaveClass(/painted|unavailable/);
  if (await page.locator('#site.painted').count()) {
    await page.locator('a.st-chip[href="#projects"]').click();
    await expect(page.locator('#projects')).toHaveClass(/active/, { timeout: 30_000 });
  }
});

test('A burst of wheel input starts one glide, with no initial document jump', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Desktop wheel input');
  await page.goto(url);
  await expect(page.locator('#home')).toHaveClass(/active/);
  await page.mouse.move(740, 440);
  await page.mouse.wheel(0, 8);
  await page.mouse.wheel(0, 600);
  await expect(page.locator('html')).toHaveClass(/travelling/);
  await page.mouse.wheel(0, 500);
  await page.mouse.wheel(0, 500);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator('#tv')).toHaveClass(/active/, { timeout: 20_000 });
  await expect(page.locator('html')).not.toHaveClass(/travelling/);
  await expect(page).toHaveURL(/#tv$/);
});

test('Megabonk stays on the lobby image and loads neither movie', async ({ page }) => {
  const movies = [];
  page.on('request', request => {
    if (/megabonk-.*\.mp4/.test(request.url())) movies.push(request.url());
  });
  await page.goto(url + '#games-2');
  await expect(page.locator('#games .gm-bonk-still').first()).toHaveAttribute('src', /bonk-lobby\.webp/);
  await expect(page.locator('#games')).toHaveClass(/painted/);
  expect(movies).toEqual([]);
});
