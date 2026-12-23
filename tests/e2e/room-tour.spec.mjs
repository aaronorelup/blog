import { expect, test } from './fixtures.mjs';

const url = '/tea-room/';

test('A new visitor can reach a show, choose a room and play a song', async ({ page }) => {
  await page.goto(url);
  await expect(page.getByRole('heading', { name: 'The Tea Room' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollHeight / innerHeight)).toBeLessThan(21);
  await page.getByRole('link', { name: 'Step inside' }).click();
  await expect(page.locator('#tv')).toHaveClass(/active/);
  await page.locator('#episodes button').nth(1).click();
  await expect(page.locator('#ep-story')).toContainText('Moon');
  await expect(page.locator('#watch')).toContainText('Watch episode');
  await expect(page.locator('#episodes button')).toHaveCount(5);
  await page.locator('#episodes button').nth(2).click();
  await expect(page.locator('#ep-title')).toHaveText('Sorry');
  await expect(page.locator('#making')).toHaveAttribute('href', 'https://www.youtube.com/watch?v=L65w-qpeqtM');
  await expect(page.locator('#tv-loop')).toHaveAttribute('src','tv-sorry.webp');
  await page.locator('#tv-channel').click();
  await expect(page.locator('#ep-title')).toContainText('Context Window');
  await expect(page.locator('#tv-loop')).toHaveAttribute('src','tv-context.webp');
  await page.locator('#tv-toggle').click();
  await expect(page.locator('#tv-loop')).toBeHidden();
  await page.locator('#episodes button').last().click();
  await page.locator('#watch').click();
  await expect(page.locator('#viewer img')).toHaveAttribute('alt', 'Touch Move');
  await page.keyboard.press('Escape');
  await page.locator('#mast [data-rooms]').click();
  await page.locator('#directory [href="#music"]').click();
  await expect(page.locator('#music-intro')).toBeVisible();
  await page.locator('#music-intro a[href="#music-2"]').click();
  await expect(page.locator('#tracks button')).toHaveCount(7);
  await expect(page.locator('#tracks')).toContainText('Draw by Ear');
  await expect(page.locator('#tracks')).toContainText('High Bid');
  await page.locator('#listen').click();
  await expect.poll(() => page.locator('audio').evaluate(a => a.currentTime)).toBeGreaterThan(0);
  await page.locator('#next').click();
  await expect(page.locator('#record')).toHaveAttribute('href','/labs/bless-you-in-advance/');
  await expect(page.locator('#tracks button')).toHaveText([
    /Bless You in Advance/, /The Professional Audience/, /Please Take a Number/, /Hold That Floor/, /Keep Warm/, /Leave It In/, /Somebody’s Lost a Dog/
  ]);
  await page.locator('#next').click();
  await expect(page.locator('#film')).toHaveClass(/active/, { timeout: 25_000 });
  expect(await page.locator('audio').evaluate(a => a.paused)).toBe(true);
});

test('The sky opens a picture, keeps the chosen spot and offers the full gallery', async ({ page }) => {
  await page.goto(url + '#sky');
  const sky = page.locator('#constellation button');
  const count = await sky.count();
  expect(count).toBe(22);
  await expect(page.locator('#art')).toHaveClass(/painted/);
  await expect(sky.first()).toBeInViewport();
  await expect.poll(() => sky.locator('img').evaluateAll(images =>
    images.every(image => image.naturalWidth > 0))).toBe(true);
  await sky.first().click();
  const picture = page.locator('#inside img');
  const first = await picture.getAttribute('src');
  await page.keyboard.press('ArrowRight');
  await expect(picture).not.toHaveAttribute('src', first);
  await page.locator('#all-art').click();
  await expect(page.locator('#inside [data-art]')).toHaveCount(82);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#sky$/);
  await expect(sky.first()).toBeVisible();
  const lanterns = () => sky.locator('img').evaluateAll(images => images.map(img => img.getAttribute('src')));
  const firstPage = await lanterns();
  const seen = [...firstPage];
  for (let i = 0; i < 2; i++) {
    await page.locator('#sky-after').click();
    seen.push(...await lanterns());
  }
  expect(seen).toHaveLength(64);
  expect(new Set(seen).size).toBe(64);
  await page.locator('#sky-after').click();
  expect(await lanterns()).toEqual(firstPage);
  await page.locator('#shuffle').click();
  expect(await lanterns()).not.toEqual(firstPage);
  const candy = page.locator('#sky-groups button');
  await candy.nth(1).click();
  await expect(sky).toHaveText([
    'Ichigo and the snail', 'A town in gold leaf', 'Four seasons in the garden', 'Wind for the kite',
    'The reader in the window', 'A rare strike', 'Walking into a painting', 'One leaf in Ohori Park',
    'At arm’s length', 'A light for Nettle Pye', 'Land speed record', 'A shadow on the workshop floor',
    'Lanterns on the river', 'Story time'
  ]);
  await expect(page.locator('#sky-note')).toContainText('24/7 on my own GPU');
  await expect(page.locator('#sky-after')).toBeHidden();
  await sky.nth(2).click();
  await expect(page.locator('#inside h3')).toHaveText('Four seasons in the garden');
  await expect(page.locator('.season-switch')).toBeVisible();
  await page.keyboard.press('Escape');
  await sky.nth(9).click();
  await expect(page.locator('.light-study img')).toBeVisible();
  await expect(page.locator('.candy-note')).toContainText('normal map');
  await page.locator('#all-art').click();
  await expect(page.locator('#inside [data-art]')).toHaveCount(14);
});

test('Candy lets visitors compare motion, zoom to the reader and direct Jefrie', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(url + '?gallery=candy#sky');
  await page.locator('#constellation button').filter({ hasText:'Wind for the kite' }).click();
  await expect(page.locator('.study-pair-labels span')).toHaveText(['With Blender motion','Words alone']);
  await page.locator('[data-trial="apples"]').click();
  await expect(page.locator('.study-strip img')).toHaveAttribute('alt', /Apples/);
  await page.locator('#next-art').click();
  const zoom=page.getByRole('slider',{name:'Zoom into the window'});
  await zoom.press('End');
  await expect(zoom).toHaveAttribute('aria-valuetext','256×');
  await zoom.press('ArrowLeft');
  await expect(zoom).not.toHaveAttribute('aria-valuetext','256×');
  await page.locator('.study-original').click();
  await expect(page.locator('.study-original')).toHaveAttribute('aria-pressed','true');
  await page.locator('#next-art').click();
  await page.locator('.strike-explore').click();
  await expect(page.locator('#strike-menu [data-move]')).toHaveCount(13);
  await page.locator('[data-move="AAL"]').click();
  await expect(page.locator('.strike-label')).toContainText('Lightning');
  await page.locator('#prev-art').click();
  await expect(page.locator('#inside h3')).toHaveText('The reader in the window');
  await expect(page.locator('.strike')).toHaveCount(0);
});

