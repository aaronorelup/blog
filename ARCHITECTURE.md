# How aaronorelup.com is built

The map a fresh agent reads before changing code. It describes the tree **as it is**. A file that a planned task
will add appears only as a row marked `(planned, T#.#)`. Each task updates its own rows when it lands. Writers read
`WRITING.md` and `PREVIEWS.md` instead.

## In one paragraph

An Astro static site. Markdown posts become pages at build time. Cloudflare serves `dist/` as Workers static
assets, and one small Worker (`worker/`) runs only for what needs a secret or state: video and audio from R2, the
reads counter and the `/stats` snapshot in D1, the meaning half of search and Ask RAG Goobie (Workers AI, Vectorize,
DeepSeek), and the read-aloud recordings (ElevenLabs, into R2). Every push to
`main` is built by Workers Builds with `npm run build` and deployed; any other branch fails its build on purpose
(`astro.config.mjs`). There is no framework in the browser: pages are server-rendered HTML, and behaviour is plain
modules and custom elements.

## Where code runs (the folder tells you)

| Folder | Runs as |
|---|---|
| `src/pages/`, `src/layouts/`, `src/components/` | server-rendered markup, at build time |
| `src/scripts/`, `src/elements/` | the browser |
| `src/lib/` | pure functions at build time: no DOM, no fs except `paths.js` |
| `src/data/` | hand-kept data files, one decision each; the generated ones say who writes them |
| `src/content/` | posts, notes, research and the Now page's snapshots as Markdown (`src/content/CLAUDE.md`) |
| `scripts/` | Node: build plugins (`build/`), checks (`check/`), media (`media/`), tools (`tools/`) |
| `worker/` | the edge (Cloudflare Worker `blog`) |
| `tests/` | `unit/` (node:test) and `e2e/` (Playwright) |
| `public/` | copied into `dist/` as is. Other people write much of it: never scanned by the checks |

Files under `src/`, `worker/` and `scripts/` stay under 400 lines and open with at most 5 lines of header (what it
does, who reads it, its contract). `npm run check` enforces the ceiling (`scripts/check/code.mjs`), with a
grandfather list that only shrinks (`scripts/check/grandfathered.mjs`).

## A request

1. Cloudflare matches the path against `run_worker_first` in `wrangler.jsonc`: video, audio and HLS extensions,
   `/read/*` and `/api/*`. Everything else is a static file from `dist/`, served without running code, kept by the
   browser as long as `public/_headers` says. A miss goes to the Worker too, which answers `dist/404.html` with a 404
   that no browser keeps (`worker/media/not-found.js`).
2. The Worker (`worker/index.js`, map and answers in `docs/WORKER.md`) looks the path up in `ROUTES`:
   - `/api/reads` → `worker/reads/serve.js` (D1 `DB`, limiter `READS_LIMIT` keyed on the post). The counter
     AO-057's demo uses.
   - `/api/stats` → `worker/stats/index.js` (D1 `DB`, limiter `STATS_LIMIT`). One stored snapshot; 503 until it
     exists.
   - `/api/session` → `worker/session/serve.js`: whether Ask (and Ask by voice) is on; a Turnstile solve becomes a
     30-minute Ask token.
   - `/api/search` → `worker/search/serve.js` (`AI`, `SEARCH_INDEX`, limiters `SEARCH_ALL` and `SEARCH_Q`, the Cache
     API, D1): no token; the nearest chunks of the query.
   - `/api/ask` → `worker/ask/serve.js` (RAG Goobie, `docs/ASK.md`: limiters `ASK_LIMIT` keyed on the session and
     `ASK_ALL`, D1's answer cache and caps, a planner call and an answer call to DeepSeek at most, the build's
     `/ask/*` through `ASSETS`, an event stream).
   - `/api/ask/hear` → `worker/ask/hear.js` (Ask by voice: the Ask token, limiters `HEAR_LIMIT` keyed on the session
     and `HEAR_ALL`, the `ask_voice` switch, the `hear_daily` cap, one Workers AI Whisper call): a recording becomes
     `{ text }`, which the page asks through `/api/ask`; neither is stored. Any other `/api/` path is 404, a wrong
     method 405.
   - `/api/cranes` → `worker/cranes/serve.js` (D1 `DB`, limiters `CRANES_LIMIT` keyed on the post and
     `CRANES_ALL`, the `cranes` switch and the `cranes_daily` cap): POST folds a listed post into one crane, GET gives
     the current thousand, or with `?of=<n>` the finished one crane n is on.
   - `/api/lantern` → `worker/lantern.js`: a 302 to the `LANTERN_URL` secret, the homepage's lantern door (the
     address is in no file of this public repo).
   - anything else → `worker/media/serve.js`: this Cloudflare location's own copy when it has the version the build
     lists (`edge.js`, the Cache API), then R2 `MEDIA` (bucket `aaronorelup-site-media`), with byte ranges and ETags,
     or the asset (`ASSETS`) for the media still in git, sized from `/media-sizes.json`. A
     `/read/<slug>/<hash>.json` not recorded yet is `200 { ready: false }`.
3. The crons (`CRONS` in `worker/index.js`): every minute one small step of the stats gatherer
   (`worker/stats/index.js`, its pure half `worker/stats/shape.js`), of the search index sync
   (`worker/search/sync.js`) and of the daily sweep (`worker/cleanup.js`, at 03:07 UTC); every ten minutes one
   read-aloud recording step (`worker/read/step.js`).

## A build

`npm run build` = `node scripts/check/index.mjs --deploy && astro build`.

1. **The checker, deploy level** (`scripts/check/`). Only the rules that guard the live site can stop a deploy.
   Everything else is a counted warning, so one agent's slip never blocks the AO-073 fleet or the course
   publishers. See "Checks" below.
