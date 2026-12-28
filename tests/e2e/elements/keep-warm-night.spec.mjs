import { test, expect } from '../fixtures.mjs';
import { open, pageWith } from '../helpers.mjs';

const night = pageWith('ao-demo', attrs => attrs.name === 'keep-warm-night');
const part = (page, name) => page.locator(`ao-demo[name="keep-warm-night"][part="${name}"]`);

test('keep-warm-night mounts its eight parts and fetches no sound until a press', async ({ page }) => {
  const sounds = [];
  page.on('request', r => { if (r.url().endsWith('.mp3')) sounds.push(r.url()); });
  await open(page, night);
  const parts = page.locator('ao-demo[name="keep-warm-night"]');
  await expect(parts).toHaveCount(8);
  for (let i = 0; i < 8; i++) {
    await parts.nth(i).scrollIntoViewIfNeeded();
    await expect(parts.nth(i).getByRole('button', { name: /^Let the Player/ })).toBeVisible();
    expect(await parts.nth(i).evaluate(el => el.aoPlaying() || el.scrollWidth > el.clientWidth + 1)).toBe(false);
  }
  await expect(part(page, 'spin').locator('.kw-lane')).toHaveCount(12);
  expect(sounds).toEqual([]);
});

test('keep-warm-night: a pick shows who wrote each tune, and the votes are counted by version, not by button', async ({ page }) => {
  await open(page, night);
  const tunes = part(page, 'tunes'), tests = part(page, 'tests');
  await tunes.scrollIntoViewIfNeeded();
  await expect(tunes.locator('.kn-tune p').first()).toBeHidden();
  await tunes.getByRole('button', { name: 'Pick' }).nth(2).click();
  await expect(tunes.locator('.kn-out')).toHaveText("That's the one on the record.");
  await expect(tunes.locator('.kn-tune p').first()).toBeVisible();
  await tests.scrollIntoViewIfNeeded();
  for (let i = 0; i < 10; i++) {
    await tests.getByRole('button', { name: '1 is better' }).click();
    const said = await tests.locator('.kn-out').textContent();
    await expect(tests.locator('.kn-dots li').nth(i)).toHaveClass(said.startsWith('Version 1 is the finished') ? 'new' : 'old');
    await tests.locator('.kn-next').click();
  }
  await expect(tests.locator('.kn-which')).toContainText('1 of 10');
  await expect(tests.locator('.kn-dots .new, .kn-dots .old')).toHaveCount(0);
});

test('keep-warm-night: the first press on the record plays it, and a number jumps to its song', async ({ page }) => {
  await open(page, night);
  const record = part(page, 'record'), at = () => record.locator('audio').evaluate(a => (a.paused ? -1 : a.currentTime));
  await record.scrollIntoViewIfNeeded();
  await record.getByRole('button', { name: 'Play the record' }).click();
  await expect.poll(at, { timeout: 20_000 }).toBeGreaterThan(0.5);
  await record.getByRole('button', { name: 'Play song 3' }).click();
  await expect.poll(at, { timeout: 20_000 }).toBeGreaterThan(264.6);
});