test('Candy videos, the workshop and the river are playable from the same viewer', async ({ page }) => {
  await page.goto(url + '?gallery=candy#sky');
  await page.locator('#constellation button').filter({hasText:'Land speed record'}).click();
  const film=page.locator('.experiment-media video');
  await expect(film).toHaveAttribute('src','/media/tea/candy/land-speed-record.mp4');
  await expect.poll(()=>film.evaluate(v=>v.currentTime)).toBeGreaterThan(.05);
  await page.locator('#next-art').click();
  await expect(page.locator('.panorama canvas')).toBeVisible();
  await expect(page.locator('.panorama img')).toHaveAttribute('src',/050\.webp$/);
  await page.locator('#next-art').click();
  const sound=page.locator('.panorama button');
  await expect(sound).toHaveAttribute('aria-pressed','false');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed','true');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed','false');
  await page.locator('#next-art').click();
  await expect(film).toHaveAttribute('src','/media/tea/candy/story-time.mp4');
  await expect(film).toHaveJSProperty('muted',false);
  await page.locator('.story-start').click();
  await expect.poll(()=>film.evaluate(v=>v.currentTime)).toBeGreaterThan(.05);
  await page.locator('#next-art').click();
  await expect(page.locator('#inside h3')).toHaveText('Ichigo and the snail');
});

