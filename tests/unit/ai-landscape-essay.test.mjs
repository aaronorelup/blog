// The AI landscape's 23 December 2026 edition, the visual essay: its story (data/story.js, Aaron's own advice) against
// its fact base, where every claim has a source that links over https. The show's winners, the bridges and the plans are
// the ones the facts hold, every object the scenes ask for is drawn, and the words are plain and few. With a dist/: the
// page reads whole without a script, facts.json is the fact base, nothing kept for the checkers is published, and
// /visual-essays/ hangs it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { SNAPSHOTS } from '../../src/data/ai-landscape.js';
import { VISUAL_ESSAYS } from '../../src/data/visual-essays.js';

const DATE = '2026-12-23';
const raw = JSON.parse(fs.readFileSync(`src/data/ai-landscape/${DATE}.json`, 'utf8'));
const { CLAIMS, COPY, FIVE, JOBS, ORDER, PARTS, SOURCES, json, planAt } = await import(`../../src/components/ai-landscape/${DATE}/data/view.js`);
const STORY = { ...(await import(`../../src/components/ai-landscape/${DATE}/data/story.js`)) };
const read = (p) => (fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null);
const DIST = `dist/ai-landscape/${DATE}`;
const html = read(`${DIST}/index.html`);
const strings = (n, at = '') => (typeof n === 'string' ? [[n, at]] : n && typeof n === 'object' ? Object.entries(n).flatMap(([k, v]) => strings(v, `${at}.${k}`)) : []);
const decode = (s) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const textOf = (h) => decode(h.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');

test('five companies in the owner\'s order, each with its nine parts, a plan for each price and a day the agent was checked', () => {
  assert.deepEqual(FIVE.map((c) => c.id), ORDER);
  for (const c of FIVE) {
    for (const part of PARTS) assert.ok(c.layers.some((l) => l.layer === part.id), `${c.id} has ${part.id}`);
    for (const step of [0, 1, 2]) assert.ok(planAt(c, step), `${c.id} sells something at step ${step}`);
    assert.ok(c.agent.name && c.agent.usdPerMonth != null, `${c.id} has an agent with a price`);
  }
});

test('the show: every act is a job of the fact base, its winner is the one there, a test stands behind it, and no score is said', () => {
  assert.equal(new Set(STORY.SHOW.map((a) => a.id)).size, STORY.SHOW.length);
  for (const a of STORY.SHOW) {
    const j = JOBS.find((x) => x.id === a.id);
    assert.ok(j, `${a.id} is a job of the fact base`);
    assert.equal(a.co, j.ranking[0].company, `${a.id}: the winner on the stage is first in the test`);
    assert.ok(j.test && /^https:\/\//.test(j.test.url), `${a.id} names the test its places come from`);
    const places = (j.ranking || []).map((r) => r.place);
    assert.deepEqual(places, [...places].sort((x, y) => x - y), `${a.id}: places in order`);
    for (const r of j.ranking || []) assert.ok(ORDER.includes(r.company), `${a.id} ranks only the five`);
    assert.ok(!/\d+(\.\d+)? ?(%|points|percent|out of)/.test(`${a.title} ${a.test} ${a.you}`), `${a.id}: what it means, never a score`);
  }
});

test('each company has its three stops, nine floors and a place at the end, and every object a scene asks for is drawn', () => {
  assert.equal(STORY.FLOORS.length, 9);
  for (const id of ORDER) {
    assert.equal(STORY.ROOMS[id].length, 3, id);
    assert.equal(STORY.HAS[id].length, 9, `${id} says what it has on each floor`);
    assert.ok(STORY.PICK[id][0] && STORY.PICK[id][1], `${id} has its place at the end`);
    assert.ok(STORY.TAKES[id].every((k) => STORY.KINDS.some(([kind]) => kind === k)), `${id} takes known kinds`);
  }
  const things = [...STORY.SHOW.map((a) => a.thing), ...STORY.SETUP.map((s) => s.thing), ...STORY.LAYERS.map((l) => `layer-${l.id}`)];
  for (const name of things) assert.ok(fs.existsSync(`src/assets/ai-landscape/${DATE}/art/house/${name}.webp`), `${name} is drawn`);
});

// A missing one would stand on every stack as "undefined" (it did, on 23 December 2026)
test('the scene has every word it prints itself', () => {
  const { say } = JSON.parse(json);
  assert.deepEqual(Object.keys(say).sort(), ['untested', 'untold']);
});

test('every claim is confirmed or reported, was read on the snapshot\'s day and rests on sources that link over https', () => {
  const ids = Object.keys(CLAIMS);
  assert.ok(ids.length > 300);
  for (const id of ids) {
    const c = CLAIMS[id];
    assert.match(id, /^[a-z0-9-]+$/);
    assert.ok(['confirmed', 'reported'].includes(c.sure), `${id} is ${c.sure}: no rumour is published`);
    assert.equal(c.read, DATE, id);
    assert.ok(c.src.length > 0, `${id} has a source`);
    for (const n of c.src) assert.ok(SOURCES[n], `${id}: source ${n} is in the list`);
    if (c.until) assert.ok(c.until > DATE, `${id} still held on the day (${c.until})`);
  }
  const used = new Set(Object.values(CLAIMS).flatMap((c) => c.src));
  SOURCES.forEach((s, n) => {
    assert.match(s.url, /^https:\/\//, `source ${n}`);
    assert.ok(s.title, `source ${n} has a title`);
    assert.ok(used.has(n), `source ${n} (${s.url}) is cited`);
  });
});

// *stars* mark the second ink. Every row of a stop is [face, words]
test('plain words: no dash, semicolon, emoji or exclamation in anything a visitor reads, and few of them at a stop', () => {
  const own = strings({ ...raw, sources: null, before: null }).filter(([, at]) => !/\.(url|id|name|by|answer|company|date|what)$/.test(at));
  for (const [s, at] of [...own, ...strings(COPY, '.copy'), ...strings(STORY, '.story')]) {
    if (/^https?:/.test(s) || at.startsWith('.story.SAID')) continue;
    assert.ok(!/[—–;!]|\p{Extended_Pictographic}/u.test(s), `${at}: ${s}`);
    assert.equal((s.match(/\*/g) || []).length % 2, 0, `${at}: a star with no partner: ${s}`);
  }
  const { OPENING, MISTAKE, LAYERS_END, HEARING, ROOMS, SESSIONS, SHOW_OPEN, SHOW_END, PRICES, TIES, RELEASES, SETUP_OPEN, ENDING } = STORY;
  const stops = [OPENING, ...MISTAKE, LAYERS_END, ...HEARING, ...Object.values(ROOMS).flat(), ...SESSIONS, SHOW_OPEN, SHOW_END, ...PRICES, ...TIES.map((x) => x.rows), ...RELEASES.map((x) => x.rows), SETUP_OPEN, ...ENDING];
  for (const rows of stops) {
    const n = rows.map(([, words]) => words).join(' ').split(/\s+/).length;
    assert.ok(n <= 62, `${n} words at one stop: ${rows[0][1]}`);
  }
});

test('every bridge over the pond is a tie the fact base sources, and has its words', () => {
  for (const [from, to, kind] of STORY.TIES.flatMap((s) => s.draws)) {
    assert.ok(ORDER.includes(from) && ORDER.includes(to), `${from} to ${to}`);
    assert.ok(raw.cross.ties.some((x) => x.from === from && x.to === to && x.kind === kind), `${from} ${kind} ${to}`);
    assert.ok(STORY.TIE_WORDS[kind], kind);
  }
});

test('what is called new came out between the two editions', () => {
  const months = { Nov: '11', Dec: '12' };
  for (const [co, name, day, line] of STORY.RELEASES.flatMap((r) => r.strips)) {
    assert.ok(ORDER.includes(co) && name && line, name);
    const [m, d] = day.split(' '), iso = `2026-${months[m]}-${d.padStart(2, '0')}`;
    assert.ok(iso >= '2026-11-10' && iso <= DATE, `${name}: ${iso}`);
  }
});

test('the built pages: the sources page lists every claim, facts.json is the fact base, and nothing kept for the checkers is published', { skip: !html && 'no dist/' }, () => {
  const sources = read(`${DIST}/sources/index.html`);
  const onSources = new Set([...sources.matchAll(/<li id="([a-z0-9-]+)"/g)].map((m) => m[1]));
  assert.deepEqual([...onSources].sort(), Object.keys(CLAIMS).sort(), 'the sources page lists every claim once');
  for (const [, href] of sources.matchAll(/<a href="([^"#]*)" target="_blank"/g)) assert.match(href, /^https:\/\//);
  const facts = JSON.parse(read(`${DIST}/facts.json`));
  assert.deepEqual(Object.keys(facts.c).sort(), Object.keys(CLAIMS).sort());
  for (const [id, [say, , , , src]] of Object.entries(facts.c)) { assert.equal(say, CLAIMS[id].say); assert.deepEqual(src, CLAIMS[id].src); }
  assert.equal(facts.s.length, SOURCES.length);
  for (const [name, text] of [['page', html], ['sources', sources], ['facts.json', read(`${DIST}/facts.json`)]]) {
    assert.ok(!/"backs"|"quote"|undefined|\[object Object\]|NaN/.test(text), `the ${name} carries no checker's note and no hole`);
  }
});

test('the built page reads whole without a script: every word of the story, the price of every plan, and the doors out of it', { skip: !html && 'no dist/' }, () => {
  // spaces and stars go: a word in the second ink stands in a tag of its own
  const flat = (s) => s.replace(/[*\s]/g, '');
  const text = flat(textOf(html));
  // the rows that are words. What is left out is names of things: ids, faces, company ids, art
  const { OPENING, MISTAKE, SAID, LAYERS, LAYERS_END, HEARING, KINDS, STEPS, ROOMS, HAS, SESSIONS, SKY, SHOW_OPEN, SHOW, SHOW_END, PRICES, TIES, TIE_WORDS, RELEASES, SETUP_OPEN, SETUP, ENDING, PICK, LINKS } = STORY;
  const rows = [OPENING, ...MISTAKE, LAYERS_END, ...HEARING, ...Object.values(ROOMS).flat(), ...SESSIONS, SHOW_OPEN, SHOW_END, ...PRICES, ...TIES.map((x) => x.rows), ...RELEASES.map((x) => x.rows), SETUP_OPEN, ...ENDING].flat().flatMap(([, words, , plain]) => [words, plain].filter(Boolean));
  const words = [...rows, ...SAID, ...LAYERS.flatMap((l) => [l.name, l.line, l.more]), ...KINDS.map((k) => k[1]), ...STEPS.flat(), ...Object.values(HAS).flat(), ...strings(SKY).map(([s]) => s),
    ...SHOW.flatMap((a) => [a.title, a.test, a.you]), ...Object.values(TIE_WORDS), ...RELEASES.flatMap((x) => x.strips.flatMap((s) => s.slice(1))), ...SETUP.flatMap((s) => [s.name, s.where, s.title, s.voice, s.roman].filter(Boolean)), ...Object.values(PICK).flat(), ...Object.values(LINKS)];
  const lower = text.toLowerCase();
  for (const s of words) assert.ok(lower.includes(flat(s).toLowerCase()), s);
  for (const c of FIVE) for (const p of [1, 2]) assert.ok(text.includes(`$${planAt(c, p).usdPerMonth}`), `${c.id}: the price of ${planAt(c, p).name}`);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, 'one h1');
  for (const door of ['/ai-landscape/2026-11-10/', `/ai-landscape/${DATE}/sources/`]) assert.ok(html.includes(`href="${door}"`), door);
  assert.match(html, /<nav class="ail-ways"[^>]*>\s*<a href="\/"/, 'the first way out at the end is the homepage');
});

test('the ride into the next place: the doors and the circle take the seconds the page gives them, it never turns back, and it is the same both ways', { skip: !html && 'no dist/' }, async () => {
  const { createRide, readSlow } = await import(`../../src/scripts/ai-landscape/${DATE}/core/ride.js`);
  const secs = [...html.matchAll(/<section\b[^>]*\bdata-screens="([^"]+)"[^>]*>/g)].map((m) => { const of = (k) => (m[0].match(new RegExp(`\\b${k}="([^"]*)"`)) || [])[1]; return { id: of('id'), screens: Number(m[1]), stops: of('data-stops').split(/\s+/).map(parseFloat), slow: of('data-slow') }; });
  let at = 0;
  for (const s of secs) { s.s0 = at; at += s.screens; }
  // the first two scenes stand in the same room as the opening: nothing opens on the way into them
  assert.deepEqual(secs.filter((s) => !s.slow).map((s) => s.id), ['top', 'layers', 'hearing']);
  const slow = secs.flatMap((s) => (s.slow ? readSlow(s.slow, s.s0) : []));
  for (let i = 1; i < secs.length; i++) {
    const from = secs[i - 1].s0 + secs[i - 1].stops.at(-1), to = secs[i].s0 + secs[i].stops[0];
    const on = createRide(from, to, slow), back = createRide(to, from, slow);
    assert.ok(Math.abs(on.dur - back.dur) < 1e-6, secs[i].id);
    assert.ok(on.dur > 1500 && on.dur < 4500, `${secs[i].id}: ${on.dur} ms`);
    const when = (s) => { for (let k = 0; k <= 4000; k++) if (on.at(k / 4000) >= s) return (k / 4000) * (on.dur / 1000); return NaN; };
    for (const w of slow.filter((x) => x.a >= from && x.b <= to)) assert.ok(Math.abs(when(w.b) - when(w.a) - w.sec) < 0.02, `${secs[i].id}: ${w.sec} s`);
    for (let k = 1, was = on.at(0); k <= 400; k++) { const s = on.at(k / 400); assert.ok(s >= was - 1e-9, `${secs[i].id} turns back`); was = s; }
    assert.ok(Math.abs(on.at(0) - from) < 1e-6 && Math.abs(on.at(1) - to) < 1e-6 && Math.abs(back.at(1) - from) < 1e-6, secs[i].id);
  }
});

test('/visual-essays/ hangs every essay with its picture, and the nav and the sitemap lead there', { skip: !html && 'no dist/' }, () => {
  const shelf = read('dist/visual-essays/index.html');
  assert.equal(VISUAL_ESSAYS[0].checked, SNAPSHOTS[0].date);
  assert.equal(new Set(VISUAL_ESSAYS.map((e) => e.slug)).size, VISUAL_ESSAYS.length);
  for (const e of VISUAL_ESSAYS) {
    assert.ok(fs.existsSync(`public${e.picture.src}`) && e.picture.alt, `${e.slug} has its picture and says what it shows`);
    assert.ok(e.answers.length >= 3 && e.answers.length <= 5, `${e.slug} says what it answers`);
    for (const href of [e.href, ...e.links.map((l) => l.href)]) {
      assert.ok(shelf.includes(`href="${href}"`), `${e.slug}: ${href}`);
      assert.ok(read(`dist${href}index.html`), `${href} is a page of this site`);
    }
  }
  assert.ok(read('dist/about/index.html').includes('href="/visual-essays/" data-nav="essays"'));
  assert.ok(read('dist/sitemap.xml').includes('<loc>https://aaronorelup.com/visual-essays/</loc>'));
});
