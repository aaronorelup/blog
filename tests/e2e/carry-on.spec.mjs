// A song keeps its place between /music/ and its own page (public/joy/carry-on.js), both ways, on every kind of player.
import fs from 'node:fs';
import { test, expect } from './fixtures.mjs';

const MUSIC = JSON.parse(fs.readFileSync(new URL('../../src/data/music.json', import.meta.url), 'utf8'));

const KEY = 'ao:tape:v1';
// Silence as long as the song, so that a player can stand at any second of it without R2.
function silence(seconds, rate = 4000) {
  const size = Math.round(seconds * rate), b = Buffer.alloc(44 + size, 128);
  b.write('RIFF', 0); b.writeUInt32LE(36 + size, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate, 28);
  b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write('data', 36); b.writeUInt32LE(size, 40);
  return b;
}
// The recording as the site serves it, in byte ranges, so that it can be moved in.
async function press(page, song, seconds) {
  const body = silence(seconds);
  await page.route('**' + song, (route) => {
    const from = Number(/bytes=(\d+)/.exec(route.request().headers().range || '')?.[1] || 0);
    return route.fulfill({ status: 206, contentType: 'audio/wav', body: body.subarray(from),
      headers: { 'accept-ranges': 'bytes', 'content-range': `bytes ${from}-${body.length - 1}/${body.length}` } });
  });
}
const session = (page) => page.evaluate((k) => JSON.parse(sessionStorage.getItem(k)), KEY);
const dock = (page) => page.locator('.mu-player');

