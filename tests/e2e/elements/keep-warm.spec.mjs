import { test, expect } from '../fixtures.mjs';
import { open, pageWith } from '../helpers.mjs';

test('keep-warm mounts its seven parts, fetches no sound until a press, and edits the tune', async ({ page }) => {
  const sounds = [];
  page.on('request', r => { if (r.url().includes('out-of-code/') && r.url().endsWith('.mp3')) sounds.push(r.url()); });
  await open(page, pageWith('ao-demo', attrs => attrs.name === 'keep-warm'));
  const parts = page.locator('ao-demo[name="keep-warm"]');
  await expect(parts).toHaveCount(7);
  for (let i = 0; i < 7; i++) {
    await parts.nth(i).scrollIntoViewIfNeeded();
    await expect(parts.nth(i).getByRole('button', { name: 'Let the Player explain' })).toBeVisible();
    expect(await parts.nth(i).evaluate(el => el.aoPlaying() || el.scrollWidth > el.clientWidth + 1)).toBe(false);
  }
  await expect(parts.first().locator('.kw-lane')).toHaveCount(12);
  expect(sounds).toEqual([]);
  const tune = parts.nth(1), notes = tune.locator('.kw-n');
  const before = await notes.count();
  await tune.getByRole('button', { name: 'Empty it' }).click();
  await expect(notes).toHaveCount(0);
  await tune.getByRole('button', { name: 'Undo' }).click();
  await expect(notes).toHaveCount(before);
});
