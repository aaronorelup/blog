// /api/cranes (worker/cranes/serve.js) over an in-memory D1: every guard of a fold in its order, each with nothing
// after it reached and nothing stored; the number and the day a fold answers, never given twice; the current thousand
// as GET gives it at 0, 999, 1000 and 1001 cranes, a post no longer listed as null; the 5 s memo, which a fold in the
// same isolate ends; and the table, which holds a number, a post and a day.
import test from 'node:test';
import assert from 'node:assert/strict';
import { d1, loadWorker } from './worker-env.mjs';

const SITE = 'https://aaronorelup.com';
const BROWSER = 'Mozilla/5.0 (X11; Linux x86_64) Firefox/140.0';
const NOON = Date.UTC(2026, 11, 23, 12);
const worker = (await loadWorker('index.js')).default;

let now = NOON;   // only ever moved forward, as the memos' clock is
Date.now = () => now;
const fresh = () => { now += 31e3; };   // past the flags' 30 s memo and the string's 5 s

const db = d1();
const touched = [];   // the bindings a request reached for, in order
const limited = [];
let allow = true, room = true;   // the post's limiter, and everyone's
const POSTS = { posts: { 'first-post': {}, 'second-post': {}, 'teardown-lab': {} } };   // the last is the live notebook
const env = {
  get DB() { touched.push('DB'); return db; },
  get ASSETS() { touched.push('ASSETS'); return { fetch: async () => Response.json(POSTS) }; },
  get CRANES_LIMIT() { touched.push('LIMIT'); return { limit: async ({ key }) => { limited.push(key); return { success: allow }; } }; },
  get CRANES_ALL() { touched.push('ALL'); return { limit: async ({ key }) => { limited.push(key); return { success: room }; } }; },
};
function fold(slug = 'first-post', { origin = SITE, ua = BROWSER, cf, body = JSON.stringify({ slug }) } = {}) {
  const request = new Request(`${SITE}/api/cranes`, { method: 'POST', body,
    headers: { ...(origin && { Origin: origin }), ...(ua && { 'User-Agent': ua }) } });
  if (cf) Object.defineProperty(request, 'cf', { value: cf });
  touched.length = limited.length = 0;
  return worker.fetch(request, env, {});
}
const look = (of = '') => worker.fetch(new Request(`${SITE}/api/cranes${of}`), env, {});
const string = async () => { fresh(); return (await look()).json(); };
const bare = async (response, code, what) => {
  assert.equal(response.status, code, what);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(await response.text(), '');
};
const rows = async () => (await db.prepare('SELECT * FROM cranes ORDER BY n').all()).results.map((r) => ({ ...r }));
const used = () => db.prepare("SELECT SUM(n) AS n FROM usage_day WHERE what = 'cranes'").first('n');
const setFlag = async (k, v) => { await db.prepare('INSERT OR REPLACE INTO flags VALUES (?1, ?2)').bind(k, String(v)).run(); fresh(); };
const reset = () => db.prepare('DELETE FROM flags').run().then(fresh);
// An empty string whose next crane is number 1, then n cranes on it.
async function hang(n, slug = 'first-post') {
  await db.batch([db.prepare('DELETE FROM cranes'), db.prepare("DELETE FROM sqlite_sequence WHERE name = 'cranes'")]);
  await db.prepare('WITH RECURSIVE c(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM c WHERE n < ?1) ' +
    "INSERT INTO cranes (slug, day) SELECT ?2, '2026-12-01' FROM c WHERE n <= ?1").bind(n, slug).run();
}

test('before any crane the string is empty and starts at 1', async () => {
  const response = await look();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.match(response.headers.get('Content-Type'), /^application\/json/);
  assert.deepEqual(await response.json(), { total: 0, from: 1, cranes: [] });
});

