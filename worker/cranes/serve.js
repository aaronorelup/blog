// /api/cranes, the string of a thousand paper cranes (senbazuru) at /cranes/. POST {slug} folds a listed post into one
// crane: 201 { n, day }. GET gives the current thousand, or with ?of=<n> the one crane n is on: { total, from, cranes:
// [[n, slug|null, day], ...] }, total the newest number on any. n places a crane, (n - 1) % 1000, so a removed row
// leaves a gap and moves nothing; a post no longer listed is null. Stored (cranes.sql): number, post, UTC day; never
// an address, a browser, a cookie, a country or a time of day.
import { isLive } from '../../src/data/exempt.js';
import { buildJson } from '../lib/build-files.js';
import { flags, spend, today } from '../lib/flags.js';
import { json, readJson, sameOrigin, status } from '../lib/http.js';
import { memo } from '../lib/memo.js';
import { read as query } from '../lib/sql.js';
import SCHEMA from './cranes.sql';

const SLUG = /^[a-z0-9][a-z0-9-]{0,99}$/;   // SLUG, MAX_BODY and BOTS as in reads/serve.js
const MAX_BODY = 1024;
const BOTS = /bot|crawl|spider|slurp|headless|python|curl|wget|httpclient|okhttp|java\/|go-http|lighthouse|preview/i;
const listed = async (env) => (await buildJson(env, '/ledger/previews.json')).posts;

// The thousand that starts at `start` (left out, the one with the newest crane), as GET answers it.
async function read(env, start) {
  const [posts, newest] = await Promise.all([listed(env),
    query(env.DB, SCHEMA, () => env.DB.prepare('SELECT MAX(n) AS n FROM cranes').first('n'))]);
  const total = newest ?? 0, from = start ?? thousandOf(Math.max(1, total));
  const { results } = await env.DB.prepare('SELECT n, slug, day FROM cranes WHERE n BETWEEN ?1 AND ?2 ORDER BY n')
    .bind(from, from + 999).all();
  return { total, from, cranes: results.map(({ n, slug, day }) => [n, Object.hasOwn(posts, slug) ? slug : null, day]) };
}
const thousandOf = (n) => n - (n - 1) % 1000;   // 1 for 1 to 1000, 1001 for 1001 to 2000
const past = new Map();   // the finished thousands somebody asked for, by their first number
let current = memo(5e3, (env) => read(env));   // replaced by each fold, so a reader's next look has their crane (in this isolate)

export async function fold(request, env) {
  if (!sameOrigin(request)) return status(403);
  const slug = (await readJson(request, MAX_BODY))?.slug;   // a body over the cap has no slug: 400
  if (typeof slug !== 'string' || !SLUG.test(slug)) return status(400);
  const ua = request.headers.get('User-Agent') || '';
  if (!ua || BOTS.test(ua) || request.cf?.verifiedBotCategory) return status(204); // no crane, quietly
  if (!Object.hasOwn(await listed(env), slug) || isLive(slug)) return status(404);
  const f = await flags(env);
  if (f.cranes !== 'on') return status(503);
  if (!(await env.CRANES_LIMIT.limit({ key: slug })).success) return status(429);
  if (!(await env.CRANES_ALL.limit({ key: 'all' })).success) return status(429);
  const day = today();
  if (!(await spend(env, 'cranes', 1, f.cranes_daily, day))) return status(429);
  const n = await query(env.DB, SCHEMA, () => env.DB.prepare('INSERT INTO cranes (slug, day) VALUES (?1, ?2) RETURNING n')
    .bind(slug, day).first('n'));
  current = memo(5e3, (e) => read(e));
  return json({ n, day }, 201);
}

// ?of=<n> is the finished thousand that crane n hangs on; anything else is the current one.
export async function strung(request, env) {
  const now = await current(env), of = Number(new URL(request.url).searchParams.get('of'));
  if (!Number.isInteger(of) || of < 1 || of >= now.from) return json(now);
  const start = thousandOf(of);
  if (!past.has(start)) past.set(start, memo(3e5, (e) => read(e, start)));
  return json(await past.get(start)(env));
}
