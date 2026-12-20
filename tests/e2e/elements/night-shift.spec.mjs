import { test, expect, LIVE } from '../fixtures.mjs';
import { open, pageWith } from '../helpers.mjs';

const desk = page => page.locator('ao-demo[name="night-shift"]');

test.beforeEach(async ({ page }) => {
  const media = [];
  page.on('request', r => { if (r.url().includes('/media/records/') && r.url().includes('.mp3')) media.push(r.url()); });
  await open(page, pageWith('ao-demo', attrs => attrs.name === 'night-shift'));
  const card = desk(page);
  await expect(card.getByRole('combobox')).toHaveValue('07');
  await expect(card.getByRole('link', { name: 'Open song Thunder, Returned' })).toHaveAttribute('href', '/labs/strange-signals/records/07/');
  await expect(card.getByRole('button', { name: 'Play Thunder roll' })).toBeVisible();
  expect(media).toEqual([]);
});

test('night-shift-1 switches songs without fetching or playing audio', async ({ page }) => {
  const card = desk(page);
  const requests = [];
  page.on('request', r => { if (r.url().includes('.mp3')) requests.push(r.url()); });
  const choose = card.getByRole('combobox');
  await expect(choose.locator('option')).toHaveCount(9);
  for (const id of ['01', '02', '03', '04', '05', '06', '07', '08', '09']) {
    await choose.selectOption(id);
    if (id === '02') await expect(card.getByRole('button', { name: 'Play Dental drill' })).toBeVisible();
    await expect(card.getByRole('link')).toHaveAttribute('href', '/labs/strange-signals/records/' + id + '/');
    await expect(card.getByRole('slider')).toHaveCount(5);
    expect(await card.evaluate(el => el.aoPlaying() || el.scrollWidth > el.clientWidth + 1)).toBe(false);
  }
  expect(requests).toEqual([]);
});

test('night-shift-2 plays at the cue, seeks, and yields to the cassette', async ({ page, browserName }) => {
  // On Windows WebKit, native MP3 requests can skip the route in fixtures.mjs.
  // Send them to the same real recording that the fixture normally redirects to.
  if (browserName === 'webkit' && process.platform === 'win32' && !process.env.E2E_BASE) {
    await page.evaluate(origin => {
      const proto = HTMLMediaElement.prototype;
      const src = Object.getOwnPropertyDescriptor(proto, 'src');
      Object.defineProperty(proto, 'src', { ...src, set(url) {
        src.set.call(this, url.startsWith('/labs/strange-signals/media/records/') ? origin + url : url);
      } });
    }, LIVE);
  }
  const card = desk(page);
  const time = () => card.evaluate(el => el.aoClock()?.currentTime || 0);
  await card.getByRole('button', { name: 'Play Final mix' }).click();
  await expect.poll(time, { timeout: 20000 }).toBeGreaterThan(64.1);
  const mix = card.getByRole('slider', { name: 'Seek Final mix' });
  await mix.press('Home');
  await expect.poll(time).toBeLessThan(8);
  await card.getByRole('button', { name: 'Play the mix from 1:04' }).click();
  await expect.poll(time, { timeout: 20000 }).toBeGreaterThan(64.1);
  await card.getByRole('button', { name: 'Play Singer alone' }).click();
  await expect.poll(time, { timeout: 20000 }).toBeGreaterThan(0.1);
  await expect(card.getByRole('button', { name: 'Pause Singer alone' })).toBeVisible();
  await page.evaluate(() => document.dispatchEvent(new Event('ao-tape-play')));
  await expect(card.getByRole('button', { name: 'Resume Singer alone' })).toBeVisible();
  expect(await card.evaluate(el => el.aoPlaying())).toBe(false);
});

test('night-shift-3 recovers when a sample is missing', async ({ page }) => {
  const card = desk(page);
  // Native media requests can bypass route() on WebKit. Point the source at
  // a missing resource before starting the same native player.
  await page.evaluate(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/07-field-v1.mp3')) this.src = '/missing-night-shift-sample';
      return play.call(this);
    };
  });
  await card.getByRole('button', { name: 'Play Thunder roll' }).click();
  await expect(card.getByRole('status')).toContainText('Audio unavailable');
  await card.getByRole('combobox').selectOption('01');
  await expect(card.getByRole('status')).toBeEmpty();
});
