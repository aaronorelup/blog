// The Christmas look's switch (src/data/season.js) and its one decision, the pre-paint script chrome/Head.astro
// inlines (src/lib/season.js), run here as a page runs it: the window's first and last days by the visitor's own
// calendar, the switch over the dates, the ?christmas= preview over both (kept for the tab), blocked storage; what it
// loads in season and that it loads nothing out of it. Then the homepage's winter: its colours join both palettes,
// and the winter itself keeps the contract the scene builds it by.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { CHRISTMAS } from '../../src/data/season.js';
import { seasonScript, seasonShips } from '../../src/lib/season.js';

// The table below is this season's: run on these values whatever the file ships, so a flip of the switch keeps it.
const SEASON = { ...CHRISTMAS, switch: 'auto', from: '2026-12-11', until: '2027-01-06' };

const at = (y, m, d, h = 12) => new Date(y, m - 1, d, h);
const CSS = '/_astro/season.abc123.css';

// Head.astro's script in a stand-in page: <html>'s attributes, what it appends to <head>, the tab's storage and the
// address. `tab` is the tab's sessionStorage, shared between the page() calls of one test that pass it.
function page({ now, search = '', blocked = false, over = {}, tab = new Map() }) {
  const dataset = {}, added = [];
  const RealDate = Date;
  const store = {
    getItem: (k) => { if (blocked) throw new Error('blocked'); return tab.has(k) ? tab.get(k) : null; },
    setItem: (k, v) => { if (blocked) throw new Error('blocked'); tab.set(k, v); },
  };
  const sandbox = {
    document: {
      documentElement: { dataset },
      createElement: (tag) => { const el = { tag, attrs: {} }; el.setAttribute = (k, v) => { el.attrs[k] = v; }; return el; },
      head: { append: (...els) => added.push(...els) },
    },
    sessionStorage: store,
    location: { search },
    URLSearchParams,
    Date: class extends RealDate { constructor(...a) { super(...(a.length ? a : [now.getTime()])); } },
  };
  vm.runInNewContext(seasonScript({ ...SEASON, ...over }, CSS), sandbox);
  return { on: dataset.season === 'christmas', dataset, added };
}
const on = (o) => page(o).on;

