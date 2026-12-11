# The hover card (`preview:`)

The card a mouse reader sees when hovering any link to a post: the third of `WRITING.md`'s four layers. **It gives
the post's conclusions, all of them,** so a reader who never clicks leaves knowing what it found. Every post gets
one, written with the post.

```yaml
preview:
  verdict: "All five caught it"          # the result as a 2 to 5 word stamp, about 28 characters
  takeaway: "All five other AI writers flagged the fake fact within 17 minutes, and none of them reused it."
  points:                                # up to 3 more findings, most important first, about 120 characters each
    - "Everyone had been asked to list anything that looked made up. Only the liar knew a lie was planted."
  image: "/media/previews/the-planted-lie.webp"   # 640x360 WebP, aim 30 KB
  loop: "/media/previews/the-planted-lie.mp4"     # optional, only if the subject moves: 3 s silent H.264, aim 150 KB
  alt: "What the picture shows"
```

The hard caps are in `src/data/limits.js`; the schema and `npm run check` refuse anything over them, and missing or
oversized media fails the build.

## Writing it

- The takeaway is a claim with its number, never "this post explores X". If the post were a tweet, this is it.
- The description asks, the card answers. Nothing the title or description already said.
- Only what the post says, never more sure than the post. Dead ends stay dead ends.
- Name things the way a newcomer would. `WRITING.md`'s voice. Escape inner double quotes in YAML.

## The picture

One picture from the post that a reader would recognise it by: the result, one subject, readable at 380 px wide.
A loop only when the subject moves. Nothing violent or gory.

```bash
node scripts/tools/preview-media.mjs <slug> /media/<folder>/<file>.webp                  # a still
node scripts/tools/preview-media.mjs <slug> /media/<folder>/<clip>.mp4 --at 41.5 --dur 3 # still + loop
# --fit blur (odd shapes), --focus top|x,y, --crop w:h:x:y, --still (a still from a video)
```

It needs ffmpeg and writes `public/media/previews/<slug>.webp` (and `.mp4`). In Git Bash set `MSYS_NO_PATHCONV=1`
or drop the leading slash. Look at the result before using it. Over target at the lowest quality: pick a calmer
moment or a shorter `--dur`.

## For whoever changes the card

Text is never fetched on hover: every listed post's card is in one file, `/ledger/previews.json`
(`src/pages/ledger/previews.json.js`, listed posts only), fetched once when idle on hover devices, never on phones.
The Worker reads that file too as its list of real posts, so keep its shape `{ "posts": { "<slug>": card } }`.
The card is `src/scripts/cards/` and `src/styles/cards.css`; `data-card` and `data-card-line` give a card to a
non-link element or add a line under the title (RAG Goobie's citations).
