// The music library works with an empty cache and never starts the secret tape deck.
import { test, expect } from './fixtures.mjs';

test('music-1 · a tab on every panel, no eager streams and a direct path to all six DJ sets', async ({ page }) => {
  const requests = [];
  page.on('request', r => { if (/\.(mp3|mp4)$/.test(r.url())) requests.push(r.url()); });
  await page.goto('/about/');
  await page.evaluate(() => sessionStorage.setItem('ao:tape:v1', '{"i":1,"play":true}'));
  await page.locator('[data-nav=music]').click();
  await expect(page).toHaveURL(/\/music\/$/);
  await expect(page.locator('.mu-play').first()).toHaveRole('button');
  await expect(page.locator('.mu-player')).toBeHidden();
  await expect(page.locator('#tea-tape')).toHaveCount(0);
  await expect(page.locator('#night .mu-play')).toHaveCount(9);
  await expect(page.locator('.mu-top a[href="#gallery"]')).toBeVisible();
  await expect(page.locator('#gallery .mu-play')).toHaveCount(3);
  await expect(page.locator('#tapes .mu-play')).toHaveCount(4);
  await expect(page.locator('#films .mu-art')).toHaveCount(12);
  await expect(page.locator('#normal-wear')).toHaveAttribute('href', '/music/normal-wear/');
  await expect(page.locator('#songs .mu-play[href="/media/music/normal-wear/normal-wear.mp3"]')).toHaveCount(1);
  await expect(page.locator('#race .mu-play')).toHaveCount(21);
  await expect(page.locator('#music-box .mu-play')).toHaveAttribute('href', '/media/three-ai-experiments/fable-training-run.mp3');
  await expect(page.locator('#music-box h3 a').last()).toHaveAttribute('href', '/labs/quiet-hour/');
  await expect(page.locator('.mu-feature .mu-more')).toHaveAttribute('href','/labs/keep-warm/');
  await expect(page.locator('.mu-feature .mu-play')).toHaveAttribute('href','/media/music/keep-warm.mp3');
  await expect(page.locator('.mu-actions .mu-more').nth(1)).toHaveAttribute('href','/labs/hold-that-floor/');
  await expect(page.locator('.mu-actions .mu-more').nth(2)).toHaveAttribute('href','/labs/please-take-a-number/');
  await expect(page.locator('.mu-actions .mu-more').nth(3)).toHaveAttribute('href','/labs/bless-you-in-advance/');
  await expect(page.locator('.mu-actions .mu-more').nth(4)).toHaveAttribute('href','/labs/the-professional-audience/');
  await expect(page.locator('.mu-actions .mu-more').last()).toHaveAttribute('href','/labs/all-six-lines/');
  expect(requests).toEqual([]);
});

test('music-2 · Space activates the focused ticket control without starting the set', async ({ page }) => {
  await page.route('**/the-professional-audience.mp3', route => route.abort());
  await page.goto('/labs/the-professional-audience/');
  await expect(page.locator('#list .track')).toHaveCount(10);
  await page.locator('#flip').press('Space');
  await expect(page.locator('#liner')).toBeVisible();
  await page.locator('#clap').press('Space');
  await expect(page.locator('#yen')).toHaveText('0001');
  await expect(page.locator('audio')).toHaveJSProperty('paused', true);
});

test('music-3 · the poster starts the selected animatic on the first click', async ({ page }) => {
  const requests = [];
  await page.route('**/*.mp4', route => {
    requests.push(new URL(route.request().url()).pathname);
    return route.abort();
  });
  await page.goto('/music/shift-animatic/');
  await expect(page.locator('video')).toHaveAttribute('preload', 'none');
  expect(requests).toEqual([]);
  await page.getByRole('button', { name: 'Play The first dive' }).click();
  await expect.poll(() => requests[0]).toBe('/media/still-on-shift/previs.mp4');
});

test('music-4 · the counter waits to play and keeps sung lines private until requested', async ({ page }) => {
  const requests = [];
  page.on('request', r => { if (r.url().endsWith('please-take-a-number.mp3')) requests.push(r.url()); });
  await page.goto('/labs/please-take-a-number/');
  await expect(page.locator('#tracks button')).toHaveCount(10);
  await expect(page.locator('#words')).toBeHidden();
  await expect(page.locator('#rows button')).toHaveCount(0);
  await page.locator('#sub').press('Space');
  await expect(page.locator('#rows button')).toHaveCount(30);
  await expect(page.locator('#words')).toBeVisible();
  await page.locator('#sub').press('Space');
  await expect(page.locator('#ledger')).toBeHidden();
  await expect(page.locator('#audio')).toHaveJSProperty('paused', true);
  expect(requests).toEqual([]);
});

test('music-5 · the elevator opens quietly and cues the selected movement', async ({ page, browserName }) => {
  const requested = [];
  await page.route('**/hold-that-floor.mp3', route => {
    requested.push(route.request().url());
    return route.abort();
  });
  await page.goto('/labs/hold-that-floor/');
  await expect(page.locator('#audio')).toHaveJSProperty('paused', true);
  await expect(page.locator('#deck li button')).toHaveCount(10);
  await expect(page.locator('.jacket')).toHaveJSProperty('complete', true);
  await expect.poll(() => page.locator('.jacket').evaluate(i => i.naturalWidth)).toBeGreaterThan(0);
  expect(requested).toEqual([]);
  // WebKit on Windows may pass media straight to the OS, outside page.route.
  await page.locator('#audio').evaluate(a => {
    a.addEventListener('play', () => { a.dataset.started = a.getAttribute('src'); }, {once:true});
  });
  await page.locator('#deck li button').nth(7).click();
  await expect(page.locator('#indicator')).toHaveText('Floor 08');
  await expect(page.locator('#elapsed')).toHaveText('14:00');
  await expect(page.locator('#audio')).toHaveAttribute('data-started', '/media/music/hold-that-floor.mp3');
  if (browserName !== 'webkit' || process.platform !== 'win32') {
    await expect.poll(() => requested.length).toBeGreaterThan(0);
  }
});

test('music-6 · the kitchen waits for the button and keeps sung lines private until revealed', async ({ page, browserName }) => {
  const requested = [];
  await page.route('**/keep-warm.mp3', route => {
    requested.push(route.request().url());
    return route.abort();
  });
  await page.goto('/labs/keep-warm/');
  await expect(page.locator('#a')).toHaveJSProperty('paused', true);
  await expect(page.locator('.tracks button')).toHaveCount(10);
  await expect(page.locator('.l .en').first()).toBeHidden();
  expect(requested).toEqual([]);
  // WebKit on Windows may pass media straight to the OS, outside page.route.
  await page.locator('#a').evaluate(a => {
    a.addEventListener('play', () => { a.dataset.started = a.getAttribute('src'); }, {once:true});
  });
  await page.locator('.tracks button').nth(6).click();
  await expect(page.locator('#a')).toHaveAttribute('data-started', '/media/music/keep-warm.mp3');
  if (browserName !== 'webkit' || process.platform !== 'win32') {
    await expect.poll(() => requested.length).toBeGreaterThan(0);
  }
});
