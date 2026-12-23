// The music library works with an empty cache and never starts the secret tape deck.
import fs from 'node:fs';
import { test, expect } from './fixtures.mjs';

const music = JSON.parse(fs.readFileSync(new URL('../../src/data/music.json', import.meta.url), 'utf8'));

test('music-1 · a tab on every panel, no eager streams and a direct path to every DJ set', async ({ page }) => {
  const requests = [];
  page.on('request', r => { if (/\.(mp3|mp4)$/.test(r.url())) requests.push(r.url()); });
  await page.goto('/about/');
  await page.evaluate(() => sessionStorage.setItem('ao:tape:v1', '{"i":1,"play":true}'));
  await page.locator('[data-nav=music]').click();
  await expect(page).toHaveURL(/\/music\/$/);
  await expect(page.locator('.mu-play').first()).toHaveRole('button');
  await expect(page.locator('.mu-player')).toBeHidden();
  await expect(page.locator('#tea-tape')).toHaveCount(0);
  await expect(page.locator('#night .mu-play')).toHaveCount(music.night.length);
  await expect(page.locator('.mu-top a[href="#gallery"]')).toBeVisible();
  await expect(page.locator('#gallery .mu-play')).toHaveCount(music.gallery.length);
  await expect(page.locator('#tapes .mu-play')).toHaveCount(music.tapes.length);
  await expect(page.locator('#films .mu-art')).toHaveCount(music.films.length);
  await expect(page.locator('#normal-wear')).toHaveAttribute('href', '/music/normal-wear/');
  await expect(page.locator('#songs .mu-play[href="/media/music/normal-wear/normal-wear.mp3"]')).toHaveCount(1);
  await expect(page.locator('#race .mu-play')).toHaveCount(music.racer.length);
  await expect(page.locator('#music-box .mu-play')).toHaveAttribute('href', '/media/three-ai-experiments/fable-training-run.mp3');
  await expect(page.locator('#music-box h3 a').last()).toHaveAttribute('href', '/labs/quiet-hour/');
  await expect(page.locator('#sets .mu-actions .mu-more')).toHaveCount(music.sets.length);
  for (const [i, set] of music.sets.entries()) {
    await expect(page.locator('#sets .mu-actions .mu-more').nth(i)).toHaveAttribute('href', set.page);
    await expect(page.locator('#sets .mu-actions .mu-play').nth(i)).toHaveAttribute('href', set.audio);
  }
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

test('music-15 · the drawer waits to play, fills as the record goes and empties going back', async ({ page }) => {
  const requested = [];
  await page.route(/\/media\/music\/leave-it-in/, route => {
    requested.push(route.request().url());
    return route.abort();
  });
  await page.goto('/labs/leave-it-in/');
  const tracks = page.locator('#tracks button'), pads = page.locator('#pads button:visible'), pull = page.locator('#pull');
  await expect(tracks).toHaveCount(10);
  await expect(page.locator('#audio')).toHaveJSProperty('paused', true);
  await expect(pull).toHaveAttribute('aria-expanded', 'false');
  expect(requested).toEqual([]);
  // The times come from the page's own score, which is rewritten whenever the record is mixed again.
  const at = await page.evaluate(() => [0, 8].map(i => {
    const { start, title } = SCORE.tracks[i];
    return { title, pads: SCORE.drawer.filter(d => d.from <= start).length };
  }));
  expect(at[1].pads).toBeGreaterThan(at[0].pads);
  await tracks.nth(8).click();
  await expect(tracks.nth(8)).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('#title')).toHaveText(at[1].title);
  await pull.click();
  await expect(pull).toHaveAttribute('aria-expanded', 'true');
  await expect(pads).toHaveCount(at[1].pads);
  const said = await page.locator('#said li:visible').count();
  await expect.poll(() => requested.length).toBeGreaterThan(0);
  await tracks.first().click();
  await expect(pads).toHaveCount(at[0].pads);
  await expect.poll(() => page.locator('#said li:visible').count()).toBeLessThan(said);
});

test('music-16 · the baths stay quiet until asked, and the words stay folded away', async ({ page, browserName }) => {
  const requested = [];
  await page.route('**/somebodys-lost-a-dog.mp3', route => {
    requested.push(route.request().url());
    return route.abort();
  });
  await page.goto('/labs/somebodys-lost-a-dog/');
  await expect(page.locator('#a')).toHaveJSProperty('paused', true);
  await expect(page.locator('#marks button')).toHaveCount(5);
  await expect(page.locator('#lines button').first()).toBeHidden();
  await expect(page.locator('#cap')).toBeEmpty();
  expect(requested).toEqual([]);
  // WebKit on Windows may pass media straight to the OS, outside page.route.
  await page.locator('#a').evaluate(a => {
    a.addEventListener('play', () => { a.dataset.started = a.getAttribute('src'); }, {once:true});
  });
  await page.locator('#marks button').nth(2).click();
  await expect(page.locator('#marks button').nth(2)).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('#a')).toHaveAttribute('data-started', '/media/music/somebodys-lost-a-dog.mp3');
  if (browserName !== 'webkit' || process.platform !== 'win32') {
    await expect.poll(() => requested.length).toBeGreaterThan(0);
  }
});