test('a fold answers 201 with its number and day, and the next look in the isolate has it', async () => {
  const first = await fold();
  assert.equal(first.status, 201);
  assert.equal(first.headers.get('Cache-Control'), 'no-store');
  assert.deepEqual(await first.json(), { n: 1, day: '2026-12-23' });
  assert.deepEqual(limited, ['first-post', 'all'], 'the limiters are keyed on the post, then on everyone, never on a reader');
  assert.deepEqual(await (await look()).json(), { total: 1, from: 1, cranes: [[1, 'first-post', '2026-12-23']] });
  assert.deepEqual(await (await fold('second-post')).json(), { n: 2, day: '2026-12-23' });
  assert.deepEqual(await (await look()).json(),
    { total: 2, from: 1, cranes: [[1, 'first-post', '2026-12-23'], [2, 'second-post', '2026-12-23']] });
  assert.equal(await used(), 2);
});

test('what is stored is a number, a post and a day, and nothing about the reader', async () => {
  await fold('first-post', { cf: { country: 'NZ' } });
  const columns = (await db.prepare("SELECT name FROM pragma_table_info('cranes') ORDER BY cid").all()).results.map((r) => r.name);
  assert.deepEqual(columns, ['n', 'slug', 'day']);
  assert.deepEqual((await rows()).at(-1), { n: 3, slug: 'first-post', day: '2026-12-23' });
});

test('the guards come in order, each before anything the next one reads, and store nothing', async () => {
  const before = [await rows(), await used()];
  // Another site, before the body: even a slug that is not one is 403.
  for (const origin of [null, 'null', 'https://evil.example']) await bare(await fold('Not A Slug', { origin }), 403, String(origin));
  // The body and the slug, before the reader: even from a bot it is 400.
  for (const slug of ['', 'Has-Caps', 'a/b', '../x', '-x', '__proto__', 'first-post\n', 'x'.repeat(101)]) {
    await bare(await fold(slug, { ua: 'curl/8.5.0' }), 400, slug);
  }
  for (const body of ['', 'not json', '[]', 'null', '{"slug":null}', '{"slug":["first-post"]}', '{"slug":{"toString":null}}']) {
    await bare(await fold('', { body }), 400, body);
  }
  await bare(await fold('', { body: JSON.stringify({ slug: 'first-post', pad: 'x'.repeat(1024) }) }), 400, 'a body over 1024 bytes');
  // A bot, before the post is looked up: even an unlisted one is 204.
  for (const ua of [null, 'Googlebot/2.1', 'curl/8.5.0', 'python-requests/2.32', 'HeadlessChrome/126']) await bare(await fold('unlisted', { ua }), 204, String(ua));
  await bare(await fold('first-post', { cf: { verifiedBotCategory: 'Search Engine Crawler' } }), 204);
  assert.deepEqual(touched, [], 'no binding was reached so far');
  // The post, before the switch: an unlisted one, a name every object has, and the live notebook, listed or not.
  await setFlag('cranes', 'off');
  for (const slug of ['unlisted', 'constructor', 'teardown-lab']) {
    await bare(await fold(slug), 404, slug);
    assert.ok(!touched.includes('DB') && !touched.includes('LIMIT'), slug);
  }
  // The switch, before the limiter.
  allow = false;
  await bare(await fold(), 503);
  assert.ok(!touched.includes('LIMIT'));
  // The limiter, before the cap: a limited fold spends nothing of the day.
  await setFlag('cranes', 'on');
  await setFlag('cranes_daily', 0);
  await bare(await fold(), 429);
  assert.deepEqual(limited, ['first-post']);
  // Everyone's limiter, so a script that goes from post to post can't fill the day in a minute.
  allow = true; room = false;
  await bare(await fold(), 429);
  assert.deepEqual(limited, ['first-post', 'all']);
  // The cap.
  room = true;
  await bare(await fold(), 429);
  assert.deepEqual([await rows(), await used()], before);
  await reset();
});

test('the daily cap holds across posts and ends with the UTC day', async () => {
  const spent = await used();
  await setFlag('cranes_daily', spent + 2);
  const codes = [];
  for (const slug of ['first-post', 'second-post', 'first-post', 'second-post']) codes.push((await fold(slug)).status);
  assert.deepEqual(codes, [201, 201, 429, 429]);
  now += 864e5;
  const next = await fold();
  assert.equal(next.status, 201);
  assert.equal((await next.json()).day, '2026-12-24');
  await reset();
});

