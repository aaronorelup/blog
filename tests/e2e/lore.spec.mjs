// The lore course's pages (src/components/lore/LorePage.astro).
import { expect, test } from './fixtures.mjs';

test('lore-1 the tier filter holds from page to page, and a page the browser kept takes the one chosen since', async ({ page }) => {
  await page.goto('/courses/i-love-my-evening-television/characters/');
  const steel = page.locator('button.tf[data-tf="steel"]').first();
  await steel.click();
  await expect(steel).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(steel).toHaveAttribute('aria-pressed', 'true');
  // Playwright's browser keeps no page for Back, so the page is sent the event Back brings.
  const back = (tier) => page.evaluate((t) => {
    if (t) localStorage.setItem('ilmet-tier', t);
    else localStorage.removeItem('ilmet-tier');
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    return [document.documentElement.dataset.tf ?? '', localStorage.getItem('ilmet-tier')];
  }, tier);
  expect(await back('open')).toEqual(['open', 'open']);
  await expect(steel).toHaveAttribute('aria-pressed', 'false');
  expect(await back('')).toEqual(['', null]);
  await expect(page.locator('button.tf[aria-pressed="true"][data-tf]:not([data-tf=""]):not([data-tf="all"])')).toHaveCount(0);
});