test('The basement has selectable projects and a way back without scrolling', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(url + '#projects');
  await page.locator('#drawers button').filter({ hasText: 'Tools' }).click();
  await page.locator('#samples button').filter({ hasText: 'Wordhord' }).click();
  await expect(page.locator('#sample a')).toHaveAttribute('href', 'https://github.com/aaronorelup/wordhord');
  await page.keyboard.press('End');
  await expect(page.locator('#about')).toHaveClass(/active/);
  await page.locator('#next').click();
  await expect(page).toHaveURL(new URL('/',page.url()).href);
});

test('The book and the house support keyboard steps and chapter links', async ({ page }) => {
  await page.goto(url + '#learning');
  await expect(page.locator('#learning')).toHaveClass(/painted|unavailable/);
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/#learning-2$/, { timeout: 25_000 });
  await page.locator('#mast [data-rooms]').click();
  await page.locator('#directory [href="#site"]').click();
  await expect(page.locator('#site')).toHaveClass(/active/, { timeout: 25_000 });
  await expect(page.locator('#site-post')).toHaveAttribute('href', '/ledger/what-my-website-runs-on/');
  await page.locator('#steps button').last().click();
  await expect(page).toHaveURL(/#site-3$/, { timeout: 25_000 });
  await expect(page.locator('#site-extra')).toHaveAttribute('href', '/stats/');
  await expect(page.locator('html')).not.toHaveClass(/travelling/, { timeout: 25_000 });
  await expect(page.locator('#site')).toHaveClass(/painted|unavailable/);
  if (await page.locator('#site.painted').count()) {
    await page.locator('a.st-chip[href="#projects"]').click();
    await expect(page.locator('#projects')).toHaveClass(/active/, { timeout: 30_000 });
  }
});

test('A burst of wheel input starts one glide, with no initial document jump', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Desktop wheel input');
  await page.goto(url);
  await expect(page.locator('#home')).toHaveClass(/active/);
  await page.mouse.move(740, 440);
  await page.mouse.wheel(0, 8);
  await page.mouse.wheel(0, 600);
  await expect(page.locator('html')).toHaveClass(/travelling/);
  await page.mouse.wheel(0, 500);
  await page.mouse.wheel(0, 500);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator('#tv')).toHaveClass(/active/, { timeout: 20_000 });
  await expect(page.locator('html')).not.toHaveClass(/travelling/);
  await expect(page).toHaveURL(/#tv$/);
});

test('Megabonk stays on the lobby image and loads neither movie', async ({ page }) => {
  const movies = [];
  page.on('request', request => {
    if (/megabonk-.*\.mp4/.test(request.url())) movies.push(request.url());
  });
  await page.goto(url + '#games-3');
  await expect(page.locator('#games .gm-bonk-still').first()).toHaveAttribute('src', /bonk-lobby\.webp/);
  await expect(page.locator('#games')).toHaveClass(/painted/);
  expect(movies).toEqual([]);
});

test('Megabonk and the first lantern share a scrolling edge', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Desktop motion');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(url + '#games-3');
  await expect(page.locator('#games')).toHaveClass(/painted/);
  await page.locator('#next').click();
  await page.waitForFunction(() => {
    const game = document.querySelector('#games');
    const art = document.querySelector('#art');
    const edge = game.getBoundingClientRect().bottom;
    return edge > 0 && edge < innerHeight && Math.abs(edge - art.getBoundingClientRect().top) < 1 &&
      getComputedStyle(art).opacity === '1' && getComputedStyle(game).opacity === '1';
  });
  await expect(page).toHaveURL(/#art$/, { timeout: 15_000 });
  await expect(page.locator('.art-caption h2')).toContainText('DALL·E 2');
  await expect(page.locator('#passage')).toHaveCount(0);
  await expect(page.locator('#art .gg-pic')).toHaveCount(3);
  await expect(page.locator('#steps button')).toHaveCount(5);
  await expect(page.locator('#steps button').nth(2)).toHaveAttribute('aria-label', 'BloodTailor');
  await expect(page.locator('#steps button').nth(3)).toHaveAttribute('aria-label', 'Echo');
  await page.locator('#enlarge').click();
  await expect(page.locator('.art-caption h2')).toHaveText('Jefrie');
  await expect(page.locator('.gg-frame .paper-layers > div').first()).toBeVisible();
  await page.locator('#enlarge').click();
  await expect(page.locator('#inside .wallpaper')).toBeVisible();
});

