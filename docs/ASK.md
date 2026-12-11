# RAG Goobie (Ask)

RAG Goobie answers readers' questions on `/ledger/` from Aaron's posts. While the blog fits it reads every listed post
in full on every question, laid out so DeepSeek's prefix cache keeps it (a warm question about $0.002, a cold one
about $0.085). A planner call reads a one-line catalog first; the answer streams with each step shown. Worker map and
flags: `docs/WORKER.md`.

## The build

`src/lib/ask/`: `docs.js` reads the listed posts in AO order with their notes (never a draft, unlisted post or hidden
page); `corpus.js` numbers sections as the model cites them (`[45.0]` the short version, `[45.1]` the opening, then
each h2; notes `[45.N0]`...); `blocks.js` writes `<doc>` blocks and the catalog; `packs.js` puts every non-live doc in
one pack while under `WHOLE_CAP`, else split mode packs the pinned ranges of `src/data/ask-packs.json`;
`manifest.js` writes `/ask/*.txt` and `/ask/manifest.json`, whose `v` ignores the live notebook's text so an AO-073
push never moves it. `scripts/build/ask-dist.mjs` checks the files, the caps' sums and the section links, and prints
one `ask:` line a build with the cap `ask_daily_usd` should have.

## The request

`POST /api/ask` (`worker/ask/`): bare statuses for body, token, switch, question and limiters; then the answer cache,
`ask_daily` and one atomic worst-case reservation against `ask_daily_usd` (either spent: `end resting` with the
closest posts). Then the stream: the planner (8 s) beside the question's embedding and lookup; the planner's queries;
the lists fused by reciprocal rank; the context; the answer (first token 30 s, all 60 s); settle both calls from
their usage; cache; one log line, never the question. A failed step is skipped, never fatal.

## The prompt

DeepSeek caches the prefix up to the first changed byte, so the most stable bytes go first and the question last, and
no request carries a `user_id`. Whole mode: rules, the pack, the live notebook, a one-line overview, then the user
message (match count, the 6 most related, the question). Split mode keeps the catalog in place of the overview.
`cite.js` resolves `[45.2]` / `[45]` through the manifest, drops unknown ones and numbers the rest by first use.

## Caps and cost

`src/lib/ask/caps.js` (est. = characters / 3.5): `BUDGET` 700k, `WHOLE_CAP` 600k, `PACK_CAP` 375k, `DOC_CAP` 36k
(top kept), `LIVE_CAP` 60k (head and tail kept), `CATALOG_CAP` 80k. The build fails on the caps' sums, never on
content. Prices and peak hours are `src/lib/ask/price.js`; a cost is only ever overstated.

## When the blog grows

- The build prints `RE-GATE` at 450k est. in the pack: re-run G2 and, if it fails, lower `WHOLE_CAP`.
- Before split mode switches on (about 141 posts): `npm run build && npm run ask:pin`, commit
  `src/data/ask-packs.json`, raise `ask_daily_usd` to what the build line says. Then `ask:pin` whenever a build asks.

## The eval

`scripts/eval/`, never in production. Runs against `wrangler dev` with the key read inside the shell
(`docs/WORKER.md`), never with `--test-scheduled`, its local D1 capped (`ask_daily_usd` 3). Every DeepSeek call is
reserved on the ledger `$ASK_EVAL_LEDGER` (capped at `$ASK_EVAL_USD`, default $3). Outputs and the blind hold-out set
stay private, outside the repo: readers' questions are never committed.

```bash
npm run ask:eval -- --set tests/ask/eval.json --out <dir>
npm run ask:judge -- --run <dir> --passes 2
npm run ask:report -- --run <dir> [--than <other>]          # --g2 --run <r50>,<r30> --than <b50>,<b30> --set <50>,<30>
npm run ask:compare -- --run <new> --than <live> --set <set> # the hold-out gate
npm run ask:scale                                            # 1,000 synthetic posts (also ask:packs, ask:probe)
```

## The gates

Runs are compared only when one judge prompt (`JUDGE_SHA`) graded both. G2 (a round against the baseline, both dev
sets): must-haves point estimate >= -0.01 with the bootstrap 95% CI's lower bound >= -0.03; real voice slips <= 2
and fewer than the baseline's; no real hidden-page talk. The hold-out gate: a fresh blind set run on the new build
and on live, mean must-have difference's CI lower bound >= -0.03, voice slips and hidden-page talk no higher than
live's. A round is run and judged once; once read, a hold-out becomes a dev set.
