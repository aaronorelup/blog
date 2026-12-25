import fs from 'node:fs';
import { tracksOf } from '../../src/lib/music/tracks.js';
import { test, expect } from './fixtures.mjs';

const music = JSON.parse(fs.readFileSync(new URL('../../src/data/music.json', import.meta.url), 'utf8'));

// A short PCM clock, generated in memory so the test can run before the media ships.
function silence() {
  const file = Buffer.alloc(44 + 8000 * 2 * 24);
  file.write('RIFF'); file.writeUInt32LE(file.length - 8, 4);
  file.write('WAVEfmt ', 8); file.writeUInt32LE(16, 16);
  file.writeUInt16LE(1, 20); file.writeUInt16LE(1, 22);
  file.writeUInt32LE(8000, 24); file.writeUInt32LE(16000, 28);
  file.writeUInt16LE(2, 32); file.writeUInt16LE(16, 34);
  file.write('data', 36); file.writeUInt32LE(file.length - 44, 40);
  return file;
}

test('tape-1 · lift the chair, change the tape, read and eject', async ({ page, isMobile }) => {
  const requests = [];
  page.on('request', (r) => {
    if (/\/joy\/tape\.js|\/media\/audio\//.test(r.url())) requests.push(r.url());
  });
  await page.route('**/labs/strange-signals/media/audio/*.mp3', (route) =>
    route.fulfill({ contentType: 'audio/wav', body: silence() }));
  const state = () => page.evaluate(() => JSON.parse(sessionStorage.getItem('ao:tape:v1')));
  await page.goto('/?tier=static');
  const word = page.locator('#pull-chair');
  const deck = page.locator('#tea-tape');
  await expect(word).toBeVisible();
  if (isMobile) await word.tap();
  else await word.hover();
  await expect(page.locator('.chair-peek')).toBeVisible();
  expect(requests).toEqual([]);
  expect(await state()).toBeNull();
  if (isMobile) await word.tap();
  else await word.press('Enter');
  await expect(deck.locator('#song')).toHaveText('Chair Folding Finals');
  await expect.poll(async () => (await state())?.t).toBeGreaterThan(0);
  await deck.getByRole('button', { name: 'Play The Airborne Slipper Cup' }).click();
  await expect(deck.locator('#song')).toHaveText('The Airborne Slipper Cup');
  await expect(deck.locator('#end')).toHaveText('0:24');
  await deck.getByRole('button', { name: 'Tuck away' }).click();
  await page.locator('.home-main a[href="/ledger/"]').first().click();
  await expect(page).toHaveURL(/\/ledger\/$/);
  await deck.locator('#pocket').click();
  await deck.getByRole('button', { name: 'Pause', exact: true }).click();
  expect(await state()).toMatchObject({ i: 0, play: false });
  await page.goto('/about/');
  await deck.locator('#pocket').click();
  await expect(deck.locator('#song')).toHaveText('The Airborne Slipper Cup');
  await expect(deck.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  await deck.getByRole('button', { name: 'Eject and close' }).click();
  expect(await state()).toBeNull();
  await page.goBack();
  await expect(deck).toHaveCount(0);
  expect(await state()).toBeNull();
});

test('tape-2 · Music carries the queue across pages, then respects pause and close on Back', async ({ page }) => {
  const state = () => page.evaluate(() => JSON.parse(sessionStorage.getItem('ao:tape:v1')));
  // Chromium needs a byte range to seek in the fixture, just like a streamed master.
  const body = silence();
  await page.route('**/*.mp3', route => route.fulfill({
    status: 206, contentType: 'audio/wav', body,
    headers: { 'accept-ranges': 'bytes', 'content-range': `bytes 0-${body.length - 1}/${body.length}` },
  }));
  await page.goto('/music/');
  const queue = await page.locator('.mu-play').evaluateAll(links => links.map(a => a.pathname));
  expect(queue).toHaveLength(tracksOf(music).length);
  expect(queue[music.sets.length + 1]).toBe('/media/music/normal-wear/normal-wear.mp3');
  await page.locator('.mu-sets .mu-play').last().click();
  await expect.poll(async () => (await state())?.t).toBeGreaterThan(0);
  await page.locator('[data-nav=about]').click();
  const deck = page.locator('#tea-tape');
  await expect(deck.locator('#title')).toHaveText('All Six Lines Are Open');
  await deck.locator('#title').click();
  // Let the audio clock reach the end, across the DJ sets / singles boundary.
  await deck.locator('#seek').evaluate(input => {
    input.value = '23.5';
    input.dispatchEvent(new Event('input'));
  });
  await expect(deck.locator('#song')).toHaveText('Draw by Ear');
  await expect.poll(async () => (await state())?.track).toBe(queue[music.sets.length]);
  await deck.locator('#run').click();
  await deck.locator('#speaker').click();
  await page.goBack();
  await expect(page.locator('.mu-player strong')).toHaveText('Draw by Ear');
  await expect(page.locator('.mu-toggle')).toHaveAccessibleName('Play');
  expect((await state()).play).toBe(false);
  await page.getByRole('button', { name: 'Unmute' }).click();
  expect((await state()).v).toBeGreaterThan(0);
  expect((await state()).play).toBe(false);
  await page.locator('.mu-stop').click();
  await page.goForward();
  await expect(deck).toHaveCount(0);
  expect(await state()).toBeNull();
});

test('tape-3 · choosing the chair and a Music recording replaces the other queue', async ({ page }) => {
  await page.route('**/*.mp3', route => route.fulfill({ contentType: 'audio/wav', body: silence() }));
  await page.goto('/music/');
  await page.locator('#race .mu-play').first().click();
  await page.goto('/?tier=static');
  const deck = page.locator('#tea-tape');
  await expect(deck.locator('#title')).toHaveText('Neurofunk Overdrive');
  await page.locator('#pull-chair').press('Enter');
  await expect(deck.locator('#song')).toHaveText('Chair Folding Finals');
  await page.goto('/music/');
  await expect(deck).toHaveCount(1);
  await page.locator('#night .mu-play').last().click();
  await expect(deck).toHaveCount(0);
  await expect(page.locator('.mu-player strong')).toHaveText('Fold the Sea');
  await page.locator('.mu-player [data-step="1"]').click();
  await expect(page.locator('.mu-player strong')).toHaveText('The Airborne Slipper Cup');
});

test('tape-4 · the Bless You sampler takes over a paused or playing set without a second deck', async ({ page }) => {
  const body = silence();
  await page.route('**/bless-you-in-advance-v4.mp3', route => route.fulfill({
    status: 206, contentType: 'audio/wav', body,
    headers: { 'accept-ranges': 'bytes', 'content-range': 'bytes 0-' + (body.length - 1) + '/' + body.length },
  }));
  await page.goto('/music/');
  await page.locator('.mu-set').filter({hasText:'Bless You in Advance'}).locator('.mu-play').click();
  const deck = page.locator('.mu-player audio');
  await expect(deck).toHaveJSProperty('paused', false);
  await page.locator('.mu-toggle').click();
  await page.locator('.mu-player input').evaluate(input => {
    input.value = '9';
    input.dispatchEvent(new Event('input'));
  });
  await page.locator('.mu-set').filter({hasText:'Bless You in Advance'}).locator('.mu-more').click();
  const audio = page.locator('#audio');
  await expect(page.locator('#tea-tape')).toHaveCount(0);
  await expect(audio).toHaveJSProperty('paused', true);
  // An early currentTime can be optimistic until the browser finishes seeking.
  await expect.poll(() => audio.evaluate(a => a.readyState > 0 && !a.seeking && Math.round(a.currentTime))).toBe(9);
  await page.locator('#toggle').click();
  await expect.poll(() => audio.evaluate(a => a.currentTime)).toBeGreaterThan(9);
  await page.locator('header a').click();
  await expect(page.locator('.mu-player strong')).toHaveText('Bless You in Advance');
  await expect.poll(() => deck.evaluate(a => a.currentTime)).toBeGreaterThan(9);
  await page.locator('.mu-set').filter({hasText:'Bless You in Advance'}).locator('.mu-more').click();
  await expect(page.locator('#tea-tape')).toHaveCount(0);
  await expect(audio).toHaveJSProperty('paused', false);
  await expect.poll(() => audio.evaluate(a => a.currentTime)).toBeGreaterThan(9);
});

for (const [number, take] of Object.entries({ '01': '', '02': '-v2', '03': '-v3' })) {
  test('tape-5 · a tab saved during take ' + number + ' resumes on take 04', async ({ page }) => {
    const track = '/media/music/bless-you-in-advance-v4.mp3';
    await page.addInitScript(version => sessionStorage.setItem('ao:tape:v1', JSON.stringify({
      track: '/media/music/bless-you-in-advance' + version + '.mp3', t: 573, v: .65, play: false, view: 'slim',
    })), take);
    await page.goto('/music/');
    await expect(page.locator('.mu-player audio')).toHaveAttribute('src', track);
    await expect(page.locator('.mu-toggle')).toHaveAccessibleName('Play');
    await expect.poll(() => page.evaluate(() => JSON.parse(sessionStorage.getItem('ao:tape:v1'))))
      .toMatchObject({ track, t: 573, v: .65, play: false });
  });
}

test('tape-6 · rap comparison opens quietly even with another set playing in the library', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('ao:tape:v1', JSON.stringify({
    track: '/media/music/the-professional-audience.mp3', t: 580, v: .6, play: true, view: 'slim',
  })));
  await page.goto('/labs/bless-you-in-advance/#rap-test');
  await expect(page.locator('#voiceWindow')).toBeVisible();
  await expect(page.locator('#takes button')).toHaveCount(3);
  await expect(page.locator('#takes [data-v="2"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#hear')).toHaveText('Play C');
  await expect(page.locator('#audio')).toHaveJSProperty('paused', true);
  await expect(page.locator('#tea-tape')).toHaveCount(0);
  await expect(page.locator('#download')).toHaveAttribute('href', /bless-you-in-advance-v4\.mp3$/);
  await expect(page.locator('#take03')).toHaveAttribute('href', '/media/music/bless-you-in-advance-v3.mp3');
});

