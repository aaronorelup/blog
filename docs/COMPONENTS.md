# Post components

Every `<ao-*>` tag a post can use. Each lives in `src/elements/<tag>/`; tag names and attributes are frozen
(`ARCHITECTURE.md`, "Contracts"). Every post also gets one player at a time, the now-playing bar and the image viewer
with no tag. `npm run check` reports an element folder with no section here.

Keep each block free of blank lines, or Markdown ends the HTML block early. Captions carry facts, not scores. Without
JS every component falls back to its plain children (the table, the videos, the list).

Write `poster` and `preload` on a video as usual. The build holds them back on every video below the post's opening, and
the page puts them back a screen before the reader gets there (`_core/later.js`). Without JS such a video shows no still.

## <ao-ask>

Questions put to an AI agent, each with the tool call it became and what came back, so a reader sees what a connection can answer and can take the question for their own.

```html
<ao-ask>
<details data-via="Cloudflare" data-tool="query_worker_observability"><summary>How many visits did the post get?</summary>
<pre>query_worker_observability(view: "events", filter: path = "/ledger/x/")</pre><p>312 requests, 41 from people.</p></details>
<figcaption><b>Asking the analytics</b></figcaption>
</ao-ask>
```

## <ao-bars>

A bar chart drawn from a plain `<table>`, so the numbers are written once; the table stays for screen readers (visually hidden once the chart is drawn) and is what a reader without JS gets. Attributes: `max="N"`, `unit="…"`.

```html
<ao-bars unit="lessons" max="17">
<table><thead><tr><th>Source</th><th>Lessons</th></tr></thead>
<tbody><tr><td>Docs</td><td>12</td></tr><tr><td>Videos</td><td>5</td></tr></tbody></table>
<figcaption><b>Where the lessons came from</b></figcaption>
</ao-bars>
```

## <ao-blind>

Rows of outputs made from the same brief (one row per prompt, one figure per model, agent or setting), shown labelled, with a "Judge blind" button. Attributes: `aspect="w/h"`.

```html
<ao-blind aspect="1/1">
<div data-row="A lighthouse at dusk">
<figure><img src="/media/x/a.webp" alt="…"><figcaption><b>Model A</b></figcaption></figure>
<figure data-verdict="Judge's pick"><img src="/media/x/b.webp" alt="…"><figcaption><b>Model B</b></figcaption></figure>
</div>
<figcaption><b>Same prompt, two models</b></figcaption>
</ao-blind>
```

## <ao-calc>

A calculator the reader can turn, for a post whose numbers depend on choices (how many minutes, how many takes per keeper, which size). Attributes: `data-var="name"`, `data-options="736×416:7\|1344×768:19"`, `data-f="mins / 60 * size * 1.09"`.

```html
<ao-calc>
<ul><li data-var="mins" data-min="1" data-max="60" data-step="1" data-value="10" data-unit="min">Finished video</li>
<li data-var="size" data-options="736×416:7|1344×768:19" data-value="1344×768">Clip size</li></ul>
<ol><li data-f="mins / 60 * size * 1.09" data-prefix="$" data-digits="2">Cost</li></ol>
<figcaption><b>What a video costs</b> Ten minutes at 1344×768: $3.45.</figcaption>
</ao-calc>
```

## <ao-compare>

A grid of same-sized frames, pictures or videos, so outputs are judged side by side. Attributes: `cols="N"`, `aspect="w/h"`, `sync`.

```html
<ao-compare cols="2" aspect="16/9">
<figure><img src="/media/x/a.webp" alt="…"><figcaption><b>A</b><span class="ao-meta">what it is</span></figcaption></figure>
<figure><img src="/media/x/b.webp" alt="…"><figcaption><b>B</b></figcaption></figure>
</ao-compare>
```

## <ao-cues>

One or more cuts of the same timeline (a music video and its re-edit, a film and its previs) played in lockstep beside a list of timed cues: lyric lines, shots, chapters. Attributes: `labels="A\|B"`.

```html
<ao-cues labels="v1|v2">
<video src="/media/x/v1.mp4" preload="metadata"></video>
<video src="/media/x/v2.mp4" preload="metadata"></video>
<ol><li data-t="0:21">The first verse</li><li data-t="1:44.97">The drop</li></ol>
<figcaption><b>Two cuts of one song</b></figcaption>
</ao-cues>
```

The cuts must share one timeline; the first video is the clock. `data-t` is `m:ss.xx` or seconds.

## <ao-demo>

An interactive demo written for one post. Attributes: `name="synthid"`, `part="tournament"`, `data-slug="…"`.

```html
<ao-demo name="synthid" part="tournament">The tournament needs JavaScript: each word is picked by a knockout of + and − rounds.</ao-demo>
```