2. **Content** (`src/content.config.ts`, `src/schemas/*`): the schemas hold types and caps; the v2 content rules
   (`src/schemas/strict.js`: a topic, the title and summary caps, a listed post's verdict) fail the build once
   `STRICT` is on, and until then only on posts that have a topic (the checker reports the rest). Live notebooks
   (`src/data/exempt.js`) are held to types only, for good.
3. **Markdown** (posts, notes, research) goes through the unified (remark/rehype) pipeline, `markdown.processor:
   unified()` from `@astrojs/markdown-remark` (Astro 7's default, Sätteri, runs no rehype plugins): Shiki with both
   themes as CSS variables, then the rehype plugins in `scripts/build/markdown.mjs`, in order: `rehype-post-images`
   (raw HTML parsed; every picture gets its width, height, its `data-full` copy and a `srcset` of smaller copies, all
   but an opening one load lazily; a video below the opening waits for its poster), `rehype-heading-ids`
   (github-slugger ids, pinned; an id the page uses gets `-1`) and `rehype-post-text`, the one extraction every
   feature reads (below). A Markdown file that fails to render fails the build as Astro reads it; a live notebook's
   renders blank instead (`markdownProcessor` in `markdown.mjs`), with Astro's logged error.
4. **Integrations** (`astro.config.mjs`), in order: `statsPages`, `loreThumbs`, `media` (no file over 25 MiB,
   no video or audio in `public/` outside `STAYS_IN_GIT`), `pictures` (writes every smaller copy the pages name),
   `pagefind` (the words index of the listed posts and
   notes, `dist/pagefind/`; lenient until a main build has written it), `verifyDist` (the frozen contracts over
   `dist/`, then the budgets, printed). The config also defines `__PUBLIC_DIR__` (read by `src/lib/paths.js`) and, for
   `astro dev` only, the `/api/stats` fixture.

### What the build writes, and who reads it

| File | Made by | Read by |
|---|---|---|
| `/ledger/<slug>/`, `/ledger/<slug>/notes/` | `src/pages/ledger/[slug].astro`, `[slug]/notes.astro` | readers, the homepage overlay (it fetches the page and mounts its view, `article[data-post-article][data-panel-view]`) |
| `/og/<slug>.jpg` | `src/pages/og/[slug].jpg.js`, drawn by `src/lib/og/` | X and other link previews: each listed post's `og:image`, `?v=<h8>` |
| `/og/page/<name>.jpg` | `src/pages/og/page/[name].jpg.js`, drawn by `src/lib/og/` | the same for each listed page that isn't a post or a notes page (`src/lib/og/pages.js`), `?v=<h8>` |
| `/ledger/previews.json` | `src/pages/ledger/previews.json.js` | `src/scripts/cards/data.js` (the hover card, search results, Goobie's related posts), `worker/reads/serve.js`, `worker/cranes/serve.js`, `worker/stats/index.js` |
| `/pagefind/` | `scripts/build/pagefind.mjs` (Pagefind's Node API over `dist/ledger/**/*.html`) | `src/scripts/search/keyword.js`: only what carries `data-pagefind-body` (a listed post's or notes page's text) is in it |
| `/stats-pages.txt` | `scripts/build/stats-pages.mjs` | `worker/stats/index.js`: the only pages `/stats` may name |
| `/version.json` | `src/pages/version.json.js` | the live check after every push |
| `/media-sizes.json` | `src/pages/media-sizes.json.js` (`{ path: [bytes, md5] }`) | `worker/media/edge.js`, for media still in git |
| `/rss.xml`, `/sitemap.xml` | `src/pages/rss.xml.js`, `sitemap.xml.js` (with `src/lib/sitemap.js`) | feed readers, search engines |
| `/llms.txt`, `/llms-full.txt`, `/ledger/<slug>.md`, `/ledger/<slug>/notes.md` | `src/pages/llms.txt.js`, `llms-full.txt.js`, `ledger/[slug].md.js`, `ledger/[slug]/notes.md.js`, from `src/lib/agent-text.js`: listed posts only, a live notebook by its summary and no twin; `/llms.txt` also names each course with its counts and every published lesson whose page is built (`publishedLessons`), Now, About (no email) and the projects (a link to a hidden post, a download or an anchor falls back to `/projects/`), and `/llms-full.txt`'s size (`src/lib/agent-corpus.js`, which the note for agents gives too) | agents and crawlers (llmstxt.org); each twin is linked from its page's head (`rel="alternate" type="text/markdown"`), and every page links `/llms.txt` |
| `/courses/i-love-my-evening-television/**/thumbs/` | `scripts/lore-thumbs.mjs` | the lore course's index cards, entity sheets and episode pages |
| `/_astro/pic/<width>-<h8>/<path>` | `scripts/build/pictures.mjs`, addressed by `src/lib/pictures.js` | every `srcset` of posts, `picture()` and `data-copies`: WebP copies of pictures in `public/`, kept in `node_modules/.astro/pic/` between builds |
| `/search/manifest.json`, `/search/docs/<kind>-<slug>.json` | `src/pages/search/`, from `src/lib/search/` | `worker/search/sync.js`, which embeds the docs whose hash moved |
| `/ask/manifest.json`, `/ask/{pack,doc,catalog,overview}-<h8>.txt` | `src/pages/ask/`, from `src/lib/ask/` (checked by `scripts/build/ask-dist.mjs`) | `worker/ask/`: RAG Goobie's prompt, pre-escaped fragments the Worker sends as they are (`docs/ASK.md`) |
| `/read/index.json`, `/read/<slug>.json` | `src/pages/read/`, from `src/lib/read/`, for the posts it records (listed, never a live notebook) | `worker/read/step.js`, which records the sections whose hash isn't in R2 yet |

### The extraction: `text`

`rehype-post-text` walks each rendered post, note and research page once. A page reads the result as
`(await renderEntry(entry)).remarkPluginFrontmatter.text`; nothing re-parses Markdown with regexes. The same walk puts a
component's `cols` and `aspect` on it as `--ao-cols` and `--ao-aspect`, so its place is held before its script arrives.

```ts
type Text = {
  words: number;                                  // the main read: what read.blocks hold
  headings: { depth: 2 | 3; id: string; text: string }[];
  sections: { anchor: string; heading: string; text: string; folded: boolean }[];
    // the opening (anchor '') then one per h2; blocks joined by "\n\n"; <details> text kept, and the section folded
  read: { blocks: ['h' | 'p' | 'li' | 'q', string][] };   // block i is the element stamped data-r="i"
  full: { anchor: string; heading: string; text: string }[];
    // RAG Goobie's text: split at sections' h2s, everything a reader sees: paragraphs, lists, h3/h4, table rows
    // "a | b", code (cut at 2,000), captions, folded text; never pictures, players, svg, <ao-*> insides, aria-hidden
  elements: string[];                             // the post components used: ['ao-compare', 'ao-demo/synthid']
  links: string[];                                // same-site hrefs of <a>, as written
};
```

What is read is `src/lib/text/rules.js`, which the browser uses too: `p`, `li` (its own text), `h2`-`h4`,
`blockquote > p`, `dt`, `dd`; never `pre`, `table`, `figure`, media, `<details>`, `sup`, `<ao-*>`, `.ao-meta`,
`[aria-hidden]`, `[data-noread]`, inline code that isn't a plain word (stamped `data-noread`), or a list whose items
are mostly numbers. Every `<ao-*>` is stamped `data-pagefind-ignore`. A tag with no `src/elements/<tag>/` folder
fails the build, or only warns in a live notebook.

## The tree

### Root

| Path | What |
|---|---|
| `CLAUDE.md` | the rules for any agent here: base, landing, hard rules, commands, doc map |
| `README.md` | what the site is and the commands |
| `WRITING.md`, `PREVIEWS.md` | how a post and its hover card are written |
| `docs/MEDIA.md` | video and audio in R2: `media:push`, `media:verify` |
| `docs/WORKER.md`, `worker/CLAUDE.md` | the Worker: routes and their answers, crons, bindings, secrets, tables, flags; its rules |
| `docs/COMPONENTS.md` | the post components: each `<ao-*>`'s markup, attributes and behaviours |
| `docs/ASK.md` | RAG Goobie: how an answer is made, its caps and costs, the eval and its gates |
| `docs/TEA_HERO.md` | the tea room's 3D hero: the first picture on every path, its layouts, the manifest, the loader, the tools, the steps to the final assets |
| `docs/TEA_ROOM.md`, `docs/tea/reference/` | the rebuilt tea room: the look as rules, the code, the tools and their calibration, the tests; the two prototypes' notes and generation logs and the site's tokens, copied |
| `ARCHITECTURE.md` | this map |
| `astro.config.mjs` | site, `compressHTML: true` (Astro 7's default, `'jsx'`, drops the space between inline elements), integrations, the unified Markdown pipeline and its plugins, CSS minified by esbuild (Vite 8's Lightning CSS rewrites the tokens' `rgba()` colours, which the `/stats` canvas parses), the main-only guard |
| `wrangler.jsonc` | the Worker `blog`, every binding, `run_worker_first`, both crons, the vars (secrets by name only) |
| `.dev.vars.example` | the local test keys for `wrangler dev` (copy to the git-ignored `.dev.vars`) |
| `.node-version` | 22.23.4, the Node Workers Builds uses. `astro` stays pinned at 7.4.1, the last release that runs on agent boxes' 22.22.0 (CLAUDE.md, Commands) |
| `package.json`, `package-lock.json`, `tsconfig.json`, `src/env.d.ts`, `.gitignore` | the scripts and dependencies, TypeScript for the `.ts` schemas and Astro's types, what git leaves out |
| `public/_headers` | noindex for three hidden pages; a year, `immutable`, for the content-hashed `/_astro/*`, `/fonts/*` and Pagefind's index files; five minutes for the rest of `/pagefind/*` and `/ledger/previews.json`; a day for `/media/icons/*` and the music page's paintings, covers and levels; everything else, pictures by a plain name too, is checked on every use (Cloudflare's default); last, `charset=utf-8` on `/llms.txt`, `/llms-full.txt`, `/robots.txt` and every `.md` twin (static assets drop the one the page set), noindex on the twins, `Access-Control-Allow-Origin: *` on those and on `/ledger/previews.json`, `/rss.xml` and `/sitemap.xml` (one rule a path, never `/api/*`), `text/html; charset=utf-8` on every HTML page (`/*/` and `/`), and a `Link` to `/llms.txt` on `/` and `/ledger/` |
| `public/robots.txt` | everything may be crawled; `Content-Signal: search=yes, ai-input=yes, ai-train=yes`; agents pointed at `/llms.txt`; the sitemap |
| `archive/2026-10-29-before-rework/` | every post as it was before the rework (read only) |

### `src/content/` and `src/data/`

| Path | What |
|---|---|
| `src/content.config.ts`, `src/schemas/{post,preview,note,project,research,now}.ts` | collections and their schemas |
| `src/schemas/strict.js` | `v2Rules()` (a topic, the title and summary caps, a listed post's verdict) and `STRICT`, the rollout switch: false, they fail `npm run check` and `npm test` and the deploy build prints them; true, they fail the deploy build too. The schema and `check/frontmatter.mjs` both read it |
| `src/content/posts/<slug>.md` | one post. The file name is the URL slug. `id` is `AO-###` from `npm run new-post` |
| `src/content/notes/<slug>.md` | the full making-of of a split post (`post`, `title`, `summary`) |
| `src/content/research/` | the research collection (`/research/`) |
| `src/content/now/<YYYY-MM-DD>.md` | one dated snapshot of the Now page (`summary`, `draft`): the file name is its date. The newest is `/now`, each one stays at `/now/<date>/`, and History lists them all. An update is a new file, never an edit (README.md, "The Now page") |
| `src/content/projects/<name>.yaml` | one card of `/projects` (`src/schemas/project.ts`): section, state, needs, picture, links, posts; private cards link only to this site |
| `src/data/taxonomy.js` | `TOPICS`, `PROJECTS`: the only place their names live |
| `src/data/authors.js` | `VOICES`: the AI agents that write as "I" (`voice: claude`, `voice: astra`); every place that must know who "I" is reads it: the schemas, the byline, `Head`, `jsonld.js`, `agent-text.js`, `lib/ask/` and `contracts.mjs`. `lib/ask/words.js` also names each in its rules |
| `src/data/picks.js` | `START_HERE` (the ledger's five Start here posts) and `REEL` |
| `src/data/tea-chapters.js`, `tea-picks.json` | the chapters of the tea room being rebuilt (`TEA_CHAPTERS`: the picker's id, the section's `dom` id, `kind`, `topic`, the title from `COPY` and the taxonomy, each shelf's `max`, the kind it holds, a projects shelf's `section`, and what fills it when `auto`); the owner's picks for them, written only by `npm run tea:picks` ("The tea room's picks" below) |
| `src/data/limits.js` | every text cap and target, preview media, icon, project picture and og sizes |
| `src/data/cranes.js` | the cranes: `THOUSAND`, each topic's paper (`PAPERS`, `paperOf()`) and every word the fold and `/cranes/` show |
| `src/data/exempt.js` | `LIVE_NOTEBOOKS`, `isLive()`, `isLivePath()`: what no rule may fail or touch (and the project AO-073's file doesn't name); `HELD`, `isHeld()`: posts waiting for Aaron's own rewrite (AO-028), which the content rules only warn about |
| `src/data/site.js` | `NAV` (key, href, label, overlay) and `SOCIAL`: the chrome's links; a NAV key is also a view's name. `OWNER`: the name and the About page that structured data names |
| `src/data/season.js` | `CHRISTMAS`, the Christmas look's one switch for everyone (`switch`: `'auto'` from `from` to `until` by the visitor's own calendar, `'on'`, `'off'`, `'preview'` only to an address with `?christmas=on`) and its dates; read only by `chrome/Head`, so every page built with it gets the look and `/ai-landscape/` and `public/` pages do not; a value typed wrong fails the build |
| `src/data/pages.js` | `PAGES`: the `<title>` and description of `/`, `/ledger/`, `/projects/`, `/about/`, `/research/`, `/cranes/` and `/now/`, by address, read by the page and by its share card; `nowTitle()` for `/now/<date>/` |
| `src/data/fonts.json` | written by `scripts/tools/fonts.mjs`: the font preload, each self-hosted face's range (`basic`, what nearly every page shows, the rest of latin, and `signs`), the code points no family has |
| `src/data/banned-phrases.js` | the phrases and dead links WRITING.md bans (plain: nothing private) |
| `src/data/never-publish.json` | salted SHA-256 of the private never-publish terms (`npm run never-publish:hash`) |
| `src/data/public-keys.js` | keys meant to be public: Ask's Turnstile site key |
| `src/data/ask.js`, `ask-packs.json` | RAG Goobie's example questions (checked, G8), `CYCLE_MS`, `ABOUT_POST` (the button's card); the pinned pack starts |
| `src/data/voice.js` | the read-aloud voice, model, format and settings, `EXTRACT_V`, `SPEAK_V`: every recording's hash covers them |
| `src/data/media-manifest.json` | every file in the R2 bucket, its size and MD5 (`npm run media:push`) |
| `src/data/courses.js` | the courses |
| `src/data/courses/*.json`, `src/data/lore/*.json` | written by the course publishers in other repos: never by hand |
| `src/data/ai-landscape.js`, `src/data/ai-landscape/<YYYY-MM-DD>.json` | the AI landscape: `SNAPSHOTS`, its registry (newest first, plain data), `LISTED`, its one switch for being listed (off: noindex, `ao-secret` so no `stats-pages.txt` entry, no sitemap entry, no project card, a Draft label; read by `Page.astro`, the sources pages, `sitemap.xml.js` and `lib/content.js` `projects()`), and each snapshot's frozen fact base: its facts, words and pictures never change once it lands, a bug fix to its code may (README.md, "The AI landscape") |
| `src/data/visual-essays.js` | `VISUAL_ESSAYS`, the shelf at `/visual-essays/`, newest first: each essay's title, address, one line, the questions it answers, its picture and the day its facts were checked (README.md, "Visual essays") |

### `src/lib/`, `src/pages/`, `src/layouts/`, `src/components/`

| Path | What |
|---|---|
| `src/lib/content.js` | the only importer of `astro:content`: `allPosts`, `listedPosts`, `notesBySlug`, `research`, `projects` (the AI landscape's card only once its `LISTED` is on), `nowSnapshots` (newest first, drafts left out, names checked), `renderEntry`, `textOf` (the extraction), `slugOf` |
| `src/lib/{posts,cards,icons,dates,paths}.js` | listing, ledger order, older/newer and `related()` (Read next: project, then topic, then date), the card shape, icons by id, UTC dates, `PUBLIC_DIR` |
| `src/lib/glyphs.js` | the line drawings: a topic's glyph (where a post has no icon) and the search lens; Astro and the browser read it |
| `src/lib/text/rules.js`, `hash.js` | what a reader reads (shared with the browser's read-aloud), content hashes |
| `src/lib/text/minutes.js` | reading minutes from `text.words` (the post header's, the card's and the ledger row's) |
| `src/lib/og/` | `card.js` draws a share card with sharp (1200×630 JPEG: icon or glyph, id and topic, the title in Zen Maru Gothic from `src/assets/fonts/`, the verdict); `image.js` names it by hash, keeps it in `node_modules/.astro/og/`, and fails the build on a card that can't be drawn, except a live notebook's, which falls back to `public/og/default.jpg`; `pages.js` lists the listed pages that aren't posts or notes pages (`data/pages.js`, each Now snapshot and research document) and gives each the same card with its own title and, under it, its description (`pageImage`), which both layouts ask for by the page's address |
| `src/lib/pictures.js`, `picture.js` | `smaller()`: a picture's smaller WebP copies as a `srcset` ending in the original (null when there is nothing to gain), their widths (`widthsFor(slot)`: the slot's own first), their addresses, and `make()`, which encodes them into the cache; `picture(src, sizes)` gives an `.astro` component's `<img>` its attributes |
| `src/lib/build.js` | `COMMIT`, the commit a build is made from (the `ao-build` meta) |
| `src/lib/agent-text.js` | the agent layer, pure: `twinPosts`/`twinNotes` (listed, never a live notebook), `postTwin`, `notesTwin`, `stripComments`, `absolutize`, `llmsTxt` (with its courses, Now, About and projects sections, `clip`, `projectLink`), `llmsFullTxt`, `sizeOf`, `agentNote` (the text of `chrome/AgentNote`, with `/llms-full.txt`'s size) |
| `src/lib/agent-corpus.js` | `/llms-full.txt`'s text (`corpusText`, which its page writes) and its size in bytes, made once a build (`corpusBytes`, for `/llms.txt` and the note for agents) |
| `src/lib/jsonld.js` | schema.org data for `chrome/Head`, one `@graph` a page with the owner's `person` (`OWNER`, `sameAs` the `SOCIAL` profiles, `@id` `/about/#person`, no image): `blogPosting` (a listed post: headline, description, datePublished, url, image, inLanguage, `isPartOf` the WebSite, publisher and author the person; no author on a post an AI agent wrote (its `voice`, `data/authors.js`), whose page says so), `notesArticle` (a listed notes page, part of its post, by its post's voice), `profilePage` (`/about/`), `webSite` (the homepage, `@id` `/#website`), `scriptText` (the JSON with every `<` escaped) |
| `src/lib/season.js` | the Christmas look's pre-paint script, inlined by `chrome/Head` while `seasonShips()` (never with the switch `'off'`, and on `'auto'` not in a build made from 00:00 UTC two days after `until`): for the visitor's day and `?christmas=on\|off` (kept for the tab in `sessionStorage`) it sets `<html data-season="christmas">` and links `styles/season.css` with `blocking="render"`; out of season it loads nothing. The URL rides in its config, never as a quoted `href=` |
| `src/lib/sitemap.js` | the data half of `/sitemap.xml`: `publishedLessons` (every lesson `published` in `src/data/courses/*.json`, read only, whose page is built and not noindex; `/llms.txt` names them too), `courseLessons` (those, dated by the course's `updated`), `courseDay` (a course page's date), `hostedWorks` (the pages under `public/games/`, `presentations/`, `tools/`, `labs/` that listed posts link, never a live path, the tea room's labs or a noindex or refresh page, dated by the newest post that links them) |
| `src/lib/read/` | `posts.js` (`recordable`: the posts recorded, listed and never a live notebook; `ranked`, the cron's order), `sections.js` (a post → sections and their hashes), `speak.js` (the copy the voice reads: numbers, money, units, dates, clock times and lengths spelled out, with its map back to the screen), `align.js` (the voice's character times → words). `speak.js` and `align.js` run in the Worker too |
| `src/lib/search/chunks.js`, `docs.js` | a listed post or its notes → search chunks (the short version, then each h2 section, at most 1,500 characters) and the manifest; `docs.js` reads the build's posts once |
| `src/lib/goobie-lab/` | the Goobie lab's pure half, shared by `scripts/eval/lab/` and the `goobie-lab` demo: `corpus.js` (every listed post but the live notebooks, in full, with its date and projects, from `/ask/manifest.json`, its packs and `/rss.xml`, the project labels mapped by the caller so `src/data/taxonomy.js` stays out of the page; `within()`, the same corpus on a set of slugs), `tools.js` (the agent's `list_posts`, `grep` and `read`, and their schema) |
| `src/lib/ask/` | RAG Goobie's build: `caps.js` (every cap, `est()`), `words.js` (every prompt word), `price.js` (DeepSeek's prices, peak, cost, worst), `docs.js` (listed posts and notes, the one astro:content reader here), `corpus.js` (numbering, cuts), `blocks.js` (doc blocks, the catalog, fragments), `packs.js` (whole or split, pinned ranges), `manifest.js` (`assemble()`: files and manifest), `build.js` (`askBuild()`, once a build) |
| `src/lib/lore*.js` | the lore course's data and drawings |
| `src/lib/projects.js` | the projects page's data: `SECTIONS`, order, state chips, needs glyphs, pictures or icons, `DERIVED` (the course's live lesson count); a card linking an unlisted post fails the build |
| `src/pages/index.astro` + `src/layouts/Home.astro` | the homepage: the tea house scene's markup (classes from `home.css`, no inline style), `ModeToggle`, and its overlay frame (`PanelChrome` around an empty `[data-panel-host]`); `Home` links `site.css`, `views.css`, then `home.css`, and its head script marks a page the scene will stage (`data-stage-pending`: WebGL, no reduced motion, no `?tier=static`; off after 10 s whatever happens) |
| `src/pages/music/` | `/music/`, one cut-open apartment building where every release is a room (`docs/MUSIC.md`: how to add one), and a page a film (`[film].astro`). `src/data/music.json` is every release, in the order it plays, with its parts and its neighbours' notes; `src/data/rooms.js` what moves in each painting; `music-pressed.json` and `room-art.json` are written by `npm run music:press` (`scripts/music/`). `src/lib/music/` holds the queue's order, the pressed files' names and which room a release gets. `src/scripts/deck.js` bundles as `/joy/tape.js` for the library, chair and labs, with only the names, files, lengths and covers of `music.json`. One tab-local player (`src/scripts/tape.js`) drives either the dock at the foot of the music page or the floating cassette. Music follows the displayed order and wraps after the last song. The chair still plays its four tapes |
| `src/components/music/` | the rooms: `Stage` (a painting that keeps its shape at any crop, with its props), `SetRoom` (a DJ set's floor and its parts), `Flat` (a single or gallery song), `Play` (the link that becomes a play button), `Dock` (the player) |
| `src/scripts/house/` | the building's life, `views/music.js`'s module: `index` (wires it to the player through `mu:sync`, `mu:tick`, `mu:play`, `mu:hello` on the view), `stages` and `light` (one shared WebGL canvas: lamps that glow with the bass, things that hop, a lean by depth map; still paintings without WebGL, in software WebGL, on reduced motion or save-data, or when frames come late), `walls` (listening through a low-pass filter, and opening the door at that second), `levels`, `props` (painted clocks, lamps and signs that follow a set), `skyline` (the slider), `night` (notes, the roof's clock, the fourth floor), `elevator` (the car that shows where you are, and that a hand can pull to go somewhere else), `floors` (cinema, vending machine), `directory` |
| `src/pages/{ledger,projects,about,courses,stats,404}.astro`, `ledger/[slug].astro`, `ledger/[slug]/notes.astro`, `now/index.astro`, `now/[date].astro` | the panel pages |
| `src/pages/og/[slug].jpg.js`, `og/page/[name].jpg.js` | each listed post's share card, and each other listed page's (`src/lib/og/`) |
| `src/pages/courses/**`, `src/pages/research/**` | the course and research pages; `research/[slug].md.js` writes each document's raw Markdown copy for agents, as `ledger/[slug].md.js` and `ledger/[slug]/notes.md.js` do for listed posts and their notes (`src/lib/agent-text.js`) |
| `src/pages/search/` | `manifest.json.js`, `docs/[doc].json.js`: search's build files |
| `src/pages/ask/` | `manifest.json.js`, `[file].txt.js`: RAG Goobie's build files |
| `src/pages/read/` | `index.json.js`, `[slug].json.js`: read-aloud's build files |
| `src/layouts/PanelPage.astro` | every panel page: `site.css` (a view's page adds `views.css`), `chrome/AgentNote`, `chrome/Head` (`published`: shared as an article; `markdown`: the page's twin; `profile`, `notesOf`: its JSON-LD), `ModeToggle`, `PanelChrome` (`active` lights the nav, `view` names the view), after the first paint `mountView` on its `[data-panel-view]`, and `ahead()` |
| `src/components/chrome/` | `Head` (share tags, `ao-build` meta, font preload, the pre-paint mode script, the Christmas look's pre-paint script while `seasonShips()` (`lib/season.js`, with `styles/season.css` imported `?url&no-inline`), on every page `og:site_name`, `og:locale`, `twitter:site` (the X handle from `SOCIAL`), `twitter:creator` except where the page says an AI agent wrote it (its `voice`), and `og:image:width`/`height` on a card under `/og/`; one JSON-LD block on a listed post, its notes page (`notesOf`), `/about/` (`profile`) and the homepage, none on a noindex page; the `/llms.txt` alternate on every page and a twin's `text/markdown` alternate where one is passed; both layouts), `AgentNote` (the note for agents, first in `<body>` of `Home`, `PanelPage` and `TeaRoomPage`: an HTML comment and `.ao-agent`, clipped to a pixel, `aria-hidden` and `data-nosnippet`, outside every `[data-panel-view]`; `TeaPage` is held to its bytes until the swap, so `/tea/` has none), `PanelChrome` (header, nav, scroller, footer; `data-active-view`, and `data-panel-view` on a standalone page's view wrapper), `ModeToggle`, `Glyph` |
| `src/components/ledger/` | `LedgerView` (`/ledger/`), `SearchBox` (the box and its Search \| Ask RAG Goobie switch, the line under it), `StartHere`, `PostCard` (icon or glyph, title, stamp: Start here's and a post's Read next), `Chips` (topic and project counts, real links `?topic=`), `LedgerRow` (icon or glyph, title link with `data-ledger-entry`, summary, meta, the stamp's `<details>` short version) |
| `src/components/{about,courses,research,now}/` | `AboutView`; `CoursesView`, `LessonList`, `Coin`; `ResearchView`; `NowView` (a snapshot, then History) |
| `src/pages/tea/index.astro`, `src/layouts/TeaPage.astro`, `src/components/tea/` | the tea room (`/tea/`): the whole site on one chaptered page, every list from the main site's own helpers (`listedPosts`, `START_HERE`, `projectsPage`, `COURSES`, `nowSnapshots`, `research`) and every item linking to its main-site page. `TeaPage` (the shared `Head` read through `teaSeo()`, `styles/tea/tea.css`, `scripts/tea/rail.js`; its head's mark `data-tea-arrive` lands an address with a chapter at once), `TeaHero` (the 3D hero's markup contract: `[data-tea-hero]` > `.tea-hero-pin` > `hero/Stage` + `.tea-hero-box`), `TeaRail`, `TeaChapter`, `TeaBreath`, one component per chapter; About renders `about/AboutView` itself. `hero/` belongs to the 3D hero |
| `src/pages/labs/tea-room/engine/index.astro`, `src/layouts/TeaRoomPage.astro`, `src/components/tea/room/` | the tea room being rebuilt, at `/labs/tea-room/engine/` until the swap (noindex, in no sitemap, linked from nowhere): the chapters only through `teaChapters()`, each chapter's scene compiled and checked at build time by `src/lib/tea-scene.js`; `TeaRoomPage` (the head script picks live or book mode before the first layout: no script is book mode), `RoomStage`/`RoomScene`/`RoomScreens` (the fixed stage, decoration only), `RoomChapter` (a section, its anchor, its real `h2`), `RoomPaper`/`RoomWindow`/`RoomLink`/`RoomButton`/`RoomSlot`/`RoomLoop`/`RoomEmbed`/`RoomIndex`, `chapters/<Id>.astro` (one per chapter, each its builder's); `TeaFooter` is today's, unchanged |
| `src/data/tea/<id>/` (`copy.js`, `scene.js`, `art.js`), `src/data/tea/embeds.js` | a chapter of the rebuilt tea room as data: every word (gathered into `COPY.room` in `src/data/tea.js`), its scenes in board units, which picture each picked item gets; what can be played and the chapter that plays it |
| `src/scripts/tea/room/engine/`, `media.js`, `chapters/<id>.js` | the rebuilt tea room's one scroll engine: pure `frame.js`, `plan.js`, `pose.js`, `project.js`, `tracks.js`, `screens.js`, `lengths.js`, `state.js`, `clock.js` (one function of scroll, time, pointer and layout); `boot.js`, `layout.js` (measures), `apply.js` (the only writer, and `state()`'s read-back), `load.js`, `ambient.js`, `index.js`, `pieces.js`, `meter.js` (`?meter=1`); `media.js` decides what plays; each chapter's set piece |
| `src/styles/tea/room/` | the rebuilt tea room's stylesheets, book mode first (`room.css` the entry on `tokens.css`, `type`, `paper`, `stage`, `index`, `book`, `embed`, `foot` (the footer's rules copied from today's page), `chapters/<id>.css`) |
| `src/lib/tea-picks.js`, `tea-chapters.js`, `tea-room.js` | the tea room's picks: `readPicks()` (the one reader: refuses what the page could not show, works out each visible shelf's items, warns), `picksFile()`, `fromPicker()` (a fractional count rounded down, as the picker shows it), `asPost()` (raw frontmatter as the schema hands it out); `resolveChapters()` (pure: the visible chapters with their rows, from `postRow` and `projectHref`); `teaChapters()` (the real site through `content.js`, build time). No page reads them yet |
| `src/data/tea.js`, `src/lib/tea.js` | the tea room's copy and its SEO switch (`TEA_SEO`, `teaSeo()` → `{ noindex, canonical, inSitemap }`, read only by `TeaPage` and `sitemap.xml.js`; shipped `'pending'`, which is what any new page gets); its pure shaping (`ledgerByTopic`, `postRow`, `loreHub`, `projectHref`, `counterLine`, `roman`) |
| `src/components/tea/hero/Stage.astro`, `public/tea/hero/` | the tea room's 3D hero (`docs/TEA_HERO.md`): the stage (the poster of the scene's opening frame, the first picture on every path, then the canvas) and `boot.js`; the scene's manifest, posters, picture layers and models (the final cast: Jefrie, her leap mesh, Yusef, the TV, the lantern) |
| `src/pages/visual-essays.astro`, `src/components/essays/EssaysView.astro` | `/visual-essays/`: pages that explain one subject with pictures and sources, each hung as a paper scroll. A panel page (`active="essays"`, `styles/essays.css`); the essays themselves live at their own addresses |
| `src/pages/ai-landscape/index.astro`, `<YYYY-MM-DD>.astro`, `<YYYY-MM-DD>/sources.astro`, `<YYYY-MM-DD>/facts.json.js`, `src/components/ai-landscape/<YYYY-MM-DD>/` | the AI landscape (`/ai-landscape/`, the newest snapshot, and `/ai-landscape/<date>/` for good): one explicit page file per date, never a shared `[date].astro`, which would put every snapshot's CSS on every page. `Page.astro` is a whole document of its own (none of the site's chrome, `Head` or `site.css`), its sections every file in `sections/`; `data/view.js` (the view model: the only reader of the fact base, it fails the build on a broken reference or an over-long string) and `data/copy.js` (every fixed word). In the first edition a fact's button carries only its claim's id (`Fact.astro`); what its proof card says is `/ai-landscape/<date>/facts.json` (the claims of `data/shown.js`, which `npm test` holds to the built page), fetched by `ui/proof.js` after the page has loaded, so the page's HTML doesn't pay for it; a card opened sooner says the button's words until it comes. No endpoint imports `Page.astro`: every module that imports a sheet has a say in the order the bundler gives them, and `npm test` checks that order in the build. **2026-12-23**, the visual essay for a newcomer, has its own shape: a walk of stops. `data/story.js` holds every word of the walk (Aaron's own advice, apart from the fact base), each section lists its stops in `data-stops` (screens into the section) with one block of words a stop (`Stop.astro`), and nothing is written on the page about sources: they are at `/ai-landscape/2026-12-23/sources/`; its `facts.json` is `{c, s}` (claims, sources) |
| `public/labs/tea-room/v1/` | a frozen copy (`scripts/tools/tea-freeze.mjs`, recipe "A frozen copy of a page"), noindex, in no sitemap, feed, index or `stats-pages.txt`: `/tea/` as it was on 2026-11-12. `v1/assets/` holds every file it loads, under its old path. Never edit it. The hero lab `/tea-lab/` was frozen beside it that day and removed on 2026-11-13 at the owner's word (tea-16 holds that it is gone) |
| `public/labs/tea-room/working/` | the working copy of the new tea room: look B's own page, copied on 2026-11-13 and developed in place from there (static, noindex). The owner chose look B as it is. Its `assets/` hold the public Tea Room's scenes, pictures and models |
| `public/tea-room/` | the public Tea Room, `/tea-room/` (`docs/TEA_ROOM.md`): plain modules and sheets the dev server serves as they are; the build bundles them into `/_astro/tea-room/` (`scripts/build/tea-room.mjs`). Code that a deploy took from an open tab: `startAgain()` in `index.html`, `late.js` |
| `public/labs/tea-room/tests/` | the owner's page of samples and tests from the rebuild, a static page built by hand outside the repo (pictures only, noindex). `public/labs/tea-room/a/`, `b/`, `c/` are the three looks tried first: never edit them |
| `src/components/projects/` | `ProjectsView` (`/projects`), `JumpRow`, `Highlights` (the reel from `picks.js REEL` and the cards marked `highlight`), `ProjectSection`, `ProjectCard`, `NeedsGlyph` |
| `src/components/post/Crane.astro`, `src/components/cranes/CranesView.astro` | Fold this page, the sheet at the end of a listed post (never an unlisted one or a live notebook); and `/cranes/` (`src/pages/cranes.astro`, `src/styles/cranes.css`), the string the folded ones hang on |
| `src/components/post/` | `PostView` (the article: `data-post-article`, `data-panel-view` `post` or `notes`, `data-slug`), `PostHeader` (icon or glyph, id · date · minutes, topic and project chips, title `data-r=t`, summary `data-r=s`, the byline on pages with a `voice` (Claude's and Astra's), `ReadAloud`), `ShortVersion` (`#short`, the post's card; none on an unlisted post), `NotesLink`, `Contents` (4+ h2, or 2+ h2 and 900+ words), `Related` (three `ledger/PostCard`s), `PostNav`, `ElementStyles`, `ReadAloud` (the Listen button; `data-read-hash` names this version's recording, absent on a post never recorded) |
| `src/components/lore/` | the lore course |

### `src/scripts/` and `src/styles/` (the browser)

| Path | What |
|---|---|
| `src/elements/` | the post components (`src/elements/CLAUDE.md`), one folder per tag (`ao-x/element.js`, `ao-x/style.css`): `enhance.js` (viewer hook, frames, `upgrade`), `registry.js` (a tag's `element.js` loads when a post has it), `_core/` (one player at a time, the now-playing bar, the viewer hook; the viewer and its zoom load on the first open; `later.js`, which gives a waiting video its poster and preload as the reader nears it), `_lib/` (times, tables, `h()`) |
| `src/scripts/ai-landscape/<YYYY-MM-DD>/`, `src/styles/ai-landscape/<YYYY-MM-DD>/`, `src/assets/ai-landscape/<YYYY-MM-DD>/` | the AI landscape's browser half: `index.js` (the entry: rung, story clock, chrome, then the scene after first paint; `window.__landscape`, the e2e hook; no WebGL, `?tier=static` or the skip link keep the text version), `scene/` (one three.js renderer, its own chunk on the shared `three`), `sections/` (one module each, loaded near its section; a long scene keeps its parts in a folder of the same name) and, in the first edition, `signatures/`, `worlds/` (each company's looks, no facts); `ui/` (the bar and its menu; in the first edition also the proof card, drawer, editions and expiry dates), `access.css` (loaded last: unlit stages unreachable, the 44 px finger floor, print); its own stylesheets and fonts, art and marks (a mark the page does not draw waits in `marks/<company>/source/`, never emitted), hashed into `/_astro/`. **2026-12-23** walks from stop to stop: `core/guide.js` (one turn of the wheel, flick or key carries the reader to the next stop, a page left between two settles on the nearer; `?guide=off` for tests), `core/ride.js` (the way into the next place: a section's `data-slow` gives the doors or the circle their own seconds), `core/walk.js` (a section's cameras, notes and hours, one per stop), `scene/ink.js` (the words, written on planes inside the scene, hung where their stop's camera sees them; a phone and the text version show the same words as HTML), `scene/house.js` (the tea house and its other sets, each by day and by lamplight), `core/touch.js` (a real button over whatever can be touched), `toys/` (the thing to play with in each company's room). A short window (under 540 px; from 2026-12-23 also a phone under 600 px, measured with its address bar showing), a lost context, a slow machine or a chunk lost twice falls back to the text version at the reader's section |
| `src/scripts/lazy.js` | `lazy(load, fallbackUrl)`: every dynamic import; a lost chunk (a deploy since the page loaded) navigates to `fallbackUrl` or reloads once; `leaving()` (the leaves door) marks a page leaving on purpose, so the loads it abandons reload nothing; `optional(load)` is for an ornament: lost, it is `null` and the page stays |
| `src/styles/elements.css` | the viewer, the now-playing bar, `.visually-hidden`, the components' caption convention: part of `site.css`; an element's own CSS is inlined into its articles by `components/post/ElementStyles.astro` |
| `src/elements/ao-demo/demos/<name>/` | the three `<ao-demo>` demos, `synthid` (AO-040: `model.js` the watermark maths, `ui.js`, a file per part, `index.js` mounts), `cf` (AO-057) and `goobie-lab` (AO-083: `ui.js`, a file per part, `live.js` the agent's tools on the site's own files, `runs/*.json` the recorded runs) and `tablecloth` (AO-092: `sim.js` the experiment's simulation, `draw.js`, `ui.js`, `index.js` mounts the parts), each an `index.js` exporting `mount(host, part)` and a `style.css`; `element.js` loads one when the reader is within a screen and a half of it, else once the page has been quiet a few seconds |
| `src/scripts/cards/` + `src/styles/cards.css` | the hover card: `data.js` (`previews.json`, fetched once and shared), `render.js` (the element and where it goes; the icon when a card has no still; a link's own `data-card-line`), `hover.js` (when: listeners, timings, media; `stats.astro` and `views/projects.js` import it) |
| `src/scripts/ledger/` | `filter.js` (the chips: one topic or project, `?topic=` read on load and kept with `replaceState`), `feed.js` (`bindFeedCopy`) |
| `src/scripts/search/` + `src/styles/search.css` | `box.js` (the box, `/`, the switch; a tap on it before `box.js` mounts, kept by `SearchBox.astro`'s inline script, is acted on when it does), `keyword.js` (Pagefind, on first focus), `semantic.js` (`/api/search`, 400 ms after typing, at most 40 a page), `merge.js` (reciprocal rank, the words half's pages first), `results.js` (rows, `pagePath(slug, kind)` and deep links `?hl=&hs=#heading`), `terms.js`, `ask.js` (Ask RAG Goobie: `/api/session`, Turnstile only when Ask is on, the session in `sessionStorage`, `/api/ask`'s stream), `ask-stream.js` (the stream's events), `ask-trace.js` (the steps and the summary line), `ask-answer.js` (the words typing in, the answer; its `[n]` numbered by post, each link's `data-card-line` naming its passage for the card), `examples.js` (the cycling placeholder), `hear.js` (Ask by voice: MediaRecorder, 30 s at most, `/api/ask/hear`, loaded on the microphone's first press) |
| `src/scripts/keys.js` | the first Space, Page Down, End or arrow on a panel page (`PanelPage`) gives `#panel-scroll` the focus, so the keyboard scrolls it before anything was clicked |
| `src/scripts/post/` | `target.js` (`targetOf(root, hash)`: the element a `#fragment` names, from the address, never `:target`), `highlight.js` (marks a deep link's sentence or words in its section, opens its `<details>`, centres it in `#panel-scroll`; loaded only for a `?hl=`/`?hs=` link), `contents.js` (the contents list: open beside the text from 1180 px, the heading read marked by an IntersectionObserver on `#panel-scroll`), `details.js` (opens the `<details>` holding the `#target`), `copy.js` (a Copy button beside every fenced code block, outside the `<pre>` and outside components) |
| `src/scripts/ahead.js` | `ahead(skip)`: speculation rules (Chromium, a mouse, eagerness `conservative`): the page a link leads to is fetched as the button goes down, and a reading page (the ledger, posts, research, Now, projects, About, courses) drawn behind this one. Never on hover or under a finger: a fetched page is a page view on `/stats`. `PanelPage` calls it, and the homepage overlay with the links it opens itself left out (`routes.js` `OPENED`) |
| `src/scripts/resume.js` | in every page's head (`chrome/Head`, inlined by the build): a tab that was listening to the cassette or the Music player gets `/joy/tape.js` again; the static labs load the same check as `public/joy/resume.js`. A song's own page loads `public/joy/carry-on.js` before it: that page's player takes the song over instead (`docs/MUSIC.md`, "A song's own page") |
| `src/scripts/views/index.js` | `mountView(root, fallbackUrl)`: imports `./<data-panel-view>.js` (through `lazy`) and runs its `mount(root, fallbackUrl)`; no module, no-op. `PanelPage` calls it, and the homepage overlay on each view it mounts, with the real page as `fallbackUrl`, which the post view hands to `enhance()` for its components' chunks |
| `src/scripts/views/post.js`, `notes.js` | the post view: `enhance()`, the contents list, folded details, where a link lands once the components drew (after Reload or Back the place kept in `history.state` by `post/place.js`: the block at the top of the panel and how far it had gone, which stays right while demos above it are still to load, for a `?hl=`/`?hs=` link the passage `highlight` marks, else the `#heading`; a place is held while the article grows, until the reader moves), the hover card (mouse only), and the Listen button (`read-aloud/listen.js`); `notes.js` is the same without Listen |
| `src/scripts/read-aloud/` | `listen.js` (`bind(root)`: the Listen button, loads the rest on first press, and first unlocks the voice and the one `<audio>` inside that tap, as iOS needs), `index.js` (karaoke mode: open, play, marks, click a word, follow; one of the page's players through `elements/_core/player.js`), `dom.js` (read blocks on screen, by the shared rules), `recorded.js` (the recording's parts on the `<audio>` Listen unlocked; once it is in, every tap plays synchronously), `speech.js` (the browser's voice), `bar.js` |
| `src/scripts/home/overlay/` | the homepage overlay: `routes.js` (`NAV` entries marked overlay, posts and notes, any query and hash), `load-view.js` (fetch on intent, with the scripts the page preloads, 12 parsed pages cached, `ao-build` compared, the page's stylesheets the homepage lacks (each page carries its own as `<style data-href>`, `build/inline-css.mjs`) adopted before the homepage's with no trip of their own, a fresh copy of `[data-panel-view]` each time), `frame.js` (the 560 ms flight), `panel.js` (history, Esc, resize, links, prefetch, a modal for the keyboard: the scene inert, focus in and back to the card's link, `mountView` on each view it shows; `onPanel(fn)` tells the scene `open`, `covered`, `closing`, `closed`) |
| `src/scripts/home/` | the homepage. `index.js` (the entry: theme, overlay, coin; after first paint, on WebGL only, the scene chunk, else `flat.js`), `theme.js` (the day/night tween: takes the switch's `ao-mode`, runs `--mix` on `:root` with `data-tweening`, flips `data-mode` halfway; `onMix(fn)`), `coin.js` + `lantern.js` (the coin; five night tosses open the door at `/api/lantern`), `flat.js` (the page without the scene: `home-flat`, a close stack) |
| `src/scripts/home/leaves-door.js` | the leaves door: a finished selection of exactly "leaves" in the hero line peels a leaf off the word (its outline: `src/data/leaf.js`, shared with the room) and opens `/leaves/#from=x,y,angle,size`, where the room's first paint holds the leaf where it hung; stores nothing |
| `src/scripts/leaves/`, `src/styles/leaves.css` | `/leaves/` (`src/pages/leaves/index.astro`, noindex, `ao-secret`, linked from nowhere): a cup of tea on Canvas 2D, one leaf per listed entry (`src/lib/leaves.js`), settling to read the next id; `index.js` mounts (`window.__leaves`, the e2e hook), `brew.js` the timeline, pure sim modules (`flow`, `leaves`, `glyphs`, `dye`, `ripples`, `liquid`) and the painters (`cup`, `paint`, `paint-leaves`, `fall` (the word-leaf's fall, the archive's, the rings), `stream`, `steam`, `seal`), `sound.js` WebAudio, `still.js` reduced motion; the brew keeps to the wall clock (a slow device shades less, never brews slower); copy in `src/data/leaves.js` |
| `src/scripts/crane/` | Fold this page, loaded by `views/post.js` once the reader is near the sheet: `index.js` (the states on `[data-crane]`: `waiting`, `ready`, `folding`, `folded`, or `still` under reduced motion; one POST a reader and post), `kept.js` (whose crane is whose: `localStorage['ao-cranes']`, nowhere else), `paper.js` (the sheet with every word of the post, its corners coloured), `patterns.js` (seven traditional patterns), `flight.js` (where it is at each moment, pure), `pose.js` over `fold-data.js` (the fold solved offline by `scripts/tools/crane/`), `gl.js` (WebGL 2: the paper and its shadow on the page), `math.js` |
| `src/scripts/cranes/` | `/cranes/`: `string.js` (25 threads of 40, where crane n hangs, the camera; pure), `gl.js` (every crane one instance of the folded sheet, their shadows on each other and on the wall), `index.js` (one GET a visit; drag, point, tap, arrow keys; `#crane-<n>`; the list in words under it, which is all there is without WebGL 2) |
| `src/scripts/home/scene/` | the tea house, its own chunk and its own small WebGL2 renderer (no three); `mount()` returns its state (`window.__homeScene`, the e2e hook). `scene.js` (boot, the frame loop, `panelState`: no input while the overlay's panel is up, no drawing while it covers the window; `bail`), `view.js` (the picture: the draws in order, the shadow maps, `paint(s, mix)` each tween frame), `gl.js` (programs, buffers, textures), `shaders/*.glsl` (`frame.glsl` heads every one), `unpack.js` (reads `baked/`), `foliage.js` and `plants.js` (the crowns, bushes and clouds, grown in the browser), `life.js` (grass, petals, fireflies, steam), `snow.js` (the winter's in place of the petals), `materials.js` (a row a material: the contract with the baker), `palette.js` (the world's day and night colours and light rig), `quality.js` (`QUALITY` rungs, `?tier=`, stepping down when slow), `waypoints.js`, `camera.js` (curves, one gesture per stop, input), `cards.js` (the staged page, `cardState`), `rail.js`, `exit.js` (flying out through the torii, outbound links); `xmas/winter.js` (the garden's winter while the Christmas look is on: its props' file and the snow, a chunk of its own that `scripts/home/index.js` fetches beside the scene's only in season and hands to `mount(winter)`) |
| `src/scripts/home/scene/baked/` | written by `npm run bake`, never by hand: `world.bin` (every shape of the house and garden with its light in it), `winter-wide.bin` and `winter-tall.bin` (the winter's props for a wide and a tall window), `sources.json` (what they were made from) |
| `scripts/tools/tea-house/` | the baker, where the tea house is written: `house.js`, `interior.js`, `garden.js`, `hills.js`, `lamps.js`, `winter/` (a file a prop) say what stands where (three.js here only); `collect.js` flattens it, `cull.js` drops what no visitor can see, `light.js` traces its light, `pack.js` writes it. After changing any of it, `materials.js` or `plants.js`: `npm run bake` (about a minute; `BAKE_RAYS=48` for a quick look) and commit `baked/`; `npm test` fails on a stale one |
| `src/scripts/home/dev/` | loaded only when asked: `staging.js` (backtick: fly the camera, place the lamp, copy the numbers), `diagnostics.js` (`?stats` readout, `?diag` frame pacing per rung) |
| `src/scripts/stats/**`, `src/styles/stats/**` | the `/stats` page: its own code, kept as is |
| `src/scripts/mode.js` | every page's day/night switch: the stored choice, `aria-pressed` (the mode asked for), and `ao-mode`, which the homepage takes over to tween (`home/theme.js`); elsewhere `data-mode` flips at once. A page drawn ahead or kept for Back takes the mode chosen on another page meanwhile |
| `src/scripts/views/projects.js` | the projects view's module (`mount(root)` → unmount): the hover card on its post links |
| `src/scripts/views/ledger.js` | the ledger view's module: chips, search box, feed copy, hover card; the rows out of sight are laid out once the browser is idle (`.ledger[data-whole]`, `ledger.css`) |
| `src/styles/tokens.css` | every panel colour as a day/night pair, the `--pc-*` tokens per mode (plain strings: the `/stats` canvas parses them), fonts, type scale, space, radii, z. `tests/unit/tokens.test.mjs` holds every small-text ink to 4.5:1 on its mode's page, tile, hover and code |
| `src/styles/season.css` | the Christmas look's touch on every page, linked only in season (`lib/season.js`), on `:root[data-season='christmas']`: a little snow resting on the top edge of the homepage's cards and the overlay panel, a drift in a post hover card's corner, one short cap on the two hairline boxes of the reading pages (night only) and on the day/night switch, a yuki-usagi on the gate's card; still, drawn as pseudo-elements with no content, nothing over text, the site's own colours |
| `src/styles/site.css` | the stylesheet of every panel page and the homepage, and all a post or notes page carries (`build/inline-css.mjs` writes it into each page's head): tokens, base, chrome, prose, post, read-aloud, cards, parts, elements |
| `src/styles/views.css` | the other views' own rules, after `site.css`: ledger, search, projects, about, research. Imported by the pages that show them (`pages/ledger`, `projects`, `about`, `404`, `now/*`, `research/*`, never their components, which the tea room reuses) and by `Home`, so the overlay adopts no second copy of it and a post page pays for none of it (section "Budgets"). `tests/unit/views-css.test.mjs` fails a built page whose HTML a rule here styles when it doesn't carry it |
| `src/styles/parts.css` | what the views share with a post page, in `site.css`: `.glyph`, `.eyebrow`, `.post-card*`, `.chip` (and `.chip-n`), `mark.hl` (the passage a search result or a citation lands on) |
| `src/styles/home.css` | the homepage only (linked by `Home` after `site.css` and `views.css`): its tokens (`--home-*` pairs, `--mix`) and the day/night tween (`:root[data-tweening]` mixes every pair by `--mix`), the scene's frame, cards, rail, coin, flash, the overlay's frame, the switch's homepage look and its place in the panel's header while the panel is up (`:root[data-panel-up]`), the staged first frame (`:root[data-stage-pending]`, what `enableStage()` leaves, so nothing moves when the scene mounts) and the close stack of `.no-js` and `.home-flat` |
| `src/styles/post.css` | the post page (`.post-*`, `.short-*`, `.toc*`, `.notes-link`, `.rel-*`); each part carries its own width, so a copy of the article's insides lays out the same |
| `src/styles/read-aloud.css` | the Listen button, karaoke mode's bar, `::highlight(ao-read)` |
| `src/styles/{base,chrome,prose,about,research}.css` | page-wide rules; the frame, the view header, shared hover states; long-form text (`.pc-prose`, folded `<details>`, and the classes a post's own HTML wears instead of `style=`, WRITING.md "Media"); the text pages (`.page-*`: About, Now, 404); a research document |
| `src/styles/projects.css` | the projects page (`.proj-*`), on `--pc-*` tokens only so the overlay's tween carries it |
| `src/styles/ledger.css` | the ledger (`.row-*`, `.chips`, `.chip-label`, `.chip-list`, `.start-*`, `.month`, `.ledger-feed*`), on `--pc-*` tokens only; part of `views.css` |
| `src/styles/fonts.css`, `public/fonts/` | written by `scripts/tools/fonts.mjs`: Google's own woff2 files, self-hosted under content-hashed names; `public/fonts/` also keeps the files that pages of `public/` name themselves |
| `src/styles/{lore,courses}.css` | the course looks (the Hidden Curriculum's latest-lesson card sizes its play circle by its own width: a container query) |
| `src/scripts/tea/rail.js`, `src/styles/tea/` | the tea room's one module (the rail's current chapter, a one-time fade under `.tea-js`, none under reduced motion) and its stylesheets (`tea.css` on `tokens.css`, never `site.css`: `cover.css`, `chapters.css`, `sections.css`; `stage.css` is the 3D hero's) |
| `src/scripts/tea/hero/`, `src/styles/tea/stage.css` | the 3D hero, its own chunks: `boot.js` (after first paint, no reduced motion, Save-Data or small device, WebGL: imports `stage.js`; else the poster stays, `data-3d-off` says why; a page left while the scene loads aborts its loads; a load WebKit cuts for a link that leaves no page, a mailto, is tried again: `manifest.js` `patient`), `stage.js` (`mount()`: the scene from the manifest, the frame loop, a lost context, reduced motion turned on, `window.__teaHero`, the tools' hook; `data-hero-settled` once the hero changes no layout by itself), `three.js` (the names the hero uses from three, re-exported so the bundler drops the rest: never `import('three')`), `pin.js` (`data-3d` only when pinning moves nothing on screen, the `dock` or `flow` layout, the lead, the place kept for a reload), `actors` (an actor may ride another: a pose-baked leap mesh in place of a rig), `tracks` (`visible` and `opacity` cut or dissolve one actor into another), `camera`, `backdrop`, `lights`, `crt`, `motes`, `deform`, `input`, `manifest`; `stage.css`, the stage (one screen on every path) and both pinned layouts, the box where the static layout has it, low on a portrait screen |

### `scripts/` (Node)

| Path | What |
|---|---|
| `scripts/check/` | the checker: `index.mjs` (CLI), `run.mjs` (levels), `repo.mjs`, `text.mjs`, one file per rule, `grandfathered.mjs` |
| `scripts/build/verify-dist.mjs` | at `astro:build:done`: `contracts.mjs` and `ask-dist.mjs` over `dist/`, then the budgets |
| `scripts/build/ask-dist.mjs` | RAG Goobie's files: listed docs only, sections that resolve, files that round-trip, the caps' sums; prints the mode, sizes, reservation and suggested cap, the pins and the re-gate line |
| `scripts/eval/` | RAG Goobie's eval (`docs/ASK.md`): `spend.mjs` (the ledger; its `chat()` and the lab's `llm.mjs` are the only DeepSeek clients, every call reserved and settled on it), `run.mjs` + `client.mjs` (`npm run ask:eval`), `judge.mjs` (full posts, `--passes`) + `judged.mjs` (its file, the passes merged), `report.mjs` (the gates; `--g2`, a round against the baseline on both dev sets) + `flags.mjs` (the hand reading's flags), `compare.mjs` (the hold-out's non-inferiority CI), `packs-compare.mjs`, `scale.mjs` (1,000 posts), `probe.mjs` (eviction, stall), `sections.mjs` |
| `scripts/eval/lab/` | the Goobie lab (never in production): `load.mjs` (the corpus, the in-context pack and the RAG chunks from `dist/`), `llm.mjs` (the live Ask's model and client through the eval's ledger, and the search index's embedding model, whose calls are not on the ledger), `words.mjs` (the one set of rules), `methods.mjs` (in-context, classic RAG, agentic search), `questions.json`, `run.mjs`, `judge.mjs`, `report.mjs`, `record.mjs` (the demo's `runs/*.json`, refusing a never-publish term in any string as it decodes, the live notebook's slug or id, or an IPv4 or IPv6 address) |
| `scripts/tools/ask-pin.mjs` | `npm run ask:pin`: the build's pack starts into `src/data/ask-packs.json` |
| `scripts/tools/tea-picks.mjs` | `npm run tea:picks -- <file>`: the picker's saved document into `src/data/tea-picks.json`, checked by `readPicks()`, the private fields left out, keys in a fixed order; prints what changed and the posts each auto shelf shows (the page's ledger order, which the picker's preview may not match) |
| `scripts/build/contracts.mjs` | pure checks of the frozen contracts over `dist/` |
| `scripts/build/stats-pages.mjs`, `dev-stats-fixture.mjs` | `/stats-pages.txt`; `/api/stats` for `astro dev` |
| `scripts/build/page-scripts.mjs` | `CHUNKS`: the small shared modules as two chunks, `page` (every panel page and the homepage) and `post` (the post view, players, viewer hook), given to the bundler in `astro.config.mjs`; and, at `astro:build:done`, each page's whole tree of scripts (static imports, its view's module, its components') as `modulepreload` links in its head, one round trip instead of one a level; a demo's code is `<ao-demo>`'s to ask for (`tests/unit/page-scripts.test.mjs`) |
| `scripts/build/tea-room.mjs` | at `astro:build:done`: esbuild bundles `public/tea-room/` and the scenes it loads into `dist/_astro/tea-room/` (a chunk a room, only the used parts of three, two sheets and one a room, hashed names) and points `dist/tea-room/index.html` at them; a page without the lines it swaps fails the build |
| `scripts/build/pictures.mjs` | at `astro:build:done`: finds the smaller copies every page of `dist/` names and writes them there, after giving a hand-built page's `<img data-copies="<sizes>">` its `srcset`; encodes ahead while Astro renders (`warm()`), and in `astro dev` answers a copy's address with the original |
| `scripts/build/pagefind.mjs` | at `astro:build:done`: Pagefind's index of `dist/ledger/**/*.html` into `dist/pagefind/`; a failure fails the build |
| `scripts/build/inline-css.mjs` | at `astro:build:done`: every page's `/_astro/` stylesheets written into its head as `<style data-href="the file">`, in place of their links, so first paint waits for no second trip: about a fifth to a quarter sooner on a first visit (Dec 2026, a phone at 150 ms and 1.6 Mbps, connection set-up and slow start counted: the ledger 1.20 s to 0.93, a post 1.15 to 0.92), about even on later ones, whose sheets were cached. The files stay in `/_astro/`, and the name is what the overlay goes by. The raw HTML of a page therefore holds every class and attribute name its CSS does: a test or tool that looks for one there leaves out `<style>` first |
| `scripts/build/markdown.mjs` + `rehype-{post-images,heading-ids,post-text}.mjs` | the Markdown plugins (step 3 of "A build"); `markdown.mjs` knows the post components by `src/elements/`'s folders and hashes the plugins' code into the config, so Astro's content cache re-renders when they change |
| `scripts/lore-thumbs.mjs` | the lore thumbnails. It stays at this path: the series repo's `lore.py publish` may run it by name, and W4 could not read that repo to rule it out |
| `scripts/media/` | `files.mjs` (what is media, `STAYS_IN_GIT`), `push.mjs`, `verify.mjs`, `integration.mjs` (the guard) |
| `scripts/tools/new-post.mjs` | `npm run new-post`: the next `AO-###`, the v2 frontmatter; `claim-id.mjs` claims the id on `main` first (`claimed-ids.txt`) |
| `scripts/tools/never-publish-hash.mjs` | `npm run never-publish:hash`: the private list → `never-publish.json` |
| `scripts/tools/budgets.mjs` | the page-weight budgets (section "Budgets") and the font check |
| `scripts/tools/fonts.mjs` | `node scripts/tools/fonts.mjs` after a build: fetches three files a face from Google, rewrites `public/fonts/`, `fonts.css`, `fonts.json`: `basic` (ASCII and the signs three pages or more show, all most pages load), `latin` (the rest of it) and `signs` (every other character the pages show or a post is likely to: accents, Greek, arrows); `misses(dist)` |
| `scripts/tools/searches.mjs` | `npm run searches [-- days]`: the top search and Ask queries, for Aaron only (D1 through the API) |
| `scripts/tools/tea/` | the rebuilt tea room's tools (`docs/TEA_ROOM.md`, "The tools"; each takes `--help`, exits 0 passed, 1 failed, 2 could not run, and serves the last build itself on its own port when no `TEA_BASE` is set): `lib.mjs` (flags, the server, opening a page and waiting for its frame, places by share or chapter, contact sheets), `frames.mjs` (stills and contact sheets; `--weigh` the bytes of a stretch beside the targets), `sweep.mjs` (the empty-frame sweep), `differ.mjs` (not the frame before), `reel.mjs` (a chapter's numbered strip for the reviewer), `fps.mjs` (the frame rate of a stretch and of look B through the meter's same code: a tripwire), `plates.mjs` (a plate in two widths, phone copies, tiles), `length.mjs` (the page's length and its play and watch buttons), with the floors measured on looks A and B; `stub-art.mjs` (the stub chapters' placeholder pictures) |
| `scripts/tools/tea-freeze.mjs` | `node scripts/tools/tea-freeze.mjs <page> <folder>`: a built page and every file it loads, copied into a folder of `public/` that later builds never change (recipe "A frozen copy of a page") |
| `scripts/tools/element-usage.mjs`, `dist-diff.mjs` | every `<ao-*>`, video and iframe per built page (`--diff` for rewrites); two builds compared |
| `scripts/tools/strange-signals-paint.mjs` | writes what the Barbapapa guide's `app.js` draws (`public/labs/strange-signals/`: its home page and 109 film pages) into their HTML, so a reader sees the page before the scripts; run it after a change to that folder's `app.js` or `data.js` (`tests/unit/strange-signals.test.mjs` says when) |
| `scripts/tools/crane/` | `node scripts/tools/crane/bake.mjs`: solves the crane's fold from its crease pattern (`pattern.mjs`, `solve.mjs`) and writes `src/scripts/crane/fold-data.js` |
| `scripts/lib/{secrets,cfapi}.mjs`, `scripts/tools/put-secret.mjs` | `secret(NAME)` from the environment or Infisical; the Cloudflare API client that finds or makes the Worker's resources; `put-secret` sets one Worker secret, never printing it |
| `scripts/tools/preview-media.mjs` | every resize-to-a-cap job: a post's card still and loop (`PREVIEWS.md`), and with `--out --size --cap` one still (post icons, project pictures; `docs/MEDIA.md`) |
| `scripts/tools/tea-hero/` | the tea room hero's tools (`docs/TEA_HERO.md`): `shots.mjs` (contact sheets of the scroll), `poster.mjs` (the posters), `silhouettes.mjs` (the actors' overlap and their share behind the title box, per size and scroll), `edges.mjs` (the picture's layers cover every frame; `npm test` runs it on the shipped manifest), `verify.mjs` (behaviour checks) |

### `worker/` and `tests/`

| Path | What |
|---|---|
| `worker/index.js` | `ROUTES` and `CRONS`: the routes and jobs above |
| `worker/lib/` | `http.js` (json, status, sameOrigin, readBytes, readJson), `sql.js` (ensure; `read`, a first query without it), `flags.js` + `flags.sql` (switches, daily caps), `memo.js` (a read shared for 30 s), `session.js` (Ask tokens), `text.js` (normalize, scrub, sha256), `build-files.js` |
| `worker/media/` | `serve.js` (video, audio, HLS and `/read/*`: the edge's copy, R2, then the asset, with byte ranges; how long a browser keeps each), `edge.js` (the location's own copy, keyed on the version the manifest or `/media-sizes.json` gives and on a schema number; `If-Match` goes past it), `not-found.js` (the 404 page for every miss), `shown.js` (folders shown in part) |
| `worker/reads/` | `serve.js` + `reads.sql`: the reader counter |
| `worker/cranes/` | `serve.js` + `cranes.sql`: the string of folded posts at `/cranes/` (number, post, UTC day and nothing else) |
| `worker/stats/` | `index.js` (serve and `runStep`), `shape.js` (pure), `stats.sql`: the traffic snapshot |
| `worker/session/serve.js` | `GET`, `POST /api/session` |
| `worker/search/` | `serve.js` (`GET /api/search`), `retrieve.js` (embed and query; `nearest()`, ids only, for Ask), `sync.js` (the index cron), `counts.js` (anonymous counts), `search.sql` |
| `worker/ask/` | RAG Goobie (`docs/WORKER.md` has each file): `serve.js` (the guards, cache, caps, stream), `run.js` (one question's steps and settle), `plan.js`, `rank.js`, `context.js`, `body.js`, `prompt.js`, `deepseek.js`, `cite.js`, `corpus.js`, `events.js`, `cache.js`, `ask.sql`; `hear.js` (`POST /api/ask/hear`, Ask by voice) |
| `worker/cleanup.js` | the daily sweep of old counts, answers and totals |
| `worker/lantern.js` | `GET /api/lantern`: the lantern door's redirect to `LANTERN_URL` |
| `worker/read/` | `step.js` (`read.step`: one post's missing sections a run, then its post file; capped by credit), `voice.js` (the ElevenLabs calls), `read.sql` |
| `tests/unit/` | `live.test.mjs` (AO-073 through every rule), `live-checker.test.mjs`, `duplicate-ids.test.mjs` (one id on two posts), `strange-signals.test.mjs` (the guide's painted pages match its data), `tea-room-bundle.test.mjs` (the public Tea Room's bundle), `never-publish.test.mjs`, `session.test.mjs` (Ask tokens), `media.test.mjs` (byte ranges without a sizes list), `media-edge.test.mjs` (the edge's copy: ranges, versions, 304s, and the 404 page), `headers.test.mjs` (`public/_headers` as Cloudflare applies it: sorted by path, each header once a file), `text.test.mjs` (the extraction on five archived posts), `chunks.test.mjs` (search chunks), `sync.test.mjs` (the index sync), `citations.test.mjs` (RAG Goobie's marks to cites, streamed too), `ask-serve.test.mjs` (`/api/ask` end to end: guards, stream, cache, caps, settle), `ask-hear.test.mjs` (`/api/ask/hear`: guards, switch, cap, Whisper's call and errors), `ask-build.test.mjs`, `ask-context.test.mjs`, `ask-eval.test.mjs` (the eval's flags, passes, judge message, bootstrap), `ask-price.test.mjs`, `ask-stream.test.mjs`, `ask-scale.test.mjs` (1,000 posts), `ask-fixture.mjs` (a small built blog), `schema.test.mjs` (the posts schema's `voice`; every post through the schema and the strict rules; `STRICT`'s rollout), `search-merge.test.mjs` (the words half first), `budgets.test.mjs`, `fonts.test.mjs` (`fonts.mjs`'s `misses()`, then the last build), `tokens.test.mjs` (the inks' contrast on each ground, day and night), `contracts.test.mjs` (over the last build), `agents-files.test.mjs` (`/llms.txt`, `/llms-full.txt` and the `.md` twins over made-up collections: no draft or unlisted post, the live notebook by its summary; the courses, Now, About and projects sections and the size hints), `jsonld.test.mjs` (the structured data of a post, a notes page, `/about/` and the homepage, and its escaping), `read.test.mjs` (the spoken copy and its map, alignment, section hashes, the read-aloud cron), `season.test.mjs` (the Christmas look's pre-paint script run as a page runs it over its whole table, when a build ships it, `addColours` and the winter module's contract), `tea.test.mjs` (the tea room's shaping and its SEO switch), `tea-picks.test.mjs` (the tea room's picks: the shipped file on the real site, every refusal, `npm run tea:picks` and the check rule on a seeded repo), `tea-engine.test.mjs` (the rebuilt tea room's pure engine on fixture scenes: one frame a function of its inputs), `tea-scenes.test.mjs` (every scene rule, every mark on the built page), `tea-scenes-picks.test.mjs` (the picks in any order, on the stub fixtures and the real chapters' scenes), `tea-embeds.test.mjs` (every playable thing the picks name in `embeds.js`), `tea-sweep.test.mjs` (the sweep's floors on look B's frames), `tea-tools.test.mjs` (the tea tools' pure parts), `tea-calibration.test.mjs` (the sweep's and differ's floors on the frames of looks A and B they were measured on), `tea-<id>.test.mjs` (each chapter's set piece; the hero's is `tea-room-hero.test.mjs`), `tea-today.test.mjs` (every file of today's `/tea/` held to its bytes until the swap), `tea-hero.test.mjs` (the tea hero's manifest and track maths, one actor in place of another and every shipped stand-in following someone, Jefrie's opening stance, the shipped picture covering every frame), `ai-landscape.test.mjs`, `ai-landscape-compare.test.mjs` (the AI landscape's data, registry and built pages); `worker-env.mjs` loads a Worker module with its `.sql` and gives an in-memory D1; `content-schema.mjs` loads the collections' schemas in plain Node (`live.test.mjs`, `schema.test.mjs`); `astro-content.mjs` stands in for `astro:content`, JSON imports and Vite's eager JSON `import.meta.glob` |
| `tests/e2e/` | the behaviour suite: `INVENTORY.md`, `targets.json` (from `element-usage`), specs, fixtures; the wall-clock checks (`@timing`) run in the `*-timing` projects, after the parallel ones |
| `tests/baseline/urls.txt` | every page and contract file a build must still produce |
| `tests/ask/` | RAG Goobie's eval set (`eval.json`, 50 questions with gold posts, sections and must-haves) and the example candidates (`examples.json`); the blind hold-out is private |
| `src/scripts/stats/core/{agg,fmt}.test.mjs` | the two kept `/stats` tests |

## Checks

Two levels, so the deploy build guards only the live site. `npm run check` runs every rule at its full level in
about a second; run it before every landing, and with paths to see one post (`npm run check -- <file>`).

| Rule | Checks | Fails |
|---|---|---|
| `frontmatter.mjs` | YAML parses; no two posts (drafts included) share an `id`; a notes file's `post` is its own name and a built post; `START_HERE` empty or 5 unique listed slugs | deploy |
| `frontmatter.mjs`, strict part | on every post, `src/schemas/strict.js`'s v2 rules and no leftover `series`, `status` or `tags` (a live notebook keeps those; a `HELD` post only warns) | check while `STRICT` is false, then deploy |
| `frontmatter.mjs`, credits | `src/schemas/credits.js`: a post dated `CREDITS_FROM` or later names its `owner` and `worker`; every credit is a short name (no link, email or session id) and `cost` a number of dollars (a live notebook is skipped; a `HELD` post only warns). The schema only reads the block, so nothing in it can fail a deploy | check |
| `prose.mjs` | on what a reader reads: no em dash, no spaced en dash, no `;`, no banned phrase, takeaway at most 2 sentences, every `<video>` `playsinline` (live notebooks skipped). Targets, nested parentheses and `style=` only warn (the caps are `strict.js`'s) | check (a `HELD` post: warning) |
| `never-publish.mjs` | whole words (case-sensitive), runs of 2 or 3, hosts and URL prefixes, hashed and compared, in posts, notes, Now snapshots, research, projects, About, the Now components, `src/data/*.js`, `src/data/tea-picks.json`, the demos' recorded `.json` and the AI landscape's data, page, component and script folders (each string decoded, and the raw text); reports the words with `file:line` | deploy |
| `links.mjs` | `/ledger/<slug>/` (and the old `/posts/<slug>/`, which redirects there) goes to a listed post, `/notes/` to its notes; nothing under `public/ledger/`; no banned link; a demo's recorded `.json` names no draft or unlisted post | deploy |
| `elements.mjs` | each `src/elements/ao-*/` has its section in `docs/COMPONENTS.md` | check |
| `assets.mjs` | preview stills and loops exist and are under their caps, icon and project picture caps, every named video or audio is in R2 or in a `STAYS_IN_GIT` folder | deploy |
| `tea-picks.mjs` | `src/data/tea-picks.json` is what `readPicks()` takes: version 1, known chapters and shelves, a shelf of `auto`, `count` (1 to 12) and `picks` only, listed posts, projects of the shelf's section, no private field at any depth. More picks than a shelf's `max` warns. A shelf showing the live notebook, the live notebook picked while it is unreadable, a draft or unlisted (left out), or a machine gone from the lab only warns, even under `--strict` (the `live` level in `run.mjs`). No file, nothing to check | deploy |
| `tea-art.mjs` | every item the picks put in a chapter has an entry in that chapter's `src/data/tea/<id>/art.js`, else it is shown in the chapter's plain form and named here; it also prints how many screens long the rebuilt tea room is on a desktop and on a phone. Warnings only | warn |
| `code.mjs` | 400 lines, no CSS imported by browser JS, no `style=` in components, layouts or pages, `astro:content` only in `lib/content.js`, `content.config.ts` and the schemas, no IP under `worker/` | check |

Anything in a live notebook's paths is at most a warning, at either level. `npm run check -- --strict` fails on
warnings too, except those a live notebook or a `HELD` post may keep.

**The rollout switch.** `STRICT` in `src/schemas/strict.js` is the one line that moves the v2 content rules from
"fail `npm run check` and `npm test`, printed by the deploy build" (false) to "fail the deploy build too" (true):
the schema and the strict part of `frontmatter.mjs` both read it, and `tests/unit/schema.test.mjs` runs every post
through the rules whatever it says. The never-publish terms themselves live in
the private agent kit (`skills/blog-post/never-publish.txt`); the repo holds only their hashes. Hashing hides the
names from a reader of the repo, not from someone set on guessing them.

**Budgets** (`scripts/tools/budgets.mjs`, gzipped, without fonts and media; a stylesheet inlined in a page weighs as CSS, not HTML): a post page minus its prose ≤ 20 KB
(chrome HTML 5, with its scripts' `modulepreload` links; CSS 15; JS up front 8: the page's scripts, their static imports and its view's module), each element's own chunks and inlined CSS ≤ 6 KB (`ao-series`, `ao-game`
10; one row names the element nearest its budget), the JS Listen loads ≤ 8 KB, the ledger's chrome ≤ 6 KB and ≤ 360 B a row (each row carries its card), the homepage before the
scene chunk ≤ 30 KB (HTML 12, entry JS 12), the AI landscape's first paint ≤ 95 KB (HTML 72, CSS 26, entry JS 15;
its document is the whole text version on purpose, and its rows fail as soon as they are over), and, while a build ships the Christmas look, what a page in season loads on top of its own ≤ 3 KB (`styles/season.css`, named only by its pre-paint script, so weighed apart: a decoration for a few weeks, which no page loads out of season) and the homepage's winter chunk ≤ 16 KB. Printed by every build, never failing it. The post row is the one every
site-wide change lands on, and every post page carries the same stylesheet and scripts (the heaviest differs from the
median by its contents list and summary, about 0.3 KB). So a post page carries `site.css` alone: the ledger's, search's,
projects', about's and research's rules are `views.css`, which only their pages and the homepage carry (11 Dec 2026:
23.0 KB before, 19.8 after, CSS 10.9 to 7.7). A rule only some views need goes in `views.css` or loads on demand, not
in `site.css`. A display code point the
self-hosted fonts miss is a warning in the build and a failure of `node scripts/tools/budgets.mjs` and of
`tests/unit/fonts.test.mjs`; `node scripts/tools/fonts.mjs` fixes it.
`tests/unit/budgets.test.mjs` (in `npm test`) checks the measuring on a made-up `dist/`, then fails on any budget
of the last build's `dist/` more than 20% over, as `node scripts/tools/budgets.mjs` does. The deploy build only
prints them.

## Contracts (frozen)

Other code, other repos and the live Worker key on these. Behind them, files move freely.

| Contract | Checked by |
|---|---|
| `/ledger/<slug>/` for every post, `public/_redirects`, RSS guid = `https://aaronorelup.com/ledger/<slug>/` | `verify-dist` against `tests/baseline/urls.txt` |
| the `<ao-*>` tag names and attributes (72 posts use them) | the e2e suite; an unknown tag fails the build (`rehype-post-text`) |
| every listed post's page has one `<link rel="canonical">` and one `og:url`, both `https://aaronorelup.com/ledger/<slug>/` (`chrome/Head.astro`) | `verify-dist` |
| every listed post's page, every listed notes page and `/about/` has one `<script type="application/ld+json">` that parses into an `@graph`: its BlogPosting, Article or ProfilePage has that page's address as `url`, beside the owner's Person (`/about/#person`, with `sameAs`); a post or notes page is published by that Person and has it as `author`, but no author at all on a post with a `voice` (Claude's or Astra's); every `@id` it refers to is in the graph, but for the homepage's WebSite and a notes page's post (`src/lib/jsonld.js`) | `verify-dist` |
| a page of `/sitemap.xml` that has an `og:image` has it once, with one `twitter:card` (`summary_large_image`), and the picture is a file of the build: under `/og/` a JPEG of exactly 1200×630, anywhere else a JPEG or PNG between 300×157 and 4096×4096. A page with no `og:image` passes | `verify-dist` |
| `/ledger/previews.json` = `{ posts: { slug: card } }`, keys = listed slugs | `verify-dist` |
| `/llms.txt` and `/llms-full.txt` name no unlisted or draft post, every link of `/llms.txt` is built, no unlisted post or live notebook has a `.md` twin, and the note for agents on every sitemap page (and `/`, `/ledger/`, `/stats/`) names only built paths (`/api/` aside) | `verify-dist` (`agentFilesProblems`, `agentNoteProblems`) |
| `/stats-pages.txt`: no unlisted slug, nothing deeper than `/ledger/<slug>/` except `/ledger/<listed>/notes/` | `verify-dist`, `agg.test.mjs` |
| `/version.json` and the main-only guard in `astro.config.mjs` | unchanged |
| every page's `<meta name="ao-build" content="<commit>">` (the overlay compares it before mounting a fetched page) | `chrome/Head.astro` |
| what the course publishers write: `public/courses/**`, `src/data/courses/*.json`, `src/data/lore/*.json` | never moved |
| the overlay: `data-panel-view`, `data-panel-host`, `data-post-article`, `data-ledger-entry`, `data-close-reader`, `data-panel-home`, `data-no-fly`, the `ao-stop` event | `tests/e2e/` |
| AO-073's paths (`LIVE_NOTEBOOKS`) are never edited, and nothing about them fails a build | `exempt.js` read by every rule, `tests/unit/live*.test.mjs` |

## Data flows

- **A post.** `src/content/posts/<slug>.md` → schema → Markdown and its plugins → `components/post/PostView.astro`
  inside `PanelPage` at `/ledger/<slug>/`, its share card at `/og/<slug>.jpg`. The article carries the CSS of the
  `<ao-*>` it uses (`ElementStyles`); `PanelPage` runs `views/post.js`, which calls `enhance()`
  (`src/elements/enhance.js`, importing each of those tags' `src/elements/<tag>/element.js`), then the contents list,
  the details and where the link lands. The homepage overlay fetches that page and mounts a fresh copy of its
  `[data-panel-view]` article with the same module, the page's URL as `fallbackUrl` (a lost chunk opens the real
  page). A notes page is the same view given its note (`data-panel-view="notes"`).
- **The hover card.** `previews.json` is built from listed posts' `preview:` (or their opening lines). On a device
  that can hover, `scripts/cards/` fetches it once when idle and opens a card on any `/ledger/<slug>/` link. On a
  phone a ledger row's stamp opens the same short version in place, from the page's own HTML.
- **The ledger.** `LedgerView` renders every listed post under its month, the chips with counts made at build, and
  `START_HERE`. Its search box asks Pagefind in the browser (loaded on first focus) and `/api/search` (no token) and
  merges the two by reciprocal rank, the words half's pages first, drawing as they come: a row on screen never moves
  or changes, so a later draw for the same query only adds rows at the end; a result links `/ledger/<slug>/?hl=<words>&hs=<passage>#<heading>`, which
  `post/highlight.js` marks. Ask RAG Goobie loads `search/ask.js` only when opened: `GET /api/session` first, and only
  when that says `ask: true`, Turnstile and a 30-minute token (with `voice: true` and a browser that can record, a
  microphone beside the box loads `search/hear.js` on its first press and asks what Whisper heard); the answer streams in after its steps, as text, `[n]` linked to their passages
  (a cite's `kind` puts a notes passage on `/ledger/<slug>/notes/`, through the same `pagePath` as search results).
  The page numbers the cites by post (1, 2, 3 in order of first mention, a run showing each post once) and each
  link's hover card is its post's, with a line naming the passage (`PREVIEWS.md`); the Worker's cites are numbered
  by section in order of first use.
- **Search and Ask.** The build writes each listed post and notes page as chunks (`/search/docs/`) and a manifest
  of their hashes. Every minute `search.sync` embeds the changed docs with `@cf/baai/bge-m3` into the Vectorize
  index `blog-search` (ids `AO-045:3`, `AO-045n:3` for notes). `/api/search` embeds the query and returns the best
  chunks of the best posts, each citable alone (`id` the AO id from the vector id, `title`, `url` the page and its
  `#anchor`; the cache key carries the answer's shape, `s=2`). RAG Goobie (`docs/ASK.md`) reads every listed post in full: the build writes them, each
  section marked `[n.s]`, as one cached pack (`/ask/`), the catalog of all posts and the manifest; `/api/ask` has a
  planner call read the catalog and write queries and picks, searches the question and the queries, fuses them, and
  streams one DeepSeek answer from the rules, the pack, the live notebook and an overview, with the 6 most related
  named last; a worst-case reservation against `ask_daily_usd` comes first, settled to the reported usage. Switches
  and caps are D1 `flags` rows (`docs/WORKER.md`); the only thing stored about a query is its day, mode, normalised
  text and a count.
- **Read-aloud.** The build cuts each recorded post's read blocks (listed posts, never a live notebook) into sections
  (title, summary and opening, then one per h2) named by hashes, and writes `/read/<slug>.json` and
  `/read/index.json`. Every ten minutes `read.step` records the first post by rank whose sections aren't all in R2,
  with the Worker's own ElevenLabs key, and writes `read/<slug>/<post hash>.json` when the last one is in. On the page,
  Listen (`ReadAloud.astro`, bound by `views/post.js`) loads `src/scripts/read-aloud/`: it plays that recording when it
  exists, else the browser's own voice (the only voice of a post never recorded), marks each word on screen from the
  shared read rules, and starts wherever the reader clicks. Writers do nothing.
- **Media.** Video and audio are uploaded by `npm run media:push` and listed in `media-manifest.json`; the Worker
  serves them from R2 at their normal URLs. Pictures and captions stay in `public/` (`docs/MEDIA.md`).
- **Icons and project pictures.** `public/media/icons/<AO-###>.webp` (256 px) and `-96.webp`, keyed by post id, and
  `public/media/projects/<name>.webp` (640×360), all made by `scripts/tools/preview-media.mjs --out --size --cap`
  and capped by `assets.mjs`. Pages ask `src/lib/icons.js iconFor(post)`; null (a live notebook, a new post) means
  draw the topic glyph. New icons come from the agent kit's icon recipe (`docs/MEDIA.md`).
- **The Now page.** `src/content/now/<date>.md` → `nowSnapshots()` → `components/now/NowView.astro`: the newest at
  `/now` (NAV `now`, so the homepage overlay opens it too) and every one at `/now/<date>/`, each page ending with
  History, every snapshot by date. Not a post: in no list, feed, search or Ask, only the sitemap and `/stats`.
- **The AI landscape.** `src/data/ai-landscape/<date>.json` → `components/ai-landscape/<date>/data/view.js` →
  `Page.astro`: every section is HTML at build time, and the browser gets one small JSON of structure
  (`#ail-data`) that the scene draws from. The newest at `/ai-landscape/`, each at `/ai-landscape/<date>/` with its
  sources page; `SNAPSHOTS` feeds the edition list and the sitemap, its project card `src/content/projects/`, both
  only once `LISTED` is on. Not a post: in no list, feed, search or Ask.
- **Visual essays.** `src/data/visual-essays.js` → `components/essays/EssaysView.astro` at `/visual-essays/` (NAV
  `essays`, and a button on the homepage's Projects card). It lists pages that already have an address of their own.
- **The projects page.** `src/content/projects/*.yaml` → `src/lib/projects.js` → `components/projects/` at
  `/projects`, and in the homepage overlay, fetched from `/projects/`. Post links open in the overlay like every
  `/ledger/` link; a card's links to the site's own pages carry `data-no-fly`.
- **`/stats`.** The cron gathers Cloudflare analytics into D1 one step a minute (token: the `CF_ANALYTICS_TOKEN`
  secret); `/api/stats` serves the stored snapshot, naming only pages in `/stats-pages.txt`. Nothing is keyed on a
  visitor's IP address.
- **The tea room's picks.** The owner chooses what leads each chapter of the rebuilt `/tea/` in a private picker
  page, which saves one document: `{ v, order, hidden, notes, general, shelves: { "<chapter>/<shelf>": { auto,
  count, picks } }, savedAt }`. A pick is `p-<post slug>`, `j-<project file>` or `m-<teardown lab folder>`.
  `npm run tea:picks` checks it and writes `src/data/tea-picks.json` without `notes`, `general` and `savedAt` (the
  owner's private notes to the builder). `teaChapters()` reads that file over the real site and hands the page the
  visible chapters in order, each shelf's rows ready to draw: a picked shelf shows its picks cut to `max` (with a
  warning, since the picker only suggests the limit), an auto shelf the newest `count` listed posts of its topic (or
  of the series, or of all) in ledger order. A pick the page can't show stops `npm run check` and the build; a
  machine gone from the lab, or the live notebook while it can't be shown, is left out with a warning.
- **The lore course.** Every page under `/courses/i-love-my-evening-television/` is drawn from
  `src/data/lore/lore.json` and its pictures in `public/courses/i-love-my-evening-television/media/`, which the
  series repo `aaronorelup/i-love-my-evening-television` writes (`python3 Series/lore/tools/lore.py publish --blog
  <this repo>`). Its lessons (`public/courses/i-love-my-evening-television/lessons/`) and their data
  (`src/data/courses/i-love-my-evening-television.json`) come from that repo's `lessons.py`. Change the line in its
  `Series/lore/` and publish again, never the files here.

## Recipes

- **A post component.** A folder `src/elements/ao-<name>/` with `element.js` and `style.css`: the folder is the tag
  (`scripts/build/markdown.mjs` reads the folder list; a post using a tag with no folder fails the build). Add a
  `## <ao-<name>>` section in `docs/COMPONENTS.md` (`npm run check` asks for it). Its CSS is inlined in the article, after the page's
  stylesheets, so a rule as specific as one in `prose.css` (`.pc-prose p`, `li`, `img`: one class, one tag) wins
  over it. Add its behaviours to `tests/e2e/INVENTORY.md` with a spec.
- **A page type.** A file in `src/pages/` inside `PanelPage`, its view in `src/components/`, classes only (no
  `style=`), colours and type from `tokens.css`. If the homepage overlay should open it, pass `view="<name>"` to
  `PanelPage` (its wrapper gets `data-panel-view`) and add it to `NAV` in `src/data/site.js`. It goes into
  `stats-pages.txt` automatically if it is a public page.
- **A frozen copy of a page** (the tea room's versions: `/labs/tea-room/v1/` is `/tea/` on 2026-11-12). Before a commit
  replaces a live page, on a checkout of the commit that is live (`curl -s https://aaronorelup.com/version.json`):
  `npm run build`, then `node scripts/tools/tea-freeze.mjs /tea/ public/labs/tea-room/v2` (the next free `vN`;
  `--assets <folder>` shares an existing copy's files, `--dist` reads another build). It writes `<folder>/index.html`
  and copies every file the page loads, its scripts' later fetches included (the 3D runtime, the models, the manifest,
  the posters), its stylesheets, fonts and pictures, under `<folder>/assets/` at their old paths, and points every
  reference there; links to other pages stay live and video stays at `/media/`. A script's folder string
  (`'/tea/hero/' + m`) is pointed at the copy only when the copy holds every file of that folder, and never under
  `/media/` or `/read/` (their video and audio are in R2, not in `dist/`); the tool prints the folders it left live.
  It refuses a folder that already has a page and never writes over a file with other bytes. The copy says robots
  noindex and carries `ao-frozen` for `ao-build`, so `stats-pages.txt` leaves it out (it never shows in `/stats`) and
  the font check skips it. It exits 1 if the copy still names a file under `/_astro/`, `/fonts/` or `/tea/hero/`
  outside itself. Then build and land it before the replacing commit. Commit the copy as it came out: a frozen file
  is never edited.
- **A content kind.** A collection in `src/content.config.ts` with a schema in `src/schemas/`, read only through
  `src/lib/content.js`, and its files added to the checker's scopes (`never-publish.mjs`, `links.mjs`).
- **A Worker route.** A line in `ROUTES` (`worker/index.js`), its handler in its feature folder, the path in
  `run_worker_first` if it isn't under `/api/` (`worker/CLAUDE.md`). Errors are status codes; nothing reads a visitor's IP; every paid call has a cap, a timeout,
  no retry and a switch.
- **The owner saved new picks.** Put the picker's saved document (the `tea/picks` doc of its database) in a JSON file
  outside the repo (the picker's "Copy my choices as text" box is a summary, not that JSON), run
  `npm run tea:picks -- <file>`, read what it says changed, then `npm run check` and the usual
  landing. A refusal names the key and the shelf: a post since made a draft or unlisted, a project renamed or moved to another section. The
  owner fixes it in the picker and saves again; never edit `src/data/tea-picks.json` by hand.
- **A cron job.** A named entry in `CRONS` (`worker/index.js`): one bounded step a run, returning a word to log.
