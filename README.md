# aaronorelup.com

Aaron Orelup's ledger of what he's learning about AI: posts, films, games, courses and the projects behind them.
Astro static site on Cloudflare Workers static assets, plus one Worker (`worker/`) for media from R2, counters,
search, Ask and read-aloud. Every push to `main` deploys; other branches fail their build on purpose.

```bash
npm install
npm run dev                      # local server (video and audio come from the live site)
npm run new-post "Title"         # a new post with the next AO-### id, claimed on main
npm run check                    # the post and code checker
npm run build                    # deploy-level checks, then the build into dist/
npm test                         # unit tests
npm run e2e                      # the Playwright behaviour suite
npm run media:push               # new video and audio to R2 (docs/MEDIA.md)
```

`ARCHITECTURE.md` maps the code, `CLAUDE.md` has the rules for agents, `WRITING.md` how a post is written. Posts live
at `/ledger/<slug>/`; `public/_redirects` keeps the old `/posts/<slug>/` paths working for good.

## The Christmas look

`CHRISTMAS` in `src/data/season.js` is its one switch: `switch: 'auto'` shows it from `from` to `until` (both days,
by each visitor's own calendar), `'on'` every day, `'off'` never, and `'preview'` only to an address with
`?christmas=on`. Push to `main` to change it. It is the homepage's 3D garden in winter (snow falling and lying, a
small thing to find at each stop) and a little snow on the cards' edges, nothing else. This season runs from
11 December 2026 to 6 January 2027, and a build made after that puts it on no page. `?christmas=on` or
`?christmas=off` on any address previews the site with or without it for the rest of the tab. Next year: a new `from`
and `until`.

## The Now page

`/now` shows the newest file in `src/content/now/`, and each stays at `/now/<date>/`. To update, copy the newest to
`src/content/now/YYYY-MM-DD.md` (today), rewrite it and its one-line `summary`, and leave the old files alone.

## The AI landscape

A snapshot is `src/data/ai-landscape/<date>.json` plus four dated folders (`ai-landscape/<date>/` under
`src/components/`, `src/scripts/`, `src/styles/`, `src/assets/`). To add one: copy the four folders and rewrite every
dated path (the unit tests fail on a leftover), add `src/pages/ai-landscape/<date>.astro` and `<date>/sources.astro`,
`public/ai-landscape/<date>/og.jpg`, put the date first in `SNAPSHOTS` (`src/data/ai-landscape.js`) and point
`src/pages/ai-landscape/index.astro` at the new `Page.astro`. Never edit an old snapshot's facts, words or pictures;
a fix that changes none of them may go into old snapshots' code. `LISTED` in the same file lists or hides the page.
Copy from the newest edition (2026-12-23, the visual essay); 2026-11-10 has an older shape. In the newest
one the words are `data/story.js`: advice in Aaron's voice, few words a stop, no scores and no source marks (sources have
their own page). Then update the essay's entry in `src/data/visual-essays.js`: `checked`, and its picture when the
opening changed.

## Visual essays

`/visual-essays/` is the shelf for pages that explain one subject with pictures and sources. Build the page at an address
of its own (`/ai-landscape/` is the pattern), then add an entry at the top of `src/data/visual-essays.js` and its picture,
1600 by 900 WebP, in `public/media/visual-essays/`.