Code: `src/elements/ao-demo/demos/<name>/index.js` exporting `mount(host, part)` that returns `{ destroy }`, and its
`style.css`; the element's text is the no-JS fallback. The code loads when the reader is within a screen and a half
of the demo, else a few quiet seconds after the page has loaded. Demos today: `synthid`, `cf`, `goobie-lab`, `candy-card`,
`tablecloth`, `night-shift`, `keep-warm` (seven parts that share one Web Audio player, `sound.js`), `keep-warm-night` (eight parts on the same player: the record, how it was made, and a spoken tour through all of them, `tour.js`). The Night Shift demo plays samples and timed passages of the nine finished songs.
`goobie-lab` only replays recorded model calls;
`candy-card` never fetches the live command centre card or its API.

## <ao-diff>

Versions of the same text with the changed words marked, so a reader sees what an edit, a fact-check or a judge did to a line instead of being told. Attributes: `labels="Draft\|Final"`.

```html
<ao-diff labels="Draft|Final">
<blockquote>The first take of the line.</blockquote>
<blockquote>The line as it went out.</blockquote>
<figcaption><b>What the edit did</b></figcaption>
</ao-diff>
```

## <ao-fetch>

HTTP requests the reader sends from their own browser, each with its answer as it arrives: the status, the headers that matter, the bytes received and the time taken. Attributes: `cap="2000000"`.

```html
<ao-fetch>
<ol>
<li data-url="/media/x/clip.mp4" data-range="bytes=0-1023">The first KB of the clip</li>
<li data-url="/version.json" data-show="body">What the site is running</li>
</ol>
</ao-fetch>
```

## <ao-frames>

A video the reader steps through one frame at a time, for animation where the point is a frame or two (an impact frame, a hit-stop, a smear) that playback hides. Attributes: `fps="24"`, `marks="46:Impact\|47:Red frame"`.

```html
<ao-frames fps="24" marks="46:Impact|47:Red frame">
<video src="/media/x/hit.mp4" preload="metadata" muted playsinline></video>
<figcaption><b>The hit</b><span class="ao-meta">frames 46 and 47</span></figcaption>
</ao-frames>
```

`fps` must match the encoded file: frame n is shown at `(n + 0.5) / fps`.

## <ao-funnel>

A total, then what each layer takes out of it, down to what is left: requests down to the ones that were people, renders down to the keepers. Attributes: `unit="pages"`.

```html
<ao-funnel unit="requests">
<ol><li><b>Every request</b> <data value="2000">2,000</data> in the logs</li>
<li><b>Bots</b> <data value="-1634">−1,634</data> said so in their user agent<ul><li>Googlebot</li></ul></li>
<li><b>Ran the script</b> <data value="290">~290</data> counted by the page itself</li></ol>
<figcaption><b>Who visited</b></figcaption>
</ao-funnel>
```

## <ao-game>

A game from `public/games/` (or `public/labs/`) played inside the post. Attributes: `src`, `poster`, `size`, `label`, `aspect="w/h"`, `note`.

```html
<ao-game src="/games/x/" poster="/media/x/poster.webp" size="about 20 MB" label="X, playable in the browser"
  note="Keyboard: A / D move, J hit."><a href="/games/x/">Play X</a></ao-game>
```

The page must work inside a same-origin iframe; it loads only on Play and pauses off screen. Keep it on one line.

## <ao-listen>

Several renders of the same audio, compared by ear at the same moment. Attributes: `ref="id"`.

```html
<ao-listen ref="raw">
<figure data-id="raw"><audio src="/media/x/raw.mp3" controls></audio><img src="/media/x/raw.webp" alt="">
<figcaption><b>Raw</b><span class="ao-meta">as recorded</span></figcaption></figure>
<figure data-id="fixed"><audio src="/media/x/fixed.mp3" controls></audio><img src="/media/x/fixed.webp" alt="">
<figcaption><b>Fixed</b><span class="ao-meta">after the pass</span></figcaption></figure>
</ao-listen>
```

Match the clips' loudness first. The spectrogram `<img>` must span the clip's full length.

## <ao-matrix>

One subject run through a grid of settings (a method per row, a target per column), every cell shown the same size, with buttons that switch every cell between views of the same output at once (textured / clay, before / after, front / back). Attributes: `cols="A\|B\|C"`, `views="X\|Y"`, `aspect="w/h"`.

```html
<ao-matrix cols="Front|Side" views="Textured|Clay" aspect="1/1">
<div data-row="Method A|30 s">
<figure><img src="/media/x/a-front.webp" alt="…"><img src="/media/x/a-front-clay.webp" alt="…" loading="lazy"></figure>
<figure class="none">Failed</figure>
</div>
<figcaption><b>Two methods, two angles</b></figcaption>
</ao-matrix>
```

## <ao-model>

A GLB the reader can turn around. Attributes: `src`, `poster`, `size`, `label`, `ratio="wide"`. Nothing loads before
the click; then the model and one script come together. It draws only while it is on screen and something moved.

```html
<ao-model src="/media/x/model.glb" poster="/media/x/model.webp" size="2.1 MB" label="X, in 3D"></ao-model>
```

## <ao-pan>