test("the shipped switch is one the build takes (a flip, or next year's dates, passes too)", () => {
  assert.ok(['auto', 'on', 'off', 'preview'].includes(CHRISTMAS.switch));
  assert.match(CHRISTMAS.from, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(CHRISTMAS.until, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(CHRISTMAS.from <= CHRISTMAS.until);
  assert.doesNotThrow(() => seasonShips(CHRISTMAS));
});

test('auto: on from the first day to the last, both included, by the local calendar', () => {
  assert.equal(on({ now: at(2026, 12, 10, 23) }), false);
  assert.equal(on({ now: at(2026, 12, 11, 0) }), true);
  assert.equal(on({ now: at(2026, 12, 25) }), true);
  assert.equal(on({ now: at(2026, 12, 31, 23) }), true);
  assert.equal(on({ now: at(2027, 1, 1, 0) }), true);
  assert.equal(on({ now: at(2027, 1, 6, 23) }), true);
  assert.equal(on({ now: at(2027, 1, 7, 0) }), false);
  assert.equal(on({ now: at(2026, 11, 30) }), false);
  assert.equal(on({ now: at(2027, 12, 25) }), false, 'not next Christmas: a new season needs new dates');
});

test("'on' beats the dates, 'preview' needs the address, and the address beats all", () => {
  const xmas = at(2026, 12, 25), spring = at(2027, 3, 1);
  assert.equal(on({ now: spring, over: { switch: 'on' } }), true);
  assert.equal(on({ now: xmas, over: { switch: 'preview' } }), false, 'preview: no visitor sees it, even at Christmas');
  assert.equal(on({ now: xmas, over: { switch: 'preview' }, search: '?christmas=on' }), true);
  assert.equal(on({ now: xmas, search: '?christmas=off' }), false);
  assert.equal(on({ now: spring, search: '?christmas=off' }), false);
  assert.equal(on({ now: spring, search: '?christmas=on' }), true);
  assert.equal(on({ now: xmas, search: '?x=1&christmas=on' }), true);
  assert.equal(on({ now: xmas, search: '?christmas=maybe' }), true, 'a value it does not know changes nothing');
  assert.equal(on({ now: xmas, blocked: true }), true, 'blocked storage is no choice');
  assert.equal(on({ now: spring, blocked: true, search: '?christmas=on' }), true, 'the address still works');
});

test('the address is kept for the tab: a preview carries on to the next page, and off does too', () => {
  const tab = new Map(), xmas = at(2026, 12, 25), preview = { switch: 'preview' };
  assert.equal(on({ now: xmas, over: preview, tab, search: '?christmas=on' }), true);
  assert.equal(on({ now: xmas, over: preview, tab }), true, 'the next page, no parameter');
  assert.equal(on({ now: xmas, over: preview, tab, search: '?christmas=off' }), false);
  assert.equal(on({ now: xmas, over: preview, tab }), false);
  assert.equal(on({ now: xmas, tab }), false, 'off for the tab, even in season');
  assert.equal(on({ now: xmas }), true, 'a new tab starts afresh');
});

test('in season it marks <html> and adds the stylesheet, render-blocking; out of season nothing', () => {
  const p = page({ now: at(2026, 12, 20) });
  assert.deepEqual({ ...p.dataset }, { season: 'christmas' });
  assert.equal(p.added.length, 1);
  const [link] = p.added;
  assert.deepEqual([link.tag, link.rel, link.href, link.attrs.blocking], ['link', 'stylesheet', CSS, 'render']);
  assert.doesNotMatch(seasonScript(SEASON, CSS), /(?:src|href)=\s*["'`]/, 'no quoted src or href a pattern could take for the page\'s own');
  const out = page({ now: at(2027, 1, 7) });
  assert.deepEqual({ ...out.dataset }, {});
  assert.equal(out.added.length, 0);
});

test("the build carries the script while the season can still come round, and never with the switch off", () => {
  const utc = (iso) => new Date(iso);
  assert.equal(seasonShips(SEASON, utc('2026-12-01T00:00:00Z')), true, 'before the season: it must turn itself on');
  assert.equal(seasonShips(SEASON, utc('2026-12-25T00:00:00Z')), true);
  assert.equal(seasonShips(SEASON, utc('2027-01-07T11:59:59Z')), true, 'UTC-12 is still on 6 January');
  assert.equal(seasonShips(SEASON, utc('2027-01-07T23:59:59Z')), true, 'half a day of margin after that');
  assert.equal(seasonShips(SEASON, utc('2027-01-08T00:00:00Z')), false, 'the next build ships none of it');
  assert.equal(seasonShips({ ...SEASON, switch: 'off' }, utc('2026-12-25T00:00:00Z')), false);
  assert.equal(seasonShips({ ...SEASON, switch: 'on' }, utc('2027-06-01T00:00:00Z')), true);
  assert.equal(seasonShips({ ...SEASON, switch: 'preview' }, utc('2027-06-01T00:00:00Z')), true);
});

test('a switch or a date typed wrong fails the build', () => {
  const now = new Date('2026-12-20T00:00:00Z');
  for (const over of [{ switch: 'Off' }, { switch: 'yes' }, { from: '2026-12-9' }, { until: '2027-1-6' }, { from: '2027-01-07' }]) {
    assert.throws(() => seasonShips({ ...SEASON, ...over }, now), /src\/data\/season\.js CHRISTMAS/, JSON.stringify(over));
    assert.throws(() => seasonScript({ ...SEASON, ...over }, CSS), /CHRISTMAS/);
  }
});

test("a season's colours join both palettes, and a key with one mode only is refused", async () => {
  const { P, addColours, setPalette } = await import('../../src/scripts/home/scene/palette.js');
  setPalette(0);
  const wall = P.wall;
  addColours({ testSnow: 0xF4F1EA }, { testSnow: 0xC9CFE0 });
  setPalette(0);
  assert.equal(P.testSnow, 0xF4F1EA);
  assert.equal(P.wall, wall, 'the rest of the palette is untouched');
  setPalette(1);
  assert.equal(P.testSnow, 0xC9CFE0);
  assert.throws(() => addColours({ onlyDay: 1 }, {}), /onlyDay needs a day and a night value/);
});

test("the homepage's winter keeps the scene's contract", async () => {
  const winter = (await import('../../src/scripts/home/scene/xmas/winter.js')).default;
  assert.deepEqual(Object.keys(winter.colours.day).sort(), Object.keys(winter.colours.night).sort(), 'every colour in both modes');
  assert.equal(typeof winter.build, 'function');
  if (winter.particles) for (const k of ['build', 'set', 'update']) assert.equal(typeof winter.particles[k], 'function', k);
});
