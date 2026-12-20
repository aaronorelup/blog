import { test, expect } from './fixtures.mjs';

// Reproduce the first layout of a hidden or background tab. In an unsized
// canvas drawImage/getImageData can throw before the next frame is scheduled.
for (const [id, title, start, clock] of [
  ['19', 'Fall School', '#go', '#time'],
  ['20', 'The Moth Meridian', '#go', null],
  ['21', 'Final Passage', '#west', '#clock'],
]) {
  test('gallery-' + id + ' · ' + title + ' starts after a zero-sized frame', async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const path = '/labs/strange-signals/play/' + id + '/';
    await page.route('**' + path, async route => {
      const response = await route.fetch();
      const style = '<style id="unsized">iframe{width:0!important;height:0!important}</style>';
      const body = (await response.text()).replace('</head>', style + '</head>');
      await route.fulfill({ response, body });
    });
    await page.goto(path);
    const stage = page.locator('iframe');
    await expect(stage).toHaveJSProperty('hidden', false);
    await stage.evaluate(async frame => {
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
      if (frame.clientWidth || frame.clientHeight) throw Error('Expected a zero-sized stage');
      document.querySelector('#unsized').remove();
    });
    const game = page.frameLocator('iframe');
    await game.locator(start).click();
    if (clock) {
      await expect(game.locator(clock)).toHaveText(/^1:\d\d$/);
    } else {
      // The Moth Meridian paints its clock directly on the lens.
      const canvas = game.locator('#lens');
      const sample = () => canvas.evaluate(el => {
        const small = document.createElement('canvas');
        small.width = small.height = 48;
        small.getContext('2d').drawImage(el, 0, 0, 48, 48);
        return small.toDataURL();
      });
      const before = await sample();
      await page.keyboard.down('ArrowRight');
      await expect.poll(async () => (await sample()) !== before).toBe(true);
      await page.keyboard.up('ArrowRight');
    }
    expect(errors).toEqual([]);
  });
}

test('gallery-quiet · the film and bath controls still work without Web Audio', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    for (const key of ['AudioContext', 'webkitAudioContext']) {
      Object.defineProperty(window, key, { value: undefined, configurable: true });
    }
  });
  await page.goto('/labs/strange-signals/play/05/');
  const artwork = page.frameLocator('iframe');
  await artwork.locator('#play').click();
  await expect(artwork.locator('#time')).toHaveText(/^0:0[1-9]$/);
  await artwork.locator('#play').click();
  await expect(artwork.locator('#play')).toHaveText('Resume');
  await page.goto('/labs/strange-signals/play/23/');
  await artwork.locator('#k3').click();
  await expect(artwork.locator('#cue')).toHaveText('');
  expect(errors).toEqual([]);
});
