// The building on /music/: parts, the thin walls, the directory and what the night remembers.
import { test, expect } from './fixtures.mjs';

// Silence as long as a clip, so a clip decodes without R2.
function silence(seconds = 13, rate = 8000) {
  const size = seconds * rate, b = Buffer.alloc(44 + size, 128);
  b.write('RIFF', 0); b.writeUInt32LE(36 + size, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate, 28);
  b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write('data', 36); b.writeUInt32LE(size, 40);
  return b;
}
const quiet = (page) => page.route(/\.mp3$/, (route) => (route.request().url().includes('/walls/')
  ? route.fulfill({ contentType: 'audio/wav', body: silence() }) : route.abort()));
const slider = (page) => page.locator('.mu-player input');

test('music-7 · a part starts its set at that second, and the dock names it', async ({ page }) => {
  await quiet(page);
  await page.goto('/music/');
  const spin = page.locator('#keep-warm .part').nth(5);
  await expect(spin).toHaveRole('button');
  await spin.click();
  await expect(page.locator('.mu-player strong')).toHaveText(/Keep Warm|Could not load|Press Play/);
  await expect(page.locator('.mu-part')).toHaveText('Spin');
  expect(Math.round(Number(await slider(page).inputValue()))).toBe(602);
  await expect(spin).toHaveClass(/is-on/);
  await page.locator('#keep-warm .part').nth(1).press('Space');
  await expect(page.locator('.mu-part')).toHaveText('Toast');
  await expect(page.locator('.mu-where')).toHaveAttribute('href', /#keep-warm$/);
});

test('music-8 · listening at the walls names the room, and the door opens at the second that was heard', async ({ page }) => {
  await quiet(page);
  await page.goto('/music/');
  await page.locator('.ear').click();
  await expect(page.locator('.ear')).toHaveAttribute('aria-pressed', 'true');
  const chip = page.locator('.hearing');
  await expect(chip).toBeVisible();
  const heard = page.locator('.part.is-heard');
  await expect(heard).toHaveCount(1);
  await expect(page.locator('.house [role=status]').filter({ hasText: 'Through the wall, floor' })).toHaveCount(1);
  const from = Number(await heard.getAttribute('data-from'));
  await expect(page.locator('.mu-player')).toBeHidden();
  await chip.getByRole('button', { name: 'Open the door' }).click();
  await expect(page.locator('.mu-player')).toBeVisible();
  await expect(chip).toBeHidden();
  const at = Number(await slider(page).inputValue());
  expect(at).toBeGreaterThanOrEqual(from - 9);
  expect(at).toBeLessThan(from + 18);
  await expect(page.locator('.ear')).toHaveAttribute('aria-pressed', 'false');
});

test('music-9 · the directory finds a song without its accents and plays it', async ({ page }) => {
  await quiet(page);
  await page.goto('/music/');
  await page.getByRole('button', { name: 'Directory', exact: true }).click();
  const board = page.getByRole('dialog', { name: 'Directory' });
  // Every recording once, and the songs that only have films.
  const songs = await page.locator('.mu-play').count();
  const films = await page.locator('.reel h3').evaluateAll((all) => {
    const heard = [...document.querySelectorAll('.mu-play')].map((a) => a.dataset.title);
    return all.filter((h) => !heard.includes(h.textContent)).length;
  });
  await expect(board.locator('li')).toHaveCount(songs + films);
  await board.getByRole('searchbox').fill('phonk');
  await expect(board.locator('li:visible')).toHaveCount(1);
  await board.getByRole('searchbox').fill('nobody at all');
  await expect(board.getByText('Nobody by that name lives here.')).toBeVisible();
  await board.getByRole('searchbox').fill('quittez');
  await board.locator('li:visible button').click();
  await expect(board).toBeHidden();
  await expect(page.locator('.mu-where')).toHaveAttribute('href', /#night$/);
  await expect(page.locator('.window.is-on')).toBeInViewport();
  // A part of a set can be looked up, and Enter plays it. The board forgets the last search.
  await page.getByRole('button', { name: 'Directory', exact: true }).click();
  await expect(board.locator('li:visible')).toHaveCount(songs + films);
  await expect(board.locator('[aria-current=true]')).toContainText('Ne quittez pas');
  await board.getByRole('searchbox').fill('toast');
  await expect(board.locator('li:visible')).toHaveText([/Keep WarmToast/]);
  await board.getByRole('searchbox').press('Enter');
  await expect(page.locator('.mu-part')).toHaveText('Toast');
  await expect(page.locator('#keep-warm')).toBeInViewport({ ratio: .5 });
  await expect(page.locator('#keep-warm .mu-play')).toBeFocused();
  // A song by its whole name comes before a part of a set with nearly the same one.
  await page.locator('.car').click();
  await board.getByRole('searchbox').fill('draw by ear');
  await board.getByRole('searchbox').press('Enter');
  await expect(page.locator('.mu-player strong')).toHaveText(/Draw by Ear|Could not load|Press Play/);
  await expect(page.locator('.mu-where')).toHaveAttribute('href', /#songs$/);
});

test('music-10 · a set heard to its end moves the clock, and one of them brings back the fourth floor', async ({ page }) => {
  await quiet(page);
  await page.goto('/music/');
  await expect(page.locator('.ear')).toBeVisible();   // the script is up
  await expect(page.locator('.house-clock')).toHaveText('2:00');
  await page.evaluate(() => {
    const root = document.querySelector('[data-panel-view="music"]');
    const tell = (type, detail) => root.dispatchEvent(new CustomEvent(type, { detail }));
    tell('mu:sync', { file: '/media/music/please-take-a-number.mp3', playing: true });
    for (let t = 0; t <= 1200; t += 1) tell('mu:tick', { t, duration: 1200 });
  });
  await expect(page.locator('.house-clock')).toHaveText('2:01');
  await expect(page.locator('.no-floor')).toHaveClass(/is-back/);
  await page.reload();
  await expect(page.locator('.house-clock')).toHaveText('2:01');
  await expect(page.locator('.no-floor p')).toHaveText('The fourth floor is back. Somebody saved it for you.');
});

test('music-11 · staying fills the window with the room that plays and follows the next song', async ({ page }) => {
  await quiet(page);
  await page.goto('/music/');
  await expect(page.locator('.ear')).toBeVisible();
  const say = (file) => page.evaluate((f) => document.querySelector('[data-panel-view="music"]')
    .dispatchEvent(new CustomEvent('mu:sync', { detail: { file: f, playing: true } })), file);
  await page.locator('#keep-warm .part').nth(2).click();
  await say('/media/music/keep-warm.mp3');
  const stay = page.locator('.mu-stay-here');
  await stay.click();
  await expect(stay).toHaveAttribute('aria-pressed', 'true');
  const room = page.locator('.view.is-stay');
  await expect(room).toHaveAttribute('data-stage', 'kitchen');
  await expect(page.locator('.house')).toHaveJSProperty('inert', true);
  const box = await room.boundingBox(), dock = await page.locator('.mu-player').boundingBox();
  expect(box.width).toBeCloseTo(page.viewportSize().width, 0);
  expect(Math.abs(box.y + box.height - dock.y)).toBeLessThan(2);
  await expect(page.locator('.mu-player:popover-open')).toHaveCount(1);   // over the painting, so its notes can be read
  await say('/media/music/hold-that-floor.mp3');
  await expect(room).toHaveCount(1);
  await expect(room).toHaveAttribute('data-stage', 'landing');
  await page.keyboard.press('Escape');
  await expect(room).toHaveCount(0);
  await expect(stay).toBeFocused();
  await expect(page.locator('#hold-that-floor')).toBeInViewport();
  await expect(page.locator('.house')).toHaveJSProperty('inert', false);
  await expect(page.locator('.mu-player')).not.toHaveAttribute('popover');
  // The Night Shift has windows and no rooms: staying ends in front of the one that plays.
  await stay.click();
  await say(await page.locator('#night .mu-play').last().getAttribute('href'));
  await expect(room).toHaveCount(0);
  await expect(page.locator('.window.is-on')).toBeInViewport();
  await expect(page.locator('.mu-toggle')).toBeFocused();
});

test('music-12 · a neighbour’s note comes up in front of the page, and no strip of parts is wider than its room', async ({ page }) => {
  await quiet(page);
  await page.goto('/music/');
  await expect(page.locator('.ear')).toBeVisible();
  const tell = (type, detail) => page.evaluate(([t, d]) => document.querySelector('[data-panel-view="music"]').dispatchEvent(new CustomEvent(t, { detail: d })), [type, detail]);
  await page.locator('#keep-warm .part').first().click();
  await expect(page.locator('.mu-player')).toBeVisible();
  await tell('mu:tick', { t: 171.5, duration: 1233 });
  await tell('mu:sync', { file: '/media/music/keep-warm.mp3', playing: true });
  await tell('mu:tick', { t: 172.2, duration: 1233 });
  const slip = page.locator('.slip');
  await expect(slip).toBeVisible();
  await expect.poll(() => slip.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return !!document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('.slip');
  })).toBe(true);
  for (const width of [1440, 1100, 1024, 820, 768]) {
    await page.setViewportSize({ width, height: 800 });
    const wide = await page.evaluate(() => ({ page: document.querySelector('.pc-scroll').scrollWidth - document.querySelector('.pc-scroll').clientWidth,
      parts: [...document.querySelectorAll('.parts')].filter((p) => p.scrollWidth > p.clientWidth + 1).length }));
    expect(wide, `${width} px`).toEqual({ page: 0, parts: 0 });
  }
});

test('music-13 · by keyboard: into the walls, through the door, and the slider in steps worth taking', async ({ page }) => {
  await quiet(page);
  await page.goto('/music/');
  await expect(page.locator('.ear')).toBeVisible();
  await page.locator('.ear').press('Enter');
  const door = page.getByRole('button', { name: 'Open the door' });
  await expect(door).toBeFocused();
  await expect(door).toHaveAttribute('aria-disabled', 'false');
  await door.press('Enter');
  await expect(page.locator('.mu-play:focus')).toHaveCount(1);
  const part = page.locator('#keep-warm .part').nth(5);
  await part.press('Enter');
  await expect(part).toHaveAttribute('aria-current', 'true');
  await slider(page).press('ArrowRight');
  expect(Math.round(Number(await slider(page).inputValue()))).toBe(607);
  await slider(page).press('PageDown');
  expect(Math.round(Number(await slider(page).inputValue()))).toBe(577);
  await expect(slider(page)).toHaveAttribute('aria-valuetext', '9:36 of 20:33, The Bath Is Ready');
});

test('music-14 · the red buttons painted on the vending machine sell the tape beside them', async ({ page }) => {
  await quiet(page);
  await page.goto('/music/');
  await expect(page.locator('.ear')).toBeVisible();
  await page.locator('#tapes').scrollIntoViewIfNeeded();
  const tapes = await page.locator('#tapes .rack .mu-play').evaluateAll((all) => all.slice(0, 4).map((a) => a.pathname));
  for (const [i, tape] of tapes.entries()) {
    // Where the paint is, not where the page's own button is.
    const picture = await page.locator('#tapes .stage').boundingBox();
    await page.mouse.click(picture.x + picture.width * .6675, picture.y + picture.height * (.572 + i * .0363));
    await expect.poll(() => page.evaluate(() => JSON.parse(sessionStorage.getItem('ao:tape:v1') ?? '{}').track)).toBe(tape);
  }
});