A picture far wider than the page (a panorama, a long strip, a storyboard), shown at a readable height and panned across instead of shrunk to a sliver. Attributes: `views="A\|B"`, `stops="0.3:Bridge\|0.8:Gate"`, `height="360"`.

```html
<ao-pan height="360" views="Day|Night" stops="0.3:Bridge|0.8:Gate">
<img src="/media/x/day.webp" alt="The town by day, end to end">
<img src="/media/x/night.webp" alt="The same town at night">
<figcaption><b>One street, 12:1</b></figcaption>
</ao-pan>
```

## <ao-runs>

When each agent of a run (a workflow, a fleet, a night of scheduled jobs) started and stopped, drawn on one clock. Attributes: `start="HH:MM"`, `end="HH:MM"`.

```html
<ao-runs>
<table><thead><tr><th>Agent</th><th>Phase</th><th>Start</th><th>End</th></tr></thead>
<tbody><tr><td>planner</td><td>Plan</td><td>0:00</td><td>1:40</td></tr><tr><td>writer 1</td><td>Write</td><td>1:40</td><td>9:05</td></tr></tbody></table>
<figcaption><b>One run, agent by agent</b></figcaption>
</ao-runs>
```

## <ao-series>

Numbers per day (or per any ordered label) drawn as one column each, from a plain `<table>`, so the figures are written once and the table stays for screen readers and readers without JS. Attributes: `show="Name"`, `avg="7"`, `stack`.

```html
<ao-series show="Visits" avg="7">
<table><thead><tr><th>Day</th><th>Visits</th><th data-unit="MB">Sent</th></tr></thead>
<tbody><tr><td>2026-09-30</td><td>120</td><td>48</td></tr><tr><td>2026-10-01</td><td>95</td><td>31</td></tr></tbody></table>
<ol><li data-d="2026-10-01">The post went up</li></ol>
<figcaption><b>A month of visits</b></figcaption>
</ao-series>
```

Marks (`<ol>` of `data-d` days) may name only listed posts.

## <ao-shots>

A video with its shots laid out as a strip of thumbnails under it, so a reader sees the whole edit at a glance and jumps to any shot: reels, trailers, films, cuts.

```html
<ao-shots>
<video src="/media/x/reel.mp4" controls preload="metadata"></video>
<ol><li data-t="0:00"><img src="/media/x/s1.webp" alt="">Cold open</li><li data-t="0:05.4"><img src="/media/x/s2.webp" alt="">Title</li></ol>
<figcaption><b>The reel, shot by shot</b></figcaption>
</ao-shots>
```

## <ao-slider>

Two images of the same frame, one over the other, with a divider the reader drags (or moves with the arrow keys) to wipe between them: before and after, where the difference is in the detail. Attributes: `aspect="w/h"`, `labels="A\|B"`, `start="50"`.

```html
<ao-slider aspect="16/9" labels="Before|After">
<img src="/media/x/before.webp" alt="…"><img src="/media/x/after.webp" alt="…">
<figcaption><b>The fix</b><span class="ao-meta">what changed</span></figcaption>
</ao-slider>
```

## <ao-timeline>

Events from several sources at once (sessions, agents, people) in one time order, each on its own rail, so what overlapped shows at a glance. Attributes: `lanes="a:Session A\|b:Session B"`, `views="b:What B could see"`.

```html
<ao-timeline lanes="a:Session A|b:Session B" views="b:What B saw">
<ol>
<li data-lane="a" data-in="a b"><time>13:05</time> A pushes the branch.</li>
<li data-lane="b" data-in="b"><time>13:07</time> B reads it.</li>
</ol>
</ao-timeline>
```

## <ao-transcript>

Narrated videos with their captions laid out as a transcript the reader can read, search and click, so two versions of one lesson are compared by what they actually say. Attributes: `find="cache\|security"`.

```html
<ao-transcript find="cache|security">
<figure><video src="/media/x/v1.mp4" preload="none" controls><track kind="captions" src="/media/x/v1.vtt"
  srclang="en" label="English"></video><figcaption><b>Version 1</b></figcaption></figure>
<figure><video src="/media/x/v2.mp4" preload="none" controls><track kind="captions" src="/media/x/v2.vtt"
  srclang="en" label="English"></video><figcaption><b>Version 2</b></figcaption></figure>
</ao-transcript>
```

The transcript comes from each `<track>`'s same-origin `.vtt`; `find` adds one search button per term.

## <ao-treemap>

Parts of a whole whose parts have parts, drawn as nested rectangles with areas in proportion. Attributes: `views="By project\|By language"`, `top="6"`, `unit="lines"`, `aspect="w/h"`.

```html
<ao-treemap views="By project|By language" top="6" unit="lines">
<table><thead><tr><th>Project</th><th>JavaScript</th><th>CSS</th></tr></thead>
<tbody><tr><td>blog</td><td>18,200</td><td>6,100</td></tr><tr><td>games</td><td>9,400</td><td>800</td></tr></tbody></table>
<figcaption><b>Where the code is</b></figcaption>
</ao-treemap>
```
