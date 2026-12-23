# worker/: the Cloudflare Worker `blog`

Map, routes, crons, bindings, secrets, tables and flags: `docs/WORKER.md`.

- No IP address, ever (`scripts/check/code.mjs` fails it). Limiters key on the post, the query hash, the Ask session
  or `'all'`.
- Errors are bare status codes (`status(code)` from `lib/http.js`); only `/api/stats` keeps `{ error, state }`.
- Validate at the edge only (method, size, origin, token, limits, third-party answers). Bindings and build files are
  always there: no `if (env.DB)`.
- Every paid call (Workers AI, DeepSeek, ElevenLabs) has a cap (`spend()` in `lib/flags.js`), a timeout, no retry and
  a `flags` switch.
- Tables are only ever added (`CREATE TABLE IF NOT EXISTS` in the feature's `.sql`, run by `ensure()`): never alter
  or drop one. Deploys have no migration step. A query someone waits for goes through `read()`, which skips `ensure()`'s
  trip to D1 unless the table is missing.
- A route: a line in `ROUTES` (`index.js`) and its path under `run_worker_first` in `wrangler.jsonc` if not `/api/*`.
  A cron: a named entry in `CRONS`, one bounded step a run.

Check with `npm run build && npx wrangler deploy --dry-run`, then `npx wrangler dev`.