// Play a song on /music/, move it to a second, and open its page by its link.
async function open(page, { song, title, link, at }) {
  await page.goto('/music/');
  await page.locator(`.mu-play[href="${song}"]`).first().click();
  await expect(dock(page).locator('strong')).toHaveText(title);
  await expect.poll(() => dock(page).locator('audio').evaluate((a) => !a.paused && a.readyState > 1)).toBe(true);
  await dock(page).locator('input').evaluate((el, v) => {
    el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
  }, at);
  await expect.poll(async () => (await session(page))?.t, { timeout: 15_000 }).toBeGreaterThanOrEqual(at - 1);
  await page.locator(`a.mu-more[href="${link}"], a[href="${link}"]`).first().click();
  await expect(page).toHaveURL(new RegExp(link.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'));
}
// Go back by the page's own link: the room it belongs to, and the song further on, playing.
async function back(page, room, after) {
  const link = page.locator(`a[href="/music/#${room}"]:visible`).first();
  await expect(link).toContainText(/Music/i);
  await link.click();
  await expect(page).toHaveURL(new RegExp(`/music/#${room}$`));
  await expect(page.locator('#' + room)).toHaveCount(1);
  const deck = dock(page).locator('audio');
  await expect.poll(() => deck.evaluate((a) => !a.paused)).toBe(true);
  const t = await deck.evaluate((a) => a.currentTime);
  expect(t).toBeGreaterThan(after);
  expect(t).toBeLessThan(after + 12);
}
// The page's own player at the second the song had reached, and moving.
async function playing(page, audio, at) {
  await expect.poll(() => audio.evaluate((a) => !a.paused && a.currentTime), { timeout: 15_000 }).toBeGreaterThan(at - 3);
  const first = await audio.evaluate((a) => a.currentTime);
  expect(first).toBeLessThan(at + 6);
  await expect.poll(() => audio.evaluate((a) => a.currentTime)).toBeGreaterThan(first + 1);
  await expect(page.locator('#tea-tape')).toHaveCount(0);
  return audio.evaluate((a) => a.currentTime);
}

// The same where the page's player is no element: what it writes for /music/, with no cassette there to write it.
async function moving(page, song, at) {
  await expect.poll(async () => { const s = await session(page); return s.track === song && s.play && s.t; }, { timeout: 15_000 }).toBeGreaterThan(at);
  const { t } = await session(page);
  expect(t).toBeLessThan(at + 12);
  await expect.poll(async () => (await session(page)).t).toBeGreaterThan(t + 1);
  await expect(page.locator('#tea-tape')).toHaveCount(0);
}

test('carry-1 · High Bid goes on at its second on its own page, and again on the way back', async ({ page }) => {
  const song = '/media/music/gallery/high-bid-remaster.mp3';
  await press(page, song, 123);
  await open(page, { song, title: 'High Bid', link: '/labs/strange-signals/play/10/', at: 40 });
  const t = await playing(page, page.locator('#song'), 40);
  await back(page, 'songs', t - 1);
});

test('carry-2 · with no press in this tab the page stands at the second, and its own play button goes on from there', async ({ page }) => {
  const song = '/media/music/gallery/high-bid-remaster.mp3';
  await press(page, song, 123);
  await page.addInitScript(([k, track]) => {
    if (!sessionStorage.getItem(k)) sessionStorage.setItem(k, JSON.stringify({ track, t: 61, v: 0.5, side: 'left', play: true, view: 'slim' }));
  }, [KEY, song]);
  await page.goto('/labs/strange-signals/play/10/');
  const audio = page.locator('#song');
  await expect.poll(() => audio.evaluate((a) => a.currentTime)).toBeGreaterThan(60);
  await expect(audio).toHaveJSProperty('paused', true);
  await expect(audio).toHaveJSProperty('volume', 0.5);
  // The browser said no, not the listener: /music/ would still go on playing.
  expect(await session(page)).toMatchObject({ track: song, t: 61, play: true });
  await page.locator('#go').click();
  await expect.poll(() => audio.evaluate((a) => !a.paused && a.currentTime)).toBeGreaterThan(61.5);
  await expect.poll(async () => (await session(page)).t).toBeGreaterThan(61.5);
  expect(await session(page)).toMatchObject({ track: song, v: 0.5, side: 'left', play: true, view: 'slim' });
  await expect(page.locator('#tea-tape')).toHaveCount(0);
});

// A player in a sandboxed frame: its own state, read inside the frame.
const inFrame = (page) => page.frameLocator('iframe[data-tape-player]');

test('carry-3 · a record plays on by itself while its page opens, and the picture in the frame takes it over', async ({ page }) => {
  const song = '/labs/strange-signals/media/records/03-master-v1.mp3';
  await open(page, { song, title: 'A Bainha do Dia', link: '/labs/strange-signals/records/03/', at: 50 });
  const t = await playing(page, inFrame(page).locator('audio'), 50);
  await back(page, 'night', t - 1);
});

test('carry-4 · After You, which its page makes as it goes, is heard from its second at once and handed over when it is made', async ({ page }) => {
  const song = '/media/music/gallery/after-you.mp3';
  await press(page, song, 120);
  await open(page, { song, title: 'After You', link: '/labs/strange-signals/play/12/', at: 60 });
  const frame = page.frameLocator('iframe[data-tape-player]').locator('body');
  // eslint-disable-next-line no-undef -- the frame's own names
  const now = () => frame.evaluate(() => ({ t: current(), own: playing && !!audio && audio.state === 'running' && scheduled > 0 }));
  // The recording carries it, and the elevator is already at that floor.
  await expect.poll(async () => (await now()).t).toBeGreaterThan(58);
  await expect.poll(async () => (await now()).own, { timeout: 30_000 }).toBe(true);
  const { t } = await now();
  expect(t).toBeGreaterThan(60);
  expect(t).toBeLessThan(80);
  await expect.poll(async () => (await now()).t).toBeGreaterThan(t + 1);
  await expect(page.locator('#tea-tape')).toHaveCount(0);
  await back(page, 'songs', t);
});

// The set pages: each one's own player, whose place used to be kept by six copies of the same code.
const SETS = { 'keep-warm': '#a', 'bless-you-in-advance': '#audio', 'the-professional-audience': '#record', 'none-of-us-heard-it': '#set', 'hold-that-floor': '#audio',
  'please-take-a-number': '#audio', 'leave-it-in': '#audio', 'all-six-lines': 'audio' };
for (const set of MUSIC.sets) {
  const id = set.page.split('/').at(-2);
  test(`carry-5 · ${set.title} plays on in its own page and back in its room`, async ({ page }) => {
    await press(page, set.audio, set.duration);
    await open(page, { song: set.audio, title: set.title, link: set.page, at: 200 });
    const t = await playing(page, page.locator(SETS[id]).first(), 200);
    await back(page, id, t - 1);
  });
}

test('carry-6 · the tapes page opens at the tape that is on, with or without its number in the address', async ({ page }) => {
  const [, chair, bento, platform] = MUSIC.tapes;
  await press(page, bento.audio, bento.duration);
  await press(page, platform.audio, platform.duration);
  await open(page, { song: bento.audio, title: bento.title, link: bento.page, at: 30 });
  await expect(page.locator('h2').filter({ hasText: bento.title }).first()).toBeVisible();
  const t = await playing(page, await page.evaluateHandle('player'), 30);
  await back(page, 'tapes', t - 1);
  // The third tape's place, and the page's bare address.
  await page.evaluate(([k, track]) => sessionStorage.setItem(k, JSON.stringify({ track, t: 44, v: 1, side: 'right', play: false, view: 'slim' })), [KEY, platform.audio]);
  await page.addInitScript(([k, track]) => { if (location.hash === '#01') sessionStorage.setItem(k, JSON.stringify({ track, t: 44, v: 1, side: 'right', play: false, view: 'slim' })); }, [KEY, platform.audio]);
  await page.goto('/labs/strange-signals/ep/#01');
  // An address that names another tape opens that one, and the song goes on in the cassette as on any page.
  await expect(page.locator('h2').filter({ hasText: chair.title }).first()).toBeVisible();
  await expect(page.locator('#tea-tape')).toHaveCount(1);
});

test('carry-7 · the Night Shift album opens at the song that is on', async ({ page }) => {
  const song = '/labs/strange-signals/media/records/08-master-v1.mp3';
  await press(page, song, 129);
  await open(page, { song, title: 'Before the Birds Wake', link: '/labs/strange-signals/records/08/', at: 50 });
  await page.evaluate(() => { location.href = '/labs/strange-signals/records/'; });
  await expect(page).toHaveURL(/\/records\/(#08)?$/);
  await expect(page.locator('[aria-current]').filter({ hasText: 'Before the Birds Wake' }).first()).toBeVisible();
  await moving(page, song, 50);
  await back(page, 'night', 50);
});

test('carry-8 · Draw by Ear opens at the drawing, without its cover in the way', async ({ page }) => {
  const [song] = MUSIC.singles;
  await press(page, song.audio, song.duration);
  await open(page, { song: song.audio, title: song.title, link: song.page, at: 60 });
  const t = await playing(page, page.locator('#song'), 60);
  await expect(page.locator('#begin')).toBeHidden();
  await expect(page.locator('body')).toHaveClass(/live/);
  await back(page, 'songs', t - 1);
});

test('carry-9 · Normal Wear plays on while its video loads, and the video takes the sound over', async ({ page }) => {
  await open(page, { song: '/media/music/normal-wear/normal-wear.mp3', title: 'Normal Wear', link: '/music/normal-wear/', at: 60 });
  const t = await playing(page, page.locator('#film'), 60);
  await back(page, 'songs', t - 1);
});

test('carry-10 · the Slipper Cup is joined at the second of its broadcast', async ({ page }) => {
  const [slipper] = MUSIC.tapes;
  await press(page, slipper.audio, slipper.duration);
  await open(page, { song: slipper.audio, title: slipper.title, link: slipper.page, at: 8 });
  // eslint-disable-next-line no-undef -- the game's own names
  const game = () => page.evaluate(() => ({ mode, clock, heard: sound.running() }));
  await expect.poll(async () => (await game()).mode, { timeout: 15_000 }).toBe('playing');
  const first = await game();
  expect(first.heard).toBe(true);
  expect(first.clock).toBeGreaterThan(7);
  expect(first.clock).toBeLessThan(14);
  await expect.poll(async () => (await game()).clock).toBeGreaterThan(first.clock + 1);
  await expect(page.locator('#tea-tape')).toHaveCount(0);
  await back(page, 'tapes', first.clock);
});

test('carry-11 · the training run is heard from its second while it trains, and its own sound takes over when it gets there', async ({ page }) => {
  test.setTimeout(150_000);
  const song = MUSIC.musicBox;
  const run = () => page.evaluate(() => ({ t: window.trainingRun.now(), own: window.trainingRun.state.playing && !window.trainingRun.state.waiting, made: window.trainingRun.madeUntil() }));
  await open(page, { song: song.audio, title: song.title, link: song.page, at: 40 });
  // The recording, from the second it had reached: the training is nowhere near.
  await expect.poll(async () => (await run()).t, { timeout: 15_000 }).toBeGreaterThan(41);
  const first = await run();
  expect(first.t).toBeLessThan(55);
  expect(first.made).toBeLessThan(first.t);
  await expect(page.locator('#play')).toHaveText('Pause');
  await expect(page.locator('#status')).toContainText('the published run');
  await expect(page.locator('#tea-tape')).toHaveCount(0);
  await back(page, 'music-box', first.t);
  // A busy machine trains slower than the song plays, and then the recording plays to the end. Slowed down here, any
  // machine catches up with it.
  await page.addInitScript(() => {
    const Real = window.Audio;
    window.Audio = function (src) { const a = new Real(src); a.defaultPlaybackRate = a.playbackRate = 0.2; return a; };
  });
  await page.evaluate((k) => {
    addEventListener('pagehide', () => { sessionStorage.setItem(k, JSON.stringify({ ...JSON.parse(sessionStorage.getItem(k)), t: 3, play: true })); });
  }, KEY);
  await page.locator(`a[href="${song.page}"]`).first().click();
  await expect(page.locator('#play')).toHaveText('Pause', { timeout: 15_000 });
  await expect.poll(async () => (await run()).own, { timeout: 90_000 }).toBe(true);
  const { t } = await run();
  expect(t).toBeLessThan(30);
  await expect.poll(async () => (await run()).t).toBeGreaterThan(t + 1);
  await expect(page.locator('#play')).toHaveText('Pause');
});

test('carry-12 · another song stays in the cassette, until the page plays its own', async ({ page }) => {
  const keep = MUSIC.sets[0], other = MUSIC.sets[2];
  await press(page, keep.audio, 1233);
  await press(page, other.audio, 1200);
  await page.addInitScript(([k, track]) => {
    if (!sessionStorage.getItem(k)) sessionStorage.setItem(k, JSON.stringify({ track, t: 300, v: 0.7, side: 'right', play: false, view: 'slim' }));
  }, [KEY, other.audio]);
  await page.goto(keep.page);
  await expect(page.locator('#tea-tape')).toHaveCount(1);
  expect(await page.locator('#a').evaluate((a) => [a.paused, a.currentTime])).toEqual([true, 0]);
  await page.locator('#play').click();
  await expect.poll(async () => (await session(page)).track).toBe(keep.audio);
  await expect(page.locator('#tea-tape')).toBeHidden();
  await expect.poll(() => page.locator('#a').evaluate((a) => a.currentTime)).toBeGreaterThan(1);
  await back(page, 'keep-warm', 1);
});

test('carry-13 · Back to a page the browser kept: it goes on from where the song has got to since', async ({ page }) => {
  const [song] = MUSIC.singles.filter((s) => s.title === 'High Bid');
  await press(page, song.audio, song.duration);
  await open(page, { song: song.audio, title: song.title, link: song.page, at: 20 });
  const audio = page.locator('#song');
  await playing(page, audio, 20);
  // Playwright keeps no pages for Back, so the two events a kept page gets are sent by hand.
  await page.evaluate(() => dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })));
  await expect(audio).toHaveJSProperty('paused', true);
  await page.evaluate((k) => {
    sessionStorage.setItem(k, JSON.stringify({ ...JSON.parse(sessionStorage.getItem(k)), t: 90, play: true }));
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  }, KEY);
  await playing(page, audio, 90);
});

test('carry-14 · every page the music page opens has a link back to its room there', async ({ page, request }) => {
  test.setTimeout(240_000);
  const home = await (await request.get('/music/')).text();
  const pages = [...new Set([...home.matchAll(/href="((?:\/labs\/|\/music\/)[^"#]+)[^"]*"/g)].map((m) => m[1]).filter((u) => !/\.(mp3|wav|webp)$/.test(u)))];
  expect(pages.length).toBeGreaterThan(30);
  const rooms = Object.fromEntries([...MUSIC.sets.map((s) => [s.page, s.page.split('/').at(-2)]), ...MUSIC.singles.map((s) => [s.page, 'songs']),
    ...MUSIC.night.map((s) => [s.page, 'night']), ['/labs/strange-signals/records/', 'night'], ...MUSIC.tapes.map((s) => [s.page.split('#')[0], 'tapes']),
    ['/labs/training-run/', 'music-box'], ['/labs/quiet-hour/', 'music-box']]);
  for (const url of pages) {
    const room = rooms[url] ?? 'films';
    expect(home, room).toContain(` id="${room}"`);
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    const link = page.locator(`a[href="/music/#${room}"]`).first();
    await expect(link, url).toBeVisible();
    await expect(link, url).toContainText(/Music/i);
    // Nothing lies over it.
    await expect.poll(() => link.evaluate((a) => {
      const r = a.getBoundingClientRect();
      return a.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    }), { message: url }).toBe(true);
  }
});