test('Each lunar machine has a motion-free view and description', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(url + '#machines');
  const vehicles = page.locator('#vehicles button');
  await expect(vehicles).toHaveCount(6);
  for (const [i, name] of ['DRAY', 'MOLE-1', 'FINCH', 'LOOM', 'PAWN', 'Resupply 6'].entries()) {
    await vehicles.nth(i).click();
    await expect(vehicles.nth(i)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#job')).toContainText(name);
    await expect.poll(() => page.locator('.simulator img').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  }
  await expect(page.locator('.simulator iframe')).toHaveCount(0);
});

test('The projector can pause, change films and open a full film', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(url + '#film');
  const dock = page.locator('#film .fm-controls');
  await expect(dock.locator('.primary')).toHaveAttribute('aria-label', /Jefrie/);
  await dock.locator('[aria-label="Next film"]').click();
  await expect(dock.locator('.primary')).toHaveAttribute('aria-label', /Draw by Ear/);
  await dock.locator('[aria-label="Pause preview"]').click();
  await expect(dock.locator('[aria-label="Play preview"]')).toBeVisible();
  await dock.locator('[aria-label="Next film"]').click();
  await expect(dock.locator('.primary')).toHaveAttribute('aria-label', /Bad\. Very Bad\./);
  const bad = '/media/bad-very-bad/making-of/a/final_720p.mp4';
  await expect(page.locator(`#film video[src="${bad}"]`)).toHaveCount(1);
  await dock.locator('.primary').click();
  await expect(page.locator('#inside video')).toHaveAttribute('src', bad);
  await page.locator('#viewer .close').click();
  await dock.locator('[aria-label="Next film"]').click();
  await expect(dock.locator('.primary')).toHaveAttribute('aria-label', /The Quiet Hour/);
  await expect(page.locator('#film .fm-now-what')).toContainText('Opus 5.5');
  const quietHour = page.locator('#film video[src="/media/three-ai-experiments/fable-opus-quiet-hour.mp4"]');
  await expect(quietHour).toHaveAttribute('poster', /\/fable-opus-quiet-hour\.webp$/);
  await dock.locator('.primary').click();
  await expect(page.locator('#viewer iframe')).toHaveAttribute('src', /9In-Oa7RA40/);
  await page.locator('#viewer .close').click();
  await page.locator('#films').click();
  await expect(page.locator('#inside button strong')).toHaveText([
    'Finding Jefrie’s voice', 'Draw by Ear (Extended Mix)', 'Bad. Very Bad.', 'The Quiet Hour',
    'Inside a changing mind', 'Echo · Excerpt', 'Still on Shift', 'Moonlight at the Waterline'
  ]);
  await page.locator('#inside button').filter({ hasText:'Echo' }).click();
  await expect(page.locator('#inside video')).toHaveAttribute('src', '/media/tea/film/echo.mp4');
  await expect(page.locator('#inside')).toContainText('The Mother’s Voice');
  await page.locator('#viewer .close').click();
  await page.locator('#films').click();
  await page.locator('#inside button').filter({ hasText:'Draw by Ear' }).click();
  await expect(page.locator('#viewer iframe')).toHaveAttribute('src', /kEkIAYg29kY/);
});

