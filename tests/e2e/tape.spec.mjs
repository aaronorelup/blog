import { test, expect } from './fixtures.mjs';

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
