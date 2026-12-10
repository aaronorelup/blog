// The Christmas look's switch (src/data/season.js) and its one decision, the pre-paint script chrome/Head.astro
// inlines (src/lib/season.js), run here as a page runs it: the window's first and last days by the visitor's own
// calendar, the master switch over the dates, the visitor's stored choice over the window, the ?christmas= preview
// over both, blocked storage; what it loads in season and that it loads nothing out of it. Then the homepage scene's
// snowy palette swapping in and back.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { CHRISTMAS } from '../../src/data/season.js';
import { seasonKey, seasonScript, seasonShips } from '../../src/lib/season.js';

// The table below is this season's: run on these values whatever the file ships, so a flip of the switch keeps it.
const SEASON = { ...CHRISTMAS, id: 'christmas-2026', switch: 'auto', from: '2026-12-09', until: '2027-01-06' };

const at = (y, m, d, h = 12) => new Date(y, m - 1, d, h);
const CSS = '/_astro/season.abc123.css', JS = '/_astro/season.def456.js';

// Head.astro's script in a stand-in page: <html>'s attributes, what it appends to <head>, storage and the address.
function page({ now, stored = null, search = '', blocked = false, over = {} }) {
  const dataset = {}, added = [];
  const RealDate = Date;
  const sandbox = {
    document: {
      documentElement: { dataset },
      createElement: (tag) => { const el = { tag, attrs: {} }; el.setAttribute = (k, v) => { el.attrs[k] = v; }; return el; },
      head: { append: (...els) => added.push(...els) },
    },
    localStorage: { getItem: (k) => { if (blocked) throw new Error('blocked'); return k === seasonKey(SEASON) ? stored : null; } },
    location: { search },
    URLSearchParams,
    Date: class extends RealDate { constructor(...a) { super(...(a.length ? a : [now.getTime()])); } },
  };
  vm.runInNewContext(seasonScript({ ...SEASON, ...over }, CSS, JS), sandbox);
  return { offer: 'seasonOffer' in dataset, on: dataset.season === 'christmas', dataset, added };
}
const state = (o) => { const p = page(o); return { offer: p.offer, on: p.on }; };
const ON = { offer: true, on: true }, OFF = { offer: false, on: false }, PUT_AWAY = { offer: true, on: false };

test("the shipped switch is one the build takes (a flip to on or off, or next year's dates, passes too)", () => {
  assert.ok(['auto', 'on', 'off'].includes(CHRISTMAS.switch));
  assert.match(CHRISTMAS.from, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(CHRISTMAS.until, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(CHRISTMAS.from <= CHRISTMAS.until);
  assert.doesNotThrow(() => seasonShips(CHRISTMAS));
  assert.equal(seasonKey(CHRISTMAS), `season-${CHRISTMAS.id}`);
});

test('auto: on from the first day to the last, both included, by the local calendar', () => {
  assert.deepEqual(state({ now: at(2026, 12, 8, 23) }), OFF);
  assert.deepEqual(state({ now: at(2026, 12, 9, 0) }), ON);
  assert.deepEqual(state({ now: at(2026, 12, 25) }), ON);
  assert.deepEqual(state({ now: at(2026, 12, 31, 23) }), ON);
  assert.deepEqual(state({ now: at(2027, 1, 1, 0) }), ON);
  assert.deepEqual(state({ now: at(2027, 1, 6, 23) }), ON);
  assert.deepEqual(state({ now: at(2027, 1, 7, 0) }), OFF);
  assert.deepEqual(state({ now: at(2026, 11, 30) }), OFF);
  assert.deepEqual(state({ now: at(2027, 12, 25) }), OFF, 'not next Christmas: a new season needs new dates');
});

test("'on' beats the dates; the visitor beats the dates; the address beats all", () => {
  const xmas = at(2026, 12, 25), spring = at(2027, 3, 1);
  assert.deepEqual(state({ now: spring, over: { switch: 'on' } }), ON);
  assert.deepEqual(state({ now: xmas, stored: 'off' }), PUT_AWAY);
  assert.deepEqual(state({ now: xmas, stored: 'on' }), ON);
  assert.deepEqual(state({ now: xmas, search: '?christmas=off' }), PUT_AWAY);
  assert.deepEqual(state({ now: spring, search: '?christmas=off' }), OFF);
  assert.deepEqual(state({ now: spring, search: '?christmas=on' }), ON);
  assert.deepEqual(state({ now: xmas, search: '?x=1&christmas=on' }), ON);
  assert.deepEqual(state({ now: xmas, stored: 'off', search: '?christmas=on' }), ON);
  assert.deepEqual(state({ now: xmas, stored: 'off', search: '?christmas=maybe' }), PUT_AWAY);
  assert.deepEqual(state({ now: xmas, blocked: true }), ON, 'blocked storage is no choice');
});

test('offered, it names the season, adds the stylesheet (render-blocking) and, once that has loaded, the switch', () => {
  const p = page({ now: at(2026, 12, 20) });
  assert.deepEqual({ ...p.dataset }, { seasonOffer: 'christmas-2026', season: 'christmas' });
  assert.equal(p.added.length, 1, 'the switch waits for its stylesheet');
  const [link] = p.added;
  assert.deepEqual([link.tag, link.rel, link.href, link.attrs.blocking], ['link', 'stylesheet', CSS, 'render']);
  link.onload();
  const [, script] = p.added;
  assert.deepEqual([script.tag, script.type, script.src], ['script', 'module', JS]);
  const away = page({ now: at(2026, 12, 20), stored: 'off' });
  away.added[0].onload();
  assert.equal(away.added.length, 2, 'put away, the switch still needs both');
  assert.doesNotMatch(seasonScript(SEASON, CSS, JS), /(?:src|href)=\s*["'`]/, 'no quoted src or href a pattern could take for the page\'s own');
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
});

test('a switch, a date or an id typed wrong fails the build', () => {
  const now = new Date('2026-12-20T00:00:00Z');
  for (const over of [{ switch: 'Off' }, { switch: 'yes' }, { from: '2026-12-9' }, { until: '2027-1-6' },
    { from: '2027-01-07' }, { id: 'Christmas 2026' }]) {
    assert.throws(() => seasonShips({ ...SEASON, ...over }, now), /src\/data\/season\.js CHRISTMAS/, JSON.stringify(over));
    assert.throws(() => seasonScript({ ...SEASON, ...over }, CSS, JS), /CHRISTMAS/);
  }
});

test("the homepage's garden: snow swaps in for both palettes and swaps back exactly", async () => {
  const { P, setPalette, setWinter } = await import('../../src/scripts/home/scene/palette.js');
  setPalette(0);
  const day = { ...P };
  setPalette(1);
  const night = { ...P };
  setWinter(true);
  setPalette(0);
  assert.notEqual(P.petal, day.petal, 'the blossom is snow by day');
  assert.notEqual(P.grass, day.grass);
  assert.equal(P.wall, day.wall, 'the tea house keeps its colour');
  setPalette(1);
  assert.notEqual(P.roof, night.roof, 'snow on the roof at night');
  setWinter(false);
  setPalette(0);
  assert.deepEqual({ ...P }, day);
  setPalette(1);
  assert.deepEqual({ ...P }, night);
});
