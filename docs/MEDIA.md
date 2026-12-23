# Video and audio on aaronorelup.com

Every video, song, sound and HLS stream lives in the private R2 bucket `aaronorelup-site-media`, not in git, at its
normal URL (`/media/<slug>/clip.mp4` is the object `media/<slug>/clip.mp4`); `worker/media/serve.js` serves it with
byte ranges and ETags. `src/data/media-manifest.json` lists every file (size, MD5): commit it. Pictures and captions
(`.vtt`) stay in git under `public/`. Exceptions that stay in git: `public/courses/` (other repos write it) and the
live notebooks' folders (`src/data/exempt.js`).

## Adding a video or a song

Put it at `public/media/<slug>/clip.mp4`, reference it by URL, run `npm run media:push` (uploads new or changed files,
updates the manifest, removes the local copies; `-- --keep` keeps them), then commit the post and the manifest. The
build refuses video or audio in `public/` outside `courses/`, and any file over 25 MiB.

`media:push` reads `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_ENDPOINT` from the environment or Infisical.
`npm run media:verify` checks every manifest file on the live site (size, type, ETag, seeking, 304): run it after a
deploy. `npm run dev` fetches media that is not on disk from the live site.

## Taking a file off the site

Removing it from the post and the manifest does not stop the Worker serving it. Delete the object from the bucket
(dashboard, R2) and `curl -I` it for a 404. Until then, list its folder in `SHOWN` in `worker/media/shown.js`.

## Read-aloud recordings (`read/`)

The bucket's `read/` prefix belongs to the read-aloud cron only. Names are hashes of the text: never overwritten,
never deleted (a rolled-back deploy still finds its audio), not in the manifest.

## Pictures made to a size

`scripts/tools/preview-media.mjs --out <file> --size <WxH|N> --cap <KB>k` makes one WebP under a byte cap (caps in
`src/data/limits.js`). Post icons are keyed by id: `public/media/icons/<AO-###>.webp` (256 px, 24 KB) and
`<AO-###>-96.webp` (6 KB), from the agent kit's icon recipe. Project pictures: `public/media/projects/<name>.webp`,
640x360, 60 KB, from the project's own media. Share cards (`/og/<slug>.jpg`) are drawn by the build
(`src/lib/og/`); a new design bumps `V` in `src/lib/og/image.js`.

Commit the full-size picture only: the build makes the smaller copies (480, 800 and 1120 px wide, WebP) and the browser
picks one. A post's pictures get them with no markup. An `.astro` component asks with `picture(src, sizes)`
(`src/lib/picture.js`), a page built by hand in `public/` with `<img src="a/x.webp" data-copies="<sizes>">`. The viewer
opens the original. `public/music/art/` holds the one set made by hand: 960 px copies of covers whose originals are in
R2, named by path (`records/01-poster-v1.webp` is `records-01-poster-v1.webp`); a new R2 cover with no copy there shows at
full size, so add one.
