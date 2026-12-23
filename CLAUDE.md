# aaronorelup.com

Astro static site. Every push to `main` is built by Cloudflare Workers Builds and deployed. `ARCHITECTURE.md` maps
the code; `WRITING.md` is how a post is written.

## Base and landing

- Branch from `origin/main` only (`git fetch origin && git checkout -B <branch> origin/main`). `master` is dead
  (frozen 2026-08-02) and once took the live site back two months. Any branch but `main` fails its build on purpose.
- Before landing: `npm run check && npm run build && npm test`, plus the e2e specs you touched. Other sessions push
  to `main` all day: rebase, and on a `package-lock.json` conflict take `origin/main`'s and `npm install` again.
  New commits that touch only AO-073's paths or `scripts/tools/claimed-ids.txt` (new-post's id claims) need no
  rebuild. Never force-push.
- After a push, `curl -s https://aaronorelup.com/version.json` must show `"branch": "main"` and your commit (or newer)
  within 10 minutes; after a Worker or media change, also `npm run media:verify`. A live break of yours: push its
  `git revert` at once.

## Hard rules

- **AO-073 is not yours.** `src/content/posts/teardown-lab.md`, `public/media/teardown-lab/`, `public/labs/teardown/`
  are a live notebook other sessions write. Never edit them; every check asks `isLive()` / `isLivePath()`
  (`src/data/exempt.js`) and at most warns.
- **The repo is public, branches too.** No key, token, private link or never-publish name in any file. The checker
  holds only hashes (`src/data/never-publish.json`); the plain list is the agent kit's
  `skills/blog-post/never-publish.txt`. Keys come from `python3 ~/.claude/bin/getkey.py NAME` inside a script.
- **Every post waits for Aaron's OK** in his own words (a request to post or publish it, in any words, counts; a
  request to write or draft does not). No agent or scheduled job gives it. His one standing OK (24 Nov 2026): the one
  post a daily X experiment makes goes live through the agent kit's `daily-x-experiment` skill while its publish
  switch reads live; while off, that post is not committed here at all, and `npm run new-post` is not run for it (it
  pushes an id claim to `main`; `NEW_POST_NO_CLAIM=1` skips that).
- **No IP addresses** anywhere in the Worker. No unlisted post in any list, feed, card or `/stats`.
- **Keep every behaviour.** The post components and the homepage overlay are the point of the site (`tests/e2e/`).
- **Other repos write** `public/courses/**`, `src/data/courses/*.json`, `src/data/lore/*.json`: never edit by hand.
- Video and audio live in R2, not git (`docs/MEDIA.md`).

## Commands

`npm run new-post "Title"` (never pick an `AO-###` by hand; it claims the id at once with a one-line commit to
`main` in `scripts/tools/claimed-ids.txt`, and says so when offline it could not), `npm run check [-- <paths>] [-- --strict]`,
`npm run build`, `npm test` (also checks the last build's `dist/`), `npm run e2e`, `npm run media:push` /
`media:verify`, `npm run music:press` (after any change to `src/data/music.json`), `npm run never-publish:hash -- <list>`. An agent's `npm run dev` / `preview` runs in the background:
`npx astro dev stop` ends it.

`npm run e2e` on a box without Playwright's pinned Chromium runs the desktop projects on one the box has (cloud
boxes: `/opt/pw-browsers`; Windows: an older Playwright build or Google Chrome) and says which; `E2E_CHROMIUM=<path>`
picks another (`tests/e2e/browser.mjs`). There is no stand-in for WebKit: without it run `-- --project=desktop` and
say the phone projects were not run.

`astro` stays pinned at 7.4.1: later releases need Node 22.23.4 and agent boxes run 22.22.0.

## Docs

`WRITING.md`, `PREVIEWS.md` (posts and their hover card), `docs/COMPONENTS.md` (the `<ao-*>` tags),
`docs/MEDIA.md`, `docs/WORKER.md` (routes, crons, bindings, secrets, flags), `docs/ASK.md` (RAG Goobie),
`docs/MUSIC.md` (the music page: adding a set or a song), `docs/TEA_ROOM.md`, `docs/TEA_HERO.md`.
