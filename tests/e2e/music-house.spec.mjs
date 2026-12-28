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
  await spin.click({ position: { x: 8, y: 20 } });   // on its number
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

test('music-9 · the directory finds a song and plays it', async ({ page }) => {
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
  await board.getByRole('searchbox').fill('bainha');
  await board.locator('li:visible button').click();
  await expect(board).toBeHidden();
  await expect(page.locator('.mu-where')).toHaveAttribute('href', /#night$/);
  await expect(page.locator('.window.is-on')).toBeInViewport();
  // A part of a set can be looked up, and Enter plays it. The board forgets the last search.
  await page.getByRole('button', { name: 'Directory', exact: true }).click();
  await expect(board.locator('li:visible')).toHaveCount(songs + films);
  await expect(board.locator('[aria-current=true]')).toContainText('A Bainha do Dia');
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

test('music-10 · a set heard to its end moves the clock, and the clock remembers', async ({ page }) => {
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
  await page.reload();
  await expect(page.locator('.house-clock')).toHaveText('2:01');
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

test('music-16 · a strip of parts is the whole set: press it anywhere, or drag, and the set goes there', async ({ page }) => {
  await quiet(page);
  await page.goto('/music/');
  await expect(page.locator('.ear')).toBeVisible();
  const at = async () => Number(await slider(page).inputValue());
  const spin = page.locator('#keep-warm .part').nth(5), next = page.locator('#keep-warm .part').nth(8);
  await spin.scrollIntoViewIfNeeded();
  const span = async (part) => [Number(await part.getAttribute('data-at')), Number(await part.getAttribute('data-end'))];
  const [from, end] = await span(spin), box = await spin.boundingBox();
  await page.mouse.move(box.x + box.width * .75, box.y + box.height / 2);
  await expect(page.locator('#keep-warm .needle')).toHaveCSS('opacity', '1');
  await page.mouse.click(box.x + box.width * .75, box.y + box.height / 2);
  await expect(page.locator('.mu-part')).toHaveText('Spin');
  expect(Math.abs(await at() - (from + (end - from) * .75))).toBeLessThan(3);
  const [far, last] = await span(next), to = await next.boundingBox();
  await page.mouse.down();
  await page.mouse.move(to.x + to.width * .3, to.y + 10, { steps: 4 });
  await page.mouse.move(to.x + to.width * .5, to.y + 10, { steps: 4 });
  await page.mouse.up();
  await expect(page.locator('.mu-part')).toHaveText('Defrost');
  expect(Math.abs(await at() - (far + (last - far) * .5))).toBeLessThan(3);
});

test('music-17 · listening at the walls, the page rides down by itself until somebody takes over', async ({ page }) => {
  await quiet(page);
  await page.goto('/music/');
  await expect(page.locator('.ear')).toBeVisible();
  const top = () => page.evaluate(() => document.querySelector('.pc-scroll').scrollTop);
  const ride = page.locator('.hearing .ride');
  await page.locator('.ear').click();
  await expect(ride).toHaveAttribute('aria-label', 'Stay on this floor');
  await expect.poll(top).toBeGreaterThan(60);
  await page.mouse.move(400, 300);
  await page.mouse.wheel(0, 40);
  await expect(ride).toHaveAttribute('aria-label', 'Ride down');
  await page.waitForTimeout(400);
  const rest = await top();
  await page.waitForTimeout(500);
  expect(await top()).toBe(rest);
  await expect(page.locator('.ear')).toHaveAttribute('aria-pressed', 'true');   // still listening
  await ride.click();
  await expect.poll(top).toBeGreaterThan(rest + 40);
  await page.locator('.hearing .leave').click();
  await expect(page.locator('.hearing')).toBeHidden();
  const left = await top();
  await page.waitForTimeout(400);
  expect(Math.abs(await top() - left)).toBeLessThan(3);
});

test('music-18 · the elevator goes down the window as you go down the building, and names the floor beside it', async ({ page }) => {
  await page.goto('/music/');
  await expect(page.locator('.ear')).toBeVisible();
  const car = (share) => page.evaluate(async (share) => {
    const s = document.querySelector('.pc-scroll');
    s.scrollTop = share * (s.scrollHeight - s.clientHeight);
    await new Promise((ok) => setTimeout(ok, 200));
    const box = s.getBoundingClientRect(), r = document.querySelector('.car').getBoundingClientRect(), y = (r.top + r.bottom) / 2;
    const beside = [...document.querySelectorAll('.floor[data-floor]')].find((f) => f.getBoundingClientRect().bottom > y);
    return { y: (y - box.top) / box.height, says: document.querySelector('.car b').textContent, beside: beside.dataset.floor };
  }, share);
  const stops = [];
  for (const share of [.12, .35, .6, .85, 1]) stops.push(await car(share));
  for (const [i, stop] of stops.entries()) {
    expect(stop.says).toBe(stop.beside);
    if (i) expect(stop.y).toBeGreaterThan(stops[i - 1].y);
  }
  expect(stops[0].y).toBeLessThan(.4);
  expect(stops.at(-1).y).toBeGreaterThan(.65);
  expect(stops.at(-1).says).toBe('B2');
});

test('music-19 · every release hangs its own cover, and a window wider than the tower looks out on the city', async ({ page }, { project }) => {
  test.skip(project.use.isMobile === true, 'a phone is never that wide');
  await page.goto('/music/');
  await expect(page.locator('.ear')).toBeVisible();
  const covers = await page.locator('.framed img').evaluateAll((all) => all.map((i) => i.getAttribute('src')));
  expect(covers.length).toBe(await page.locator('.mu-set, .flat').count());
  expect(new Set(covers).size).toBe(covers.length);
  await expect(page.locator('.city')).toBeHidden();
  await page.setViewportSize({ width: 2300, height: 1100 });
  await expect(page.locator('.city')).toHaveClass(/is-built/);
  const near = page.locator('.city .near.a');
  const roof = (await near.boundingBox()).y;
  const wide = () => page.evaluate(() => { const s = document.querySelector('.pc-scroll'); return s.scrollWidth - s.clientWidth; });
  expect(await wide()).toBe(0);
  // The plate with the floors is the tower's roof: as wide as the tower and its outer walls, not as the window.
  const plate = await page.locator('.roof nav').boundingBox(), tower = await page.locator('.building').boundingBox();
  expect(plate.x).toBeCloseTo(tower.x - 10, 0);
  expect(plate.width).toBeCloseTo(tower.width + 20, 0);
  // On the way down the houses rise, and their street ends where the cellars begin.
  await page.locator('#race').evaluate((el) => el.scrollIntoView());
  await expect.poll(async () => (await near.boundingBox()).y).toBeLessThan(roof - 400);
  const street = await near.boundingBox(), cellar = await page.locator('#race').boundingBox();
  expect(Math.abs(street.y + street.height - cellar.y)).toBeLessThan(3);
});

test('music-20 · through the opened door the recording comes up to full volume, not all at once', async ({ page }) => {
  await page.route(/\.mp3$/, (route) => route.fulfill({ contentType: 'audio/wav', body: silence(route.request().url().includes('/walls/') ? 13 : 1300, 3000) }));
  await page.goto('/music/');
  const deck = (what) => page.evaluate((key) => document.querySelector('.mu-player audio')[key], what);
  await page.locator('.ear').click();
  await expect(page.locator('.part.is-heard')).toHaveCount(1);
  await page.evaluate(() => {
    window.heard = [];
    document.querySelector('.mu-player audio').addEventListener('volumechange', (e) => window.heard.push(e.target.volume));
  });
  await page.locator('.hearing').getByRole('button', { name: 'Open the door' }).click();
  await expect.poll(() => deck('paused')).toBe(false);
  await expect.poll(() => deck('volume'), { timeout: 5000 }).toBe(1);
  const heard = await page.evaluate(() => window.heard);
  expect(heard.filter((v) => v > .05 && v < .95).length).toBeGreaterThan(5);
  await page.locator('#keep-warm .part').nth(1).press('Space');     // chosen by hand: at once
  await page.waitForTimeout(150);
  expect(await deck('volume')).toBe(1);
});

test('music-21 · pull the elevator and the page goes along; let go and it stops at a floor', async ({ page }) => {
  await quiet(page);
  await page.goto('/music/');
  await expect(page.locator('.ear')).toBeVisible();
  const car = page.locator('.car'), board = page.getByRole('dialog', { name: 'Directory' });
  const now = () => page.evaluate(() => {
    const s = document.querySelector('.pc-scroll'), box = s.getBoundingClientRect(), f = document.querySelector('.floor.here').getBoundingClientRect(), c = document.querySelector('.car').getBoundingClientRect();
    return { top: s.scrollTop, end: s.scrollHeight - s.clientHeight, says: document.querySelector('.car b').textContent, y: c.top + c.height / 2,
      // As much of the floor in the window as there can be, and the car beside it.
      seen: Math.min(f.bottom, box.bottom) - Math.max(f.top, box.top), most: Math.min(f.height, box.height), beside: c.top >= f.top - 2 && c.bottom <= f.bottom + 2 };
  });
  const rest = async () => { let was; await expect.poll(async () => { const at = (await now()).top, still = at === was; was = at; return still; }, { intervals: [150] }).toBe(true); return now(); };
  const grab = async () => { const b = await car.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  await page.evaluate(() => { document.querySelector('.pc-scroll').scrollTop = 1500; });
  await page.waitForTimeout(200);
  // Listening, it rides by itself. A hand on the car ends that.
  await page.locator('.ear').evaluate((el) => el.click());
  await expect(page.locator('.hearing .ride')).toHaveAttribute('aria-label', 'Stay on this floor');
  let [x, y] = await grab();
  await page.mouse.move(x, y + 60, { steps: 6 });
  await page.mouse.move(x, y + 120, { steps: 6 });
  await expect(page.locator('.hearing .ride')).toHaveAttribute('aria-label', 'Ride down');
  const held = await rest();
  expect(held.top).toBeGreaterThan(2200);
  expect(Math.abs(held.y - (y + 120))).toBeLessThan(12);   // under the hand
  await page.mouse.up();
  const stop = await rest();
  expect(stop.says).toBe(held.says);
  expect(stop.beside).toBe(true);
  expect(stop.most - stop.seen).toBeLessThan(3);
  await expect(board).toBeHidden();   // a pull is no press
  // Up past the top floor is the roof, and further down than the window is long the cellar.
  [x, y] = await grab();
  await page.mouse.move(x, y - 60, { steps: 6 });
  await page.mouse.move(x, 2, { steps: 6 });
  await expect.poll(async () => (await now()).top).toBeLessThan(2);
  await page.mouse.up();
  expect((await rest()).top).toBeLessThan(2);
  await page.evaluate(() => { document.querySelector('.pc-scroll').scrollTop = 900; });
  await page.waitForTimeout(200);
  [x, y] = await grab();
  await page.mouse.move(x, page.viewportSize().height - 2, { steps: 12 });
  await expect.poll(async () => { const { top, end } = await now(); return end - top; }, { timeout: 15000 }).toBeLessThan(3);
  await page.mouse.up();
  expect((await rest()).says).toBe('B2');
  await car.click();
  await expect(board).toBeVisible();
});
