# The public Tea Room

The tour lives at [aaronorelup.com/tea-room/](https://aaronorelup.com/tea-room/). Both
`/tea/` and `/labs/tea-room/working/` redirect there. The redirects are exact so that
the production tour can still load the original art, models, fonts and scene modules
from `public/labs/tea-room/working/assets/`. Keep those assets and the garden gallery pictures.

In `public/tea-room/`, edit room text and the dated Now entry in `index.html`.
`tv.js` projects one TV from the doorway into the viewing position. The live controls
and episode previews belong to `collections.js`, along with songs (`#music-2`), DJ sets
(`#music-3`) and the gallery. Keep both record lists in sync with `src/data/music.json`.
The projector playlist and its controls live in `film-selection.js` beside the film scene.

The forest starts at `#art`. Three character lanterns lead to `#sky`. Keep full size
art and small `-sm.webp` thumbnails separate. `art/selection.js` defines the sky groups
and `art/candy.js` describes individual experiments. The 64 pictures are shuffled
once per visit, then split across three skies without repeats. The two Candy skies
hold 39 experiments. Shuffle changes only the selected group. The two wallpaper rigs use the
original Quiet Rain v017 and Fence Vault v025 layers. Panoramas, the light study and
video clips mount only while their respective viewers are open. `gallery.js` begins
the walk to the tea house during the tilt down, handing the same view to the toy room.

`tour.js` handles navigation and preloading (see "Weight"). A wheel gesture or swipe starts
one timed camera move in `journey.js`. The native scrollbar follows at the end. Reduced motion
and direct entry links such as `#music`, `#sky` and `#learning-2` settle directly on a pose.
The 13 rooms share a route with an interactive lunar interlude (`moon.js`) between
the toy box and agents. It runs one of six original simulators at a time.
`workshop.js` builds the basement and `homeward.js` uses the book's
house for Now and the return to the garden. The old courses link opens the last
spread of the book. The book itself presents the journal entries and links.

A hidden room starts in the listening room. The cup on the floor (`cuppa.js`, `cuppa.css`) opens `/tea-room/cup/`,
which no menu, sitemap or list mentions. In `cup/`, `words.js` holds everything anybody says, `band.js` plays the
waltz live with no recordings, `tea.js` is the milk and the water, and `cup.js` tells the story. The players are
4 by 4 sprite sheets (`art/<name>.webp`) that keep time with the bar, each with an `-asleep` picture. `?hold` stops the
clock and exposes `window.CUP` so that a test can step through it. After a visit, `tea-cup` in local storage puts
Digby on the saucer.

`evening.jpg` is the sharing image. Check the built page with
`npm run e2e -- --project=desktop room-tour.spec.mjs`. Use the deployed site to check streaming
media and the two aliases. The local static preview has no Worker redirects.

### Weight

- **The build bundles it.** `astro dev` serves `public/tea-room/` as plain modules through the page's import map. A
  build runs `scripts/build/tea-room.mjs`: one chunk a room, only the parts of three the rooms use, minified and
  hashed under `/_astro/tea-room/`. So a room's file is reached through the map of `import()`s in `tour.js` and its
  sheet through `sheets.js`; `THREE` is imported by each file that uses it and never passed as a value (that keeps
  the whole library); and `import.meta.url` still means the source file's own address.
- **The words are painted first.** `tour.js` waits for the page's first frame before it sets the rooms up, and the
  garden's three nearest pictures are preloaded so they are there when it does.
- **Only the next room is fetched.** `preload()` in `tour.js` wakes and mounts the next room once the visitor stands
  still, and fetches the code of the one after. A link in the directory fetches its room when it is pointed at.
- **Pictures wait too.** All rooms are stacked on one another, so `loading="lazy"` never waits. A picture outside the
  garden takes `data-src` in `index.html`, or `picture()` in `collections.js`; `wake()` turns it into `src`. The TV
  preview streams only when the visitor walks in.
- **Lost code comes back.** Hashed files go with the next deploy, and a tab may still be open. `startAgain()`, inline in
  `index.html` because the tour itself can be what is missing, asks the server for each lost file past the browser's
  own copy and reloads the page, once for each build. A room ahead of the visitor waits until they come to it. So no
  `import()` stands bare: a room's goes in `tour.js`'s map, what a scene fetches for itself through `options.load`,
  and what a click opens through `late()` (`late.js`), which has the same thing open after the reload. Each keeps an
  answer for when that did not help: a still picture, or a line of text.
- **Models are light copies.** Everything in `assets/models/toys/` and the two fighters in `assets/models/games/` are
  meshopt compressed (`EXT_meshopt_compression`, `KHR_mesh_quantization`) with WebP textures: 1024 px for a big
  character's base colour, 512 for its other maps and for props. A loader for them needs `setMeshoptDecoder`.
  `games/props.glb` stays uncompressed: the arena reads its raw positions. The posts keep their own full files.

## Earlier prototypes and engine notes

The rebuilt tea room is built at `/labs/tea-room/engine/` beside today's `/tea/` (untouched until the swap, which
moves it to `/tea/` in one revertable commit; `docs/TEA_HERO.md` describes today's hero). The frozen prototypes are
`/labs/tea-room/a/` and `/b/`; the working copy is `/labs/tea-room/working/`.

## 1. The look

One evening at a painted tea house shown as a paper theatre whose camera is the scroll; each chapter opens on a giant
word and one statement, with pale paper for reading, changed for the next by two sliding shoji screens.

- Type: Zen Maru Gothic 700 (giant words, titles), Georgia (statements, reading), Karla 600 (labels), JetBrains Mono
  500 (clock, ids). A glyph the live site does not already use fails the font check: draw marks as pictures.
- Colour: night ground `rgb(16, 18, 32)`, lamp-cream `#F6E7C8`, paper `#F1E6D0`, ink `#231F2B`, lantern amber
  `#FFD892` (light only). The one accent, vermilion `#B5482E`, in four places only: an item's one link and button,
  the index's current mark, the clock at 20:00, the focus ring on paper.
- Scroll is native: no smooth-scroll library, wheel capture or snapping. Only `transform` and `opacity` change on
  the stage.

**The bar.** Frozen at any scroll position, desktop and phone, a frame is a picture (one lit subject, three flats of
depth, no dark flat area over a quarter of the frame, nothing empty in a phone's lower 40%), sharp, readable at a
glance, not the frame before, and you would keep scrolling with the text hidden.

**Avoid:** a blog list in costume, rounded cards, glass, blur, gradients, dashboards; empty dark frames; photographic
3D renders as scenery; neon, glow, bloom, glitch; things that bounce or fade in one after another; carousels; the
same layout twice running; generated people, animals or lettering; decorative kanji; emoji, exclamation marks.

## 2. The code

Everything new has `room` in its path: `src/pages/labs/tea-room/engine/`, `src/components/tea/room/`,
`src/styles/tea/room/`, `src/scripts/tea/room/` (the engine: `frame(y, t, ptr, L)` is pure), and per chapter
`src/data/tea/<id>/copy.js`, `scene.js`, `art.js`. A chapter builder writes only in that chapter's own paths.

Rules (checked): no `style=` in `.astro`, all copy under `src/data/` and obeying the copy rules, never import `three`
statically or fetch it or a `.glb` at load, never set `overflow` on `html`, `body`, `.tea-frame` or `.tea-main`,
`TEA_SEO` stays `'pending'` until Aaron decides, the engine page is `noindex` and in no sitemap, the frozen copies
(`public/labs/tea-room/a/`, `b/`, `c/`, `v1/`) are never edited. `src/data/tea-picks.json` is written only by
`npm run tea:picks`; the hero is always first.

## 3. The tools

`scripts/tools/tea/`, each with `--help`; exit 0 pass, 1 fail, 2 could not run. Addresses default to
`/labs/tea-room/engine/` (`TEA_BASE` overrides). Each opens Chromium: run one at a time. Pictures go to
`captures/tea/<tool>/`.

| Tool | Does |
|---|---|
| `frames.mjs` | stills at places and sizes, contact sheets; `--weigh` the bytes fetched |
| `sweep.mjs` | the empty-frame sweep; exit 1 on a dead frame |
| `differ.mjs` | "not the frame before"; exit 1 on a pair too alike |
| `reel.mjs --chapter <id>` | a numbered strip of frames for the reviewer |
| `fps.mjs` | three runs against look B's; agent machines draw in software, so it is a tripwire (under 0.8 of B) |
| `plates.mjs`, `length.mjs` | plates in two widths and a phone copy; each chapter's length in screens |

### Calibration

The sweep's and `differ.mjs`'s floors were measured on looks A and B (2026-11-13) and are held by
`tests/unit/tea-sweep.test.mjs` and `tea-calibration.test.mjs` to the frames in `tests/unit/fixtures/tea/`. Sweep:
at least 0.30 of the frame brighter than 40, no dark flat region over 0.49, on a phone at most 0.20 of the lower 40%
dark and flat. Differ: a cell changed past 24, at least 0.30 of cells changed between steps, mean colour distance 7
between chapters.

## 4. Tests

Until the swap, today's `tea.spec.mjs`, `tea-hero.spec.mjs`, `tea.test.mjs` and `tea-hero.test.mjs` run against `/tea/`
and `tea-today.test.mjs` holds today's files to their bytes. The new page's specs read one address from
`tests/e2e/tea/base.mjs`, which the swap changes. The live notebook never fails a tea test; a picture is checked
only if rendered; loops must be in R2 before their test can pass.

The swap waits for Aaron's yes on every chapter's copy (`approved: true` in each `src/data/tea/<id>/copy.js`, all
`false` today) and on every kept picture. No agent sets `approved`.