test('The tour explains the work in one place and opens the relevant entries', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(url+'#games');
  await expect(page.locator('#games-intro')).toContainText('game developer');
  await page.locator('#next').click();
  await expect(page.locator('#fighter')).toBeVisible();
  await page.goto(url+'#agents');
  await expect(page.locator('.agent-caption p')).toContainText('I write about');
  await page.locator('#steps button').nth(3).click();
  await expect(page.locator('.agent-caption a')).toHaveAttribute('href', '/ledger/the-vocabulary-i-use-to-direct-ai/');
  await expect(page.locator('#fieldnote')).toHaveCount(0);
  await page.goto(url+'#learning');
  await expect(page.locator('.book-caption')).toHaveCount(0);
  await page.goto(url+'#now');
  await expect(page.locator('#now .latest')).toHaveAttribute('href', '/labs/bless-you-in-advance/');
});

test('A room opened at its own address has its pictures', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [room, pictures] of [['tv', '#still, #parlor > img'], ['music', '#sleeves img, #cover'], ['projects', '#sample img'], ['now', '#now .latest img']]) {
    await page.goto('about:blank');
    await page.goto(url + '#' + room);
    await expect(page.locator('#' + room)).toHaveClass(/active/);
    for (const img of await page.locator(pictures).all()) await expect(img, room).toHaveAttribute('src', /./);
  }
});

test('The garden fetches the room next door and nothing further in', async ({ page }) => {
  const asked = [];
  page.on('request', (request) => asked.push(new URL(request.url()).pathname));
  await page.goto(url);
  await expect(page.locator('#still')).toHaveAttribute('src', /./);
  await page.waitForTimeout(1500);
  expect(asked.filter((path) => /\.glb$|\/three|scenes?\/|art\/|film|(toybox|agents|site|learning|games)\S*\.js/.test(path) && !/crimson-coil/.test(path))).toEqual([]);
  await expect(page.locator('#now .latest img')).not.toHaveAttribute('src', /./);
});

// After a deploy an open tab's hashed files are gone, and a browser may keep the answer from a moment one was missing.
// lose() answers 404 for a file until the page is asked for a second time, or for good, and gives back the number of
// times it was. (Neither the load event nor the navigation's type tells: the restart can come before the first load.)
async function lose(page, file, forGood = false) {
  let loads = 0;
  page.on('request', (request) => { if (request.isNavigationRequest() && request.frame() === page.mainFrame()) loads++; });
  await page.route(file, (route) => (forGood || loads < 2 ? route.fulfill({ status: 404, body: '' }) : route.fallback()));
  return () => loads;
}

test('A tour whose own code went missing starts again', async ({ page }) => {
  const loads = await lose(page, /tea-room\/chunk\.\w+\.js/);
  await page.goto(url + '#music-2');
  await expect(page.locator('#music')).toHaveClass(/active/);
  expect(loads()).toBe(2);
  await expect(page).toHaveURL(/#music-2$/);
});

test('A toy box whose code went missing starts again at the toy box', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const loads = await lose(page, /tea-room\/play\.\w+\.js/);
  await page.goto(url + '#toybox');
  await expect.poll(loads).toBe(2);
  await expect(page.locator('#toybox')).toHaveClass(/painted/, { timeout: 25_000 });   // before its first frame nothing in it is hidden yet
  await expect(page.locator('#toybox .tb-gl')).toBeVisible({ timeout: 25_000 });
  await expect(page.locator('#toybox')).not.toHaveClass(/flat-toys/);
  await expect(page).toHaveURL(/#toybox$/);
});

test('A picture whose code went missing is open again after the reload', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const loads = await lose(page, /tea-room\/strike\.\w+\.js/);
  await page.goto(url + '?gallery=candy#sky');
  await page.locator('#constellation button').filter({ hasText: 'A rare strike' }).click();
  await expect(page.locator('#viewer[open] .strike')).toBeVisible();
  expect(loads()).toBe(2);
});

test('Code that stays missing starts the page again once, and the buttons still answer', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const loads = await lose(page, /tea-room\/film\.\w+\.js/, true);
  await page.goto(url + '#film');
  await expect(page.locator('#film')).toHaveClass(/unavailable/);
  await page.locator('#films').click();
  await expect(page.locator('#viewer[open] a')).toHaveAttribute('href', '/ledger/every-ai-film-so-far/');
  expect(loads()).toBe(2);
});
