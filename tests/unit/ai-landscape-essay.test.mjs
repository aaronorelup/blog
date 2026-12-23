// The AI landscape's 23 December 2026 edition, the visual essay, against its fact base: five companies with their nine
// parts, twelve jobs that each say what to open, every claim with a source that links over https, plain words in his
// voice, ties with two ends. With a dist/: every source slip leads to a claim on the sources page, facts.json is the
// fact base, nothing kept for the checkers is published, and /visual-essays/ hangs it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { SNAPSHOTS } from '../../src/data/ai-landscape.js';
import { VISUAL_ESSAYS } from '../../src/data/visual-essays.js';

const DATE = '2026-12-23';
const raw = JSON.parse(fs.readFileSync(`src/data/ai-landscape/${DATE}.json`, 'utf8'));
const { CLAIMS, COPY, FIVE, JOBS, ORDER, PARTS, SOURCES, json, planAt } = await import(`../../src/components/ai-landscape/${DATE}/data/view.js`);
const { OUTSIDE, STEPS } = await import(`../../src/components/ai-landscape/${DATE}/data/ties.js`);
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

test('twelve jobs, each with one answer, a cheapest way unless the answer is free itself, and a ranking whose places rise', () => {
  assert.equal(JOBS.length, 12);
  assert.deepEqual([...COPY.jobs.order].sort(), raw.jobs.map((j) => j.id).sort());
  for (const j of JOBS) {
    assert.ok(j.answer && j.say.say, `${j.id} says what to open and why`);
    assert.ok((j.cheap && j.cheap.name) || /free/i.test(j.answer || ''), `${j.id} says the cheapest way, or its answer is free`);
    const places = (j.ranking || []).map((r) => r.place);
    assert.deepEqual(places, [...places].sort((a, b) => a - b), `${j.id}: places in order`);
    for (const r of j.ranking || []) assert.ok(ORDER.includes(r.company), `${j.id} ranks only the five`);
    if (places.length) assert.ok(j.test && /^https:\/\//.test(j.test.url), `${j.id} names the test its places come from`);
  }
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

test('plain words: no dash, semicolon, emoji or exclamation in anything a visitor reads', () => {
  const own = strings({ ...raw, sources: null, before: null }).filter(([, at]) => !/\.(url|id|name|by|answer|company|date|what)$/.test(at));
  for (const [s, at] of [...own, ...strings(COPY, '.copy'), ...strings(STEPS, '.ties')]) {
    if (/^https?:/.test(s)) continue;
    assert.ok(!/[—–;!]|\p{Extended_Pictographic}/u.test(s), `${at}: ${s}`);
  }
});

test('every tie the page draws, inside the five or out of them, is one the fact base sources', () => {
  assert.equal(STEPS.length, 5);
  const inside = STEPS.flatMap((s) => s.ties);
  for (const [from, to, kind] of inside) {
    assert.ok(ORDER.includes(from) && ORDER.includes(to), `${from} to ${to}`);
    assert.ok(raw.cross.ties.some((t) => t.from === from && t.to === to && t.kind === kind), `${from} ${kind} ${to}`);
  }
  for (const pair of Object.keys(OUTSIDE)) assert.ok(raw.cross.ties.some((t) => `${t.from} ${t.to}` === pair), pair);
});

test('the built page: every slip leads to its claims, facts.json is the fact base, and nothing kept for the checkers is published', { skip: !html && 'no dist/' }, () => {
  const sources = read(`${DIST}/sources/index.html`);
  const onSources = new Set([...sources.matchAll(/<li id="([a-z0-9-]+)"/g)].map((m) => m[1]));
  assert.deepEqual([...onSources].sort(), Object.keys(CLAIMS).sort(), 'the sources page lists every claim once');
  const slips = [...html.matchAll(/<a[^>]*class="ail-ref"[^>]*>/g)].map((m) => m[0]);
  assert.ok(slips.length > 150, `${slips.length} source slips`);
  for (const a of slips) {
    const [, href] = a.match(/href="([^"]+)"/), [, list] = a.match(/data-fact="([^"]+)"/);
    for (const id of list.split(' ')) assert.ok(onSources.has(id), `${id} is on the sources page`);
    assert.equal(href, `/ai-landscape/${DATE}/sources/#${list.split(' ')[0]}`);
  }
  for (const [, href] of sources.matchAll(/<a href="([^"#]*)" target="_blank"/g)) assert.match(href, /^https:\/\//);
  const facts = JSON.parse(read(`${DIST}/facts.json`));
  assert.deepEqual(Object.keys(facts.c).sort(), Object.keys(CLAIMS).sort());
  for (const [id, [say, , , , src]] of Object.entries(facts.c)) { assert.equal(say, CLAIMS[id].say); assert.deepEqual(src, CLAIMS[id].src); }
  assert.equal(facts.s.length, SOURCES.length);
  for (const [name, text] of [['page', html], ['sources', sources], ['facts.json', read(`${DIST}/facts.json`)]]) {
    assert.ok(!/"backs"|"quote"|undefined|\[object Object\]|NaN/.test(text), `the ${name} carries no checker's note and no hole`);
  }
});

test('the built page reads whole without a script: every job\'s answer, every company\'s good and bad, every plan', { skip: !html && 'no dist/' }, () => {
  const text = textOf(html);
  const has = (s, what) => assert.ok(text.includes(s.replace(/\s+/g, ' ')), `${what}: ${s}`);
  for (const j of JOBS) { has(j.ask, 'the job'); if (j.answer) has(j.answer, j.id); has(j.say.say, j.id); }
  for (const c of FIVE) { has(c.inOneLine.say, c.id); has(c.leader.name, c.id); for (const x of [...c.bestAt, ...c.catch]) has(x.say, c.id); }
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, 'one h1');
  assert.ok(html.includes('/ai-landscape/2026-11-10/'), 'the edition before it has a door');
  assert.ok(html.includes('href="/visual-essays/"'), 'the shelf it hangs on has a door');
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
