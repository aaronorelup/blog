# The Worker

One Worker, `blog` (`worker/index.js`, configured by `wrangler.jsonc`), runs only for what `run_worker_first` names:
video, audio and HLS, `/read/*`, `/api/*`; and for a path no build file has, which gets the 404 page. Rules for changing it: `worker/CLAUDE.md`. Each route's answers are in its
handler.

## Map

| Path | What |
|---|---|
| `worker/index.js` | `ROUTES` and `CRONS`; a thrown error is a `503` |
| `worker/lib/` | `http.js` (`json`, `status`, `sameOrigin`, `readJson` with a byte cap), `sql.js` (`ensure`, `read`), `flags.js` (`flags`, `spend`), `session.js` (Ask tokens, `SESSION_KEY`, 30 min) |
| `worker/media/` | media and `/read/*`: this location's copy (`edge.js`), R2, then the asset, with byte ranges; `X-Media-Edge` on an answer says the copy was used (`hit`) or the manifest was enough for a 304 (`known`), and a request with `If-Match` always asks the store itself; `not-found.js`, the 404 page |
| `worker/reads/`, `worker/stats/` | `/api/reads` (the reader counter), `/api/stats` and its cron |
| `worker/cranes/` | `/api/cranes`: `POST {slug}` folds a listed post into one paper crane (`201 {n, day}`), `GET` gives the current thousand for `/cranes/`, `?of=<n>` the finished one crane n is on |
| `worker/session/`, `worker/search/`, `worker/ask/` | `/api/session` (Turnstile → Ask token), `/api/search` and `search.sync`, RAG Goobie (`docs/ASK.md`) and `/api/ask/hear` |
| `worker/read/` | `read.step`, the read-aloud recorder (ElevenLabs) |
| `worker/cleanup.js`, `worker/lantern.js` | the daily sweep (03:07 UTC); `/api/lantern`, a 302 to the `LANTERN_URL` secret |

Crons: every minute `stats.runStep`, `search.sync`, `cleanup.daily`; every ten minutes `read.step`. Each does one
bounded step and returns a word for the logs.

## Read-aloud

`read.step` records the first post by rank whose sections are not all in R2, only while the `tts` flag is on and
`ELEVENLABS_API_KEY` is set, within `tts_daily_credits` and above `tts_credit_floor` of the account's credit,
10,000 spoken characters a run, 3 tries a hash. It writes `read/<slug>/<hash>.mp3` and `.json`, then
`read/<slug>/<post hash>.json` when the post is whole.

## Bindings and secrets

`ASSETS` (the build), `MEDIA` (R2 `aaronorelup-site-media`), `DB` (D1 `blog-reads`), `AI` (Workers AI:
`@cf/baai/bge-m3`, `@cf/openai/whisper-large-v3-turbo`), `SEARCH_INDEX` (Vectorize `blog-search`, 1024 dims, cosine),
limiters `READS_LIMIT`, `STATS_LIMIT`, `SEARCH_Q`, `SEARCH_ALL`, `ASK_LIMIT`, `ASK_ALL`, `HEAR_LIMIT`, `HEAR_ALL`,
`CRANES_LIMIT`, `CRANES_ALL` (per location, approximate, never keyed on an address), vars `TURNSTILE_HOSTNAMES`, `DEEPSEEK_URL`.

Secrets, set with `node scripts/tools/put-secret.mjs NAME [FROM]` (never prints a value): `CF_ANALYTICS_TOKEN`,
`LANTERN_URL`, `SESSION_KEY` (rotating it ends every Ask session; unset, Ask answers 503), `TURNSTILE_SECRET`,
`DEEPSEEK_API_KEY` (without it Ask is off), `ELEVENLABS_API_KEY` (the Worker's own restricted key, never Aaron's
main one).

Each feature's tables are in a `.sql` beside its code: `reads`, `cranes` (a number, a post and a UTC day, nothing about
the reader), `stats_*`, `flags` and `usage_day`, `search_*` and `searches` (no address, token or session stored),
`ask_cache`, `read_state`.

## Switches and caps

`flags(env)` merges the D1 `flags` table over the defaults in `worker/lib/flags.js` (re-read every 30 s):

```
search: on   ask: on   tts: on   search_daily: 20000   ask_daily: 1000   ask_daily_usd: 2   ask_extra_tokens: 40000
tts_daily_credits: 15000   tts_credit_floor: 0.4   ask_voice: on   hear_daily: 1000   ask_search_daily: 2000
cranes: on   cranes_daily: 400
```

Keep `ask_search_daily` twice `ask_daily`. A row overrides a default within 30 s and survives deploys:

```bash
npx wrangler d1 execute blog-reads --remote --command "INSERT OR REPLACE INTO flags VALUES ('ask','off')"
npx wrangler d1 execute blog-reads --remote --command "DELETE FROM flags WHERE k = 'ask'"   # back to the default
```

Somebody flooded the string of cranes: set `cranes` to `off`, look at the day's rows (`SELECT slug, COUNT(*) FROM cranes
WHERE day = '<day>' GROUP BY slug`), delete the false ones, and to let readers fold again that day delete its count too
(`DELETE FROM usage_day WHERE what = 'cranes' AND day = '<day>'`). A deleted number is never given again: its place stays
bare.

## Running it from a box

```bash
export CLOUDFLARE_API_TOKEN="$(python3 ~/.claude/bin/getkey.py CLOUDFLARE_R2_API_TOKEN)"
npx wrangler deployments list     # also: versions list, tail
npx wrangler deploy --dry-run     # after npm run build: bundles and lists every binding, uploads nothing
```

- `npx wrangler rollback` has no dry run and, without a terminal, rolls back at once.
- Locally: `cp .dev.vars.example .dev.vars`, `npm run build`, `npx wrangler dev`. D1 is local; AI, the index and the
  bucket are the real ones (`--local` turns them off). `--test-scheduled` plus
  `/cdn-cgi/handler/scheduled?cron=*+*+*+*+*` runs a cron, which writes the live index: do it only on a build of the
  deployed `origin/main`.
- To run Ask locally, give wrangler no `.dev.vars` and the vars in the process environment
  (`CLOUDFLARE_INCLUDE_PROCESS_ENV=true`), the keys read inside the shell, never in a file.
- `node scripts/lib/cfapi.mjs` finds or makes the Vectorize index and the Turnstile widget (site key in
  `src/data/public-keys.js`).
- The zone has DNSSEC on: before the domain or its DNS ever leaves Cloudflare, turn DNSSEC off and wait a day.
  Bot Fight Mode stays off: it challenges the agents' own checks.
- One Compression Rule on the zone (ruleset `Compression`, phase `http_response_compression`) sends `.glb` models
  compressed, which Cloudflare's default list leaves out. Deleting the ruleset puts it back.
