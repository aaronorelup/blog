import { expect, test } from './fixtures.mjs';

test('The cup in the listening room drops you into the tea', async ({ page }) => {
  await page.goto('/tea-room/#music');
  const cup = page.locator('#cuppa');
  await expect(cup).toBeVisible();
  await cup.click();
  await expect(page).toHaveURL(/\/tea-room\/cup\/$/);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex,nofollow');
  await expect(page.getByRole('heading', { name: 'You fell in the tea.' })).toBeVisible();
  await page.getByRole('link', { name: 'Come up for air' }).click();
  await expect(page.locator('#music')).toHaveClass(/active/);
});

test('Waking all seven players brings Betty, the spoon and the tea house', async ({ page }) => {
  test.setTimeout(120_000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/tea-room/cup/?hold');
  await page.waitForFunction(() => window.CUP?.players.every(p => p.mesh.u.map.value.userData.ready));
  const go = seconds => page.evaluate(s => { for (let i = 0; i < s * 20; i++) window.CUP.skip(.05); window.CUP.advance(.05); }, seconds);
  await page.getByRole('button', { name: 'Hold your breath' }).click();
  await go(8);
  await expect(page.locator('#depth')).toContainText(/[3-6]\.\d cm/);
  await go(9);
  expect(await page.evaluate(() => window.CUP.state())).toBe('asleep');
  for (const name of ['Digby', 'Mrs Jugg', 'Ottoline', 'The Choir', 'Earl', 'The Lemon', 'Gaston']) {
    await page.getByRole('button', { name: 'Wake ' + name }).dispatchEvent('click');
    await expect(page.locator('#caption')).toContainText(name);
  }
  await go(18);
  expect(await page.evaluate(() => window.CUP.state())).toBe('betty');
  await page.evaluate(() => { window.CUP.settle(); });
  await go(11);
  await expect(page.locator('#caption')).toContainText('tea room at the bottom of the cup');
  await expect(page.getByRole('button', { name: 'Go inside' })).toBeVisible();
  expect(errors).toEqual([]);
  await page.goto('/tea-room/#music');
  await expect(page.locator('#cuppa')).toHaveClass(/been/);
});
