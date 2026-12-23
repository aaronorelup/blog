// The building on /music/: parts, the thin walls, the directory and what the night remembers.
import { test, expect } from './fixtures.mjs';

// Nine silent seconds, so a clip decodes without R2.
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
  await expect(board.locator('li')).toHaveCount(await page.locator('.mu-play').count());
  await board.getByRole('searchbox').fill('phonk');
  await expect(board.locator('li:visible')).toHaveCount(1);
  await board.getByRole('searchbox').fill('nobody at all');
  await expect(board.getByText('Nobody by that name lives here.')).toBeVisible();
  await board.getByRole('searchbox').fill('quittez');
  await board.locator('li:visible button').click();
  await expect(board).toBeHidden();
  await expect(page.locator('.mu-where')).toHaveAttribute('href', /#night$/);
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
  await say('/media/music/hold-that-floor.mp3');
  await expect(room).toHaveCount(1);
  await expect(room).toHaveAttribute('data-stage', 'landing');
  await page.keyboard.press('Escape');
  await expect(room).toHaveCount(0);
  await expect(stay).toBeFocused();
  await expect(page.locator('#hold-that-floor')).toBeInViewport();
  await expect(page.locator('.house')).toHaveJSProperty('inert', false);
});