test('tape-7 · the Voices link enters the lyric sheet with the saved mix paused', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('ao:tape:v1', JSON.stringify({
    track: '/media/music/bless-you-in-advance-v3.mp3', t: 572, v: .6, play: true, view: 'slim',
  })));
  await page.goto('/labs/bless-you-in-advance/#voices');
  await expect(page.locator('#voices')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#translations')).toBeVisible();
  await expect(page.locator('#phrases .solo')).toHaveCount(30);
  await expect(page.locator('#audio')).toHaveAttribute('src', '/media/music/bless-you-in-advance-v4.mp3');
  await expect(page.locator('#audio')).toHaveJSProperty('paused', true);
  await expect(page.locator('#tea-tape')).toHaveCount(0);
  await page.locator('#list').click();
  await expect(page.locator('#translations')).toBeHidden();
  await expect(page.locator('#songs')).toBeVisible();
});

test('tape-8 · the Bless You meter asks for its levels once a play, not on every frame, when they cannot be had', async ({ page }) => {
  const body = silence();
  await page.route('**/bless-you-in-advance-v4.mp3', route => route.fulfill({
    status: 206, contentType: 'audio/wav', body,
    headers: { 'accept-ranges': 'bytes', 'content-range': 'bytes 0-' + (body.length - 1) + '/' + body.length },
  }));
  let asked = 0;
  await page.route('**/levels.js', route => { asked += 1; return route.fulfill({ status: 404, contentType: 'text/html', body: 'gone' }); });
  await page.goto('/labs/bless-you-in-advance/');
  expect(asked).toBe(0);
  await page.locator('#toggle').click();
  await expect.poll(() => page.locator('#audio').evaluate(a => a.currentTime)).toBeGreaterThan(2);
  expect(asked).toBe(1);
});