test('GET stays up while the switch is off: the string is only not added to', async () => {
  await setFlag('cranes', 'off');
  assert.equal((await fold()).status, 503);
  const { total } = await string();
  assert.equal(total, (await rows()).length);
  await reset();
});

test('999, 1000 and 1001 cranes: a thousand is one string, and the next crane starts the second', async () => {
  await hang(999);
  let s = await string();
  assert.deepEqual([s.total, s.from, s.cranes.length, s.cranes[0][0], s.cranes.at(-1)[0]], [999, 1, 999, 1, 999]);
  assert.equal((await (await fold('second-post')).json()).n, 1000);
  s = await string();
  assert.deepEqual([s.total, s.from, s.cranes.length, s.cranes[0][0]], [1000, 1, 1000, 1]);
  assert.deepEqual(s.cranes.at(-1).slice(0, 2), [1000, 'second-post']);
  const { n, day } = await (await fold('second-post')).json();
  assert.equal(n, 1001);
  s = await string();
  assert.deepEqual(s, { total: 1001, from: 1001, cranes: [[1001, 'second-post', day]] });
  await hang(2000);
  s = await string();
  assert.deepEqual([s.total, s.from, s.cranes.length], [2000, 1001, 1000]);
  assert.ok(s.cranes.every(([k], i) => (k - 1) % 1000 === i), 'oldest first, each at its own place');
});

test('?of=<n> is the finished thousand n hangs on; anything else is the current one', async () => {
  await hang(2003);
  const now = await string();
  assert.deepEqual([now.total, now.from, now.cranes.length], [2003, 2001, 3]);
  for (const [of, from] of [[1, 1], [1000, 1], [1001, 1001], [2000, 1001]]) {
    const s = await (await look(`?of=${of}`)).json();
    assert.deepEqual([s.total, s.from, s.cranes.length, s.cranes[0][0]], [2003, from, 1000, from], String(of));
  }
  for (const of of ['2001', '2003', '9999', '0', '-5', '1.5', 'x', '', '1e999']) assert.deepEqual(await (await look(`?of=${of}`)).json(), now, of);
});

test('a crane from a post that is no longer listed is given without its name', async () => {
  await hang(1, 'since-unlisted');
  await db.prepare("INSERT INTO cranes (slug, day) VALUES ('constructor', '2026-12-02'), ('second-post', '2026-12-03')").run();
  fresh();
  const text = await (await look()).text();
  assert.deepEqual(JSON.parse(text), { total: 3, from: 1,
    cranes: [[1, null, '2026-12-01'], [2, null, '2026-12-02'], [3, 'second-post', '2026-12-03']] });
  assert.ok(!text.includes('since-unlisted'));
});

test('a removed crane leaves its gap: the others keep their places and no number is given again', async () => {
  await hang(5);
  await db.prepare('DELETE FROM cranes WHERE n IN (2, 5)').run();
  const { n, day } = await (await fold()).json();
  assert.equal(n, 6);
  const s = await string();
  assert.deepEqual([s.total, s.from, s.cranes.map(([k]) => k)], [6, 1, [1, 3, 4, 6]]);
  assert.equal(s.cranes.at(-1)[2], day);
});

test('looks share one D1 read for 5 s, and a failed read is asked again', async (t) => {
  fresh();
  touched.length = 0;
  await Promise.all([look(), look()]);
  now += 4.9e3;
  await look();
  assert.equal(touched.filter((b) => b === 'DB').length, 3, 'the schema and two queries');
  now += 100;
  await look();
  assert.ok(touched.filter((b) => b === 'DB').length > 3);
  fresh();
  t.mock.method(console, 'error', () => {});
  const failing = t.mock.method(db, 'prepare', () => { throw new Error('D1 is away'); });
  await bare(await look(), 503);
  failing.mock.restore();
  assert.equal((await look()).status, 200);
});
