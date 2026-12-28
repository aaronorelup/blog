# Behaviour inventory

Every bespoke behaviour of the site, the pages that use it and the check that holds it. Rows come from the code:
each `addEventListener` and each documented attribute of a component has one (`src/elements/**`,
`src/scripts/home/`, `src/scripts/home/overlay/`, `src/scripts/cards/`, `src/scripts/ledger/`,
`src/scripts/search/`, `src/scripts/post/`, `src/scripts/views/`, the inline scripts of the standalone pages). A spec
id is the start of a test title (`npm run e2e -- -g core-4`). Unless a row says otherwise it passes on both projects,
`desktop` (Chromium 1440×900) and `phone` (WebKit, iPhone 13). The two wall-clock checks, search-2 and read-2 (tagged
`@timing`), run in `desktop-timing` and `phone-timing`, the two projects' teardowns: Playwright starts them once both
have finished, whatever their results, one test at a time a project, so their budgets in ms time the code and not a
box whose 4 cores the parallel tests saturate. A teardown project always runs whole: every `npm run e2e`, filtered or
not, ends with these 4 tests.

The pages listed are those of the build this was written from; the specs don't read this list. They take their
pages from `tests/e2e/targets.json`, which `scripts/tools/element-usage.mjs` rewrites from `dist/` before every run,
and never pick a live notebook (AO-073, `src/data/exempt.js`). A row whose behaviour is broken on `main` is a
`test.fail()` and says why under "Broken on main". No row is loosened to get green (P step 9).

A page carries its CSS in its HTML (`scripts/build/inline-css.mjs`), so a spec that fetches a page and looks for a class
or attribute name in the text takes the `<style>` blocks out first, or it finds the rule and not the element.

## Core: one player at a time (`core.spec.mjs`)

Pages: any post with media; groups are `ao-compare[sync]`, `ao-cues`, `ao-listen`, `ao-game`; the iframes are the
HLS player pages in `still-on-shift-concept`, `still-on-shift-music-video`, `crimson-coil`, `earthlight`.

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| Starting a lone player pauses the one playing | document `play` (capture) → claim | core-1 |
| A sync group plays together; a lone player pauses it | `GROUPS`, claim | core-2 |
| A second group pauses the first | claim, `ao-listen-play` | core-3 |
| A silent player scrolled away pauses, and resumes when back | IntersectionObserver → onSight | core-4 |
| An audible player scrolled away keeps playing; the bar shows title and clock | onSight, document `pause` `ended` `timeupdate` `volumechange` → nowPlaying.update | core-5 |
| The bar's toggle pauses and plays | `.ao-np-toggle` click | core-6 |
| Back to it scrolls the player into view; close stops it and hides the bar | `.ao-np-back`, `.ao-np-close` click | core-7 |
| `ao-stop` stops everything | document `ao-stop` | core-8 |
| A same-origin iframe is a player: playing in one pauses another | document `load` (capture) → hookFrame, frame `play` | core-9 |
| An embedded player and the post's player pause each other | frame `play`, claim's frame loop | core-10 |
| An embedded player with sound scrolled away keeps playing, with the bar | frame `pause` `ended` `timeupdate` → bar | core-11 |

## The image viewer (`viewer.spec.mjs`)

Pages: every post with pictures; the spec uses the first page with `data-full` pictures (`crimson-coil` and its
notes, `earthlight`'s notes, `nine-claudes-one-painting` today).

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| A click opens the picture, counted among the post's pictures | document `click` → open | viewer-1 |
| Enter or Space on a focused picture opens it; enhance() makes pictures focusable buttons | document `keydown`, `enhance()` | viewer-2 |
| Arrows, Home, End and the side buttons page, wrapping at the ends | dialog `keydown`, dialog `click` (`prev`, `next`) | viewer-3 |
| + = − 1 0 zoom, actual size and fit; PageDown and PageUp page | dialog `keydown` | viewer-4 |
| The wheel zooms around the pointer | dialog `wheel` | viewer-4b (desktop: a phone has no wheel) |
| A click on the picture zooms there, a drag pans, a click fits, a click beside it closes | stage `pointerdown` `pointermove` `pointerup` | viewer-5 (desktop: mouse) |
| A double tap zooms | stage pointer events, touch | viewer-6 (phone) |
| A pinch zooms | stage pointer events, two touches | viewer-7 (desktop project, touch sent through the Chromium DevTools protocol; real devices: Aaron's list) |
| Esc closes; Back closes without leaving the post | dialog `cancel` `close`, window `popstate`, history entry | viewer-8 |
| `data-full` is the file fetched and linked (on the first of those pages where such a picture opens in the viewer) | `data-full` | viewer-9 |
| Pictures in links, buttons, `ao-slider`, `ao-pan`, `ao-model`, `ao-game`, `ao-listen`, `[data-no-zoom]` keep their own click | `NO_VIEWER` | viewer-10 |
| The toolbar zooms in, out, fits, links the file, closes | dialog `click` (`in`, `out`, `fit`, `close`) | viewer-11 (a phone hides + and −, by design) |
| `ao-stop` closes it | document `ao-stop` | viewer-12 |
| A swipe sideways pages, a swipe down closes | stage pointer events, one touch | viewer-13 (desktop project through the DevTools protocol, as viewer-7) |
| A resize keeps the picture the size it was on screen; fit then fits the new window | window `resize` → layout(keep) | viewer-14 |

## Components (`elements/*.spec.mjs`)

### `ao-compare`: ai-rigging-vs-a-script, bad-very-bad, characters-in-inscryption, context-window, crimson-coil, earthlight, echo-the-borrowed-voice, every-video-can-seek, jefrie-in-3d, jefrie-lora, modding-megabonk, moonlight-five-times, moonlight-in-code, moonlight-two-cuts, nine-claudes-one-painting, paper-jefrie, props-three-budgets, showreel-rebuilt, still-on-shift-music-video, storm-bell-fighter, storm-bell-pop-up, the-missing-map, touch-move, wallpapers-nobody-saw

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| `cols` and `aspect` shape the grid | `cols`, `aspect` | compare-1 |
| `sync`: play and pause in step | `sync`, `play` `pause` (capture) | compare-2 |
| `sync`: a seek moves every video | `seeked` (capture) | compare-3 |

### `ao-model`: jefrie-in-3d, props-three-budgets

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| Poster and a button naming `size` until the click; then three.js, the GLB (`src`) and a canvas that draws | `poster`, `size`, `label`, `src`, button `click` | model-1 |
| A drag turns it, stops the turning and drops the hint | OrbitControls `start` | model-2 |
| Leaving the page frees the GPU; coming back renders again | `disconnectedCallback` | overlay-3 |
| `ratio="wide"` | `ratio` | not used by any page today; resize() reads it |

### `ao-timeline`: every-video-can-seek, opus-55-on-x-alone, showreel-rebuilt, storm-bell-fighter, the-branch-that-went-live, the-confession-that-spread, the-planted-lie, wallpapers-nobody-saw

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| One legend entry per lane, each event on its lane's rail, with its lane named | `lanes`, `data-lane` | timeline-1 |
| A view button dims what that party couldn't see; Everything restores | `views`, `data-in`, button `click` | timeline-2 |

### `ao-game`: loom-and-information-flow (`/labs/mini-loom/`, `/labs/info-flow/`), storm-bell-fighter (`/games/storm-bell/`); AO-073's labs are left out

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| Poster and Play (with `size`) until the click; then the game's page (`src`) in a frame, Stop and the own-tab link shown, Fullscreen only where the browser can make a frame fullscreen (hidden on iPhone Safari, checked by the phone project) | `src`, `poster`, `size`, `label`, `note`, `aspect`, Play `click`, frame `load` | game-1 |
| Scrolled away it pauses behind a veil; the veil resumes it | IntersectionObserver, veil `click` | game-2, game-6 |
| Another player pauses it; resuming pauses the other | document `ao-listen-play`, claim | game-3 |
| `ao-stop` and a hidden tab pause it | document `ao-stop`, `visibilitychange` | game-4 (wording: see below) |
| Stop unloads it; Play again reloads; the own-tab link unloads it | Stop `click`, link `click` | game-5 |
| Every embedded game loads and pauses off screen | per target | game-6 |
| Fullscreen puts its frame full screen | Fullscreen `click` | game-7 (desktop: iPhone Safari has no fullscreen for frames) |
| A key or click inside the game counts as pressing play | frame window `keydown` `pointerdown` (capture) | game-8 |

### `ao-slider`: crimson-coil, earthlight, moss-image-on-8gb, nine-claudes-one-painting, paper-jefrie, props-three-budgets, the-branch-that-went-live, wallpapers-nobody-saw

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| `labels` name the sides; the divider starts at `start` (50) | `labels`, `start`, `aspect` | slider-1 |
| Keys move the divider, and each picture keeps to its own side of it | range `input`, `--ao-pos` | slider-2 |
| A drag moves the divider | range `input` | slider-3 |
| Full size opens both pictures in the viewer | zoom `click` | slider-4 |

### `ao-frames`: ai-rigging-vs-a-script, paper-jefrie, storm-bell-pop-up

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| A mark jumps to its frame; ‹ frame and frame › step one | `marks`, `fps`, buttons `click`, video `seeked` `timeupdate` `loadedmetadata` → count | frames-1 |
| Arrow keys on the video step frames | video `keydown` | frames-2 |
| Play toggles (its label follows); ¼ speed sets the rate | buttons `click`, video `play` `pause` | frames-3 |
| While the video plays (the count drawn every frame) the Play/Pause button's content is never touched; pausing changes it (listen-5) | `requestVideoFrameCallback`, video `timeupdate`, Play `click` | frames-4 |

### `ao-diff`: curriculum-from-sources, first-lesson-on-the-new-map, the-missing-map

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| One button per version; earlier versions as a word diff against the last; the last as it stands | `labels`, buttons `click` | diff-1 |

### `ao-listen`: bad-very-bad, remora-voice-lab, showreel-rebuilt

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| A clip row picks and plays it; Play/Pause and the clock follow the audio | row `click`, Play `click`, audio `play` `pause` `loadedmetadata` `ended` | listen-1 |
| A Pause pressed while a seek is still running holds once the seek is done, and one pressed as a spectrogram seek made while playing ends with no data yet to play (WebKit's player otherwise plays the clip again) | Play `click` mid-seek and at `seeked`, spectrogram `click`, audio `play` | listen-1b |
| The hold ends: a play from outside the page (a media key, the lock screen) a second after the clip settles plays, after a Pause as the clip starts, mid-seek, before it is under way, and as a seek ends with no data yet to play | Play `click`, spectrogram `click`, audio `play` `seeked` | listen-1c |
| A/B switches to the reference (`ref`) at the same moment (both clocks read in the page as the reference starts playing), and back; the clip left stays paused, past its own seek's end (WebKit's player otherwise plays it again) | `ref`, A/B `click`, audio `play` | listen-2 |
| Only the clip picked plays: a play of the clip A/B or a row left, 100 ms and 700 ms after the click, is paused at once while the clip picked plays on | A/B and row `click`, audio `play` | listen-2b |
| The spectrogram seeks on click and with the arrows | spectrogram `pointerdown` `keydown` | listen-3 |
| List focused: arrows pick and keep playing, space toggles, C flips A/B | element `keydown` | listen-4 |
| While a clip plays (the playhead and clock drawn every frame) the Play/Pause button's content is never touched; pausing changes it (on WebKit a tap on a button whose text node is replaced between press and release fires no click) | the draw loop (`requestAnimationFrame`), Play `click` | listen-5 |
| Only one clip on the page plays | document `ao-listen-play` | core-3 |

The specs use the first set whose clips all run 4 s or more; many are one-line sound bites that end under a test.
The `ao-cues` specs take the instance with the fewest media bytes (`lightestWith`) and run one at a time: every test
streams the same two films.

### `ao-cues`: moonlight-five-times, moonlight-two-cuts

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| Play runs every cut together, Pause stops them | Play `click`, the follow loop (`timeupdate`, rate nudges) | cues-1 |
| A cue sends every cut to its time, plays, and lights the cue | cue `click`, `data-t` | cues-2 |
| Enter on a cue seeks there and plays | cue `keydown` | cues-3 |
| Space on a focused cut plays and pauses them all | element `keydown`, the cuts' `tabindex` | cues-3b |
| One Sound button per cut picks the one heard | `labels`, Sound `click` | cues-4 |
| The scrubber seeks every cut | scrubber `input` | cues-5 |
| A cut out of video holds the rest until it has caught up | video `waiting`, `canplay` `canplaythrough` `seeked` `playing` | cues-6 |
| A click on a video toggles every cut | video `click` | cues-7 |
| A cut paused from outside stops all; the lead's end stops them | video `pause`, lead `ended` | cues-8 |
| Another player starting stops the cuts | document `ao-listen-play` | cues-9 |
| While the cuts play (scrubber, clock and lit cue drawn every frame) the Play/Pause button's content is never touched; pausing changes it (listen-5) | the draw loop (`requestAnimationFrame`), Play `click` | cues-10 |

### `ao-transcript`: every-video-can-seek, lessons-sent-back, loom-and-information-flow

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| A line seeks its video there, plays it, lights the line | line `click`, the VTT `track` | transcript-1 |
| The lit line follows the video | video `play` → loop, `seeked` | transcript-2 |
| A find chip marks every hit and counts them; again clears; the search box marks too | `find`, chip `click`, search `input` | transcript-3 |
| One pane playing pauses the other | document `ao-listen-play` | transcript-4 |
| Enter on a line seeks; hiding the element pauses its video | line `keydown`, video `timeupdate` | transcript-5 |
| On a phone the search field is 16px or more, so iOS Safari doesn't zoom the page on focus (phone only) | style `@media (pointer: coarse)` | transcript-6 |

### `ao-fetch`: every-video-can-seek, the-branch-that-went-live

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| A row sends its request and prints the live status and headers; a `data-range` row gets 206 | `data-url`, `data-range`, Send `click` | fetch-1 |
| Send all runs every row | Send all `click` | fetch-2 |
| A `data-show="body"` row prints the start of the body | `data-show` | fetch-3 |
| `cap`, `data-method` | `cap`, `data-method` | not used by any page today (every row is a GET under the cap) |

### `ao-bars`: context-window, curriculum-from-sources, daily-candy, earthlight, first-lesson-on-the-new-map, renting-a-gpu, touch-move, who-visits-a-new-website

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| One bar per row, widths against `max`, values with `unit` | `max`, `unit` | bars-1 |
| Several series get a legend | table columns | bars-2 |

### `ao-shots`: bad-very-bad, first-lesson-on-the-new-map, showreel-rebuilt

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| A shot seeks the video there and plays; the current shot is lit; arrows move between shots | `data-t`, shot `click` `keydown`, video `timeupdate` `seeked` `loadedmetadata` | shots-1 |

### `ao-blind`: daily-candy, props-three-budgets

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| Judge blind, pick one per row, Reveal: labels, verdicts (`data-verdict`), the tally; Judge blind again | `aspect`, `data-row`, `data-verdict`, toggle, pick and reveal `click` | blind-1 |
| Blind, a click on a picture picks it instead of opening the viewer | picture `click`, `data-no-zoom` | blind-2 |

### `ao-runs`: first-lesson-on-the-new-map, the-clock-nobody-checked

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| One bar per row, a summary, an axis | the table, `start`, `end` | runs-1 |
| Pointing at, or clicking, a bar names it; leaving the chart clears it | bar `pointerenter` `click`, chart `pointerleave` | runs-2 |
| Focus and the arrows, Home and End walk the bars | bar `focus` `keydown` | runs-3 |

### `ao-calc`: renting-a-gpu

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| Every result shows a number with its prefix and unit | `data-f`, `data-prefix`, `data-unit`, `data-digits` | calc-1 |
| A slider changes its readout and the results | `data-var`, `data-min`, `data-max`, `data-step`, `data-value`, range `input` | calc-2 |
| An option button picks its value | `data-options`, option `click` | calc-3 |
| A slider moves by keys too | range `input` | calc-4 |

### `ao-series`: d1-free-tier-cutoff, who-visits-a-new-website

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| `show` picks the first series; the buttons switch it | `show`, `avg`, button `click` | series-1 |
| Pointing at a day reads it out (with its marks), leaving clears it | body `pointermove` `pointerdown` `pointerleave`, `data-d` marks | series-2 |
| A touch tap reads the day tapped, not the last one (phone only) | body `pointerdown` (touch), `pointerleave` ignored for touch | series-4 |
| A swipe that starts on the chart (a page scroll) leaves no day read out | body `pointercancel` | series-5 |
| The chart takes focus and the keys walk the days | plot `focus` `blur` `keydown` | series-3 |
| `stack` (layers), `th[data-unit]` | `stack`, `data-unit` | not used by any page today |

### `ao-funnel`: counting-the-code, who-visits-a-new-website

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| A total row, one row and segment per step, a summary with `unit` | `unit`, `data value` | funnel-1 |
| A row and its segment light together, from either | row and segment `pointerenter` `pointerleave` | funnel-2 |
| Focus in a row lights it | row `focusin` `focusout` | funnel-3 |
| What's in it opens and closes the examples | more `click` | funnel-4 |
| A touch tap lights its row alone; a second tap turns it off (phone only) | row and segment `pointerup` (touch), `pointerenter` `pointerleave` ignored for touch | funnel-5 |
| A swipe that starts on a row (a page scroll) leaves no row lit | row and segment `pointercancel` | funnel-6 |

### `ao-ask`: who-visits-a-new-website

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| A question expands; opening another closes it | details `toggle` | ask-1 |
| The filter shows one connection's questions | `data-via`, filter `click` | ask-2: skipped, the one page has one connection, so no filter is drawn |
| Copy the question | copy `click`, `data-tool` | ask-3 (desktop: clipboard permissions are Chromium's in Playwright) |

### `ao-pan`: moss-image-on-8gb

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| A drag pans | stage `pointerdown` `pointermove` `pointerup` `pointercancel` | pan-1 (desktop: a phone pans natively) |
| Arrows, Home and End pan | stage `keydown` | pan-2 |
| The minimap's window follows; a click on the minimap jumps there | stage `scroll`, img `load` → paint, minimap `pointerdown` `pointermove` `pointerup` | pan-3 |
| A stop glides there; a view keeps the place | `stops`, `views`, buttons `click` | pan-4 |
| Glide pans until its button, a wheel or `ao-stop` stops it | Glide `click`, stage `wheel` `touchstart`, document `ao-stop` | pan-5 |
| Full size opens the views in the viewer | Full size `click` | pan-6 |
| `height` | `height` | sets the frame height; drawn on every page that uses it |

### `ao-treemap`: counting-the-code

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| Tiles drawn (`top`, `unit`); pointing at one reads it out, leaving clears | stage `pointermove` `pointerleave` | treemap-1 |
| Focus and the keys walk the tiles | stage `focus` `keydown` | treemap-2 |
| A view button regroups | `views`, button `click` | treemap-3 |
| A touch tap on a tile reads that tile, not the first (phone only) | stage `pointerup` (touch), `pointerleave` ignored for touch | treemap-4 |
| A swipe that starts on a tile (a page scroll) leaves no tile read out | stage `pointercancel` | treemap-5 |

### `ao-matrix`: moss-image-on-8gb, props-three-budgets

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| A heading per column (`cols`), rows under them (`data-row`) | `cols`, `aspect`, `data-row` | matrix-1 |
| A view button switches every cell, and every matrix with the same views | `views`, button `click`, document `ao-matrix-view` | matrix-2 |
| Hidden views never open in the viewer | `.ao-matrix-off` | matrix-3 |

### `ao-demo`: claude-text-watermark (`synthid`), who-visits-a-new-website (`cf`), three-ways-to-search-my-blog (`goobie-lab`)

`goobie-lab`'s specs open its own post's page (AO-083), so a live run there sees that post among the ones listed since
the recording.

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| night-shift: changing songs updates the link and five waveforms without playing audio | select `change` | night-shift-1 |
| night-shift: play, seek and replay a cue, change sounds and yield to the cassette | `click`, slider `input`, `ao-tape-play` | night-shift-2 |
| night-shift: an unavailable sample leaves the desk usable | media `error`, select `change` | night-shift-3 |
| synthid `tournament`: a swapped word and another key redraw the tournament | word and key `click` | demo-synthid-1 |
| synthid `certain`: removing the tail and another case change the pairs | checkbox `change`, case `click`, slider `input` | demo-synthid-2 |
| synthid `detect`: fewer words checked change the score | range `input` | demo-synthid-3 |
| synthid `edit`: typing or an edit button rescores; Reset restores | textarea `input`, edit buttons, Reset, strip `change` | demo-synthid-4 |
| synthid `book`: pointing at the chart reads it out | svg `pointermove` `pointerleave` | demo-synthid-5 |
| synthid `book`: a touch tap on the chart reads it out and keeps it (phone only) | svg `pointerup` (touch), `pointerleave` ignored for touch | demo-synthid-7 |
| synthid `book`: a swipe that starts on the chart (a page scroll) leaves no readout | svg `pointercancel` | demo-synthid-8 |
| synthid `edit`: on a phone the letter is 16px or more, so iOS Safari doesn't zoom on focus (phone only) | style `@media (pointer: coarse)` | demo-synthid-6 |
| cf `you`: asks `/cdn-cgi/trace` and lays out the visit; the address is masked until shown | Show `click`, show/hide `click` | demo-cf-1 |
| cf `count`: shows the live count; an automated browser isn't counted (asserted on the status line only) | `data-slug`, `visibilitychange`, Try again | demo-cf-2 |
| Its code loads when the reader is within a screen and a half of it, else once the page has been quiet a few seconds | `IntersectionObserver` on `#panel-scroll`, window `load` | demo-load-1 |
| goobie-lab `windows`: the three ways, each with its map; in-context's shades every post, RAG's a few | `part` | demo-lab-1 |
| goobie-lab `context`: another question redraws the figures and the answer; past the window the growth slider says it no longer fits, and by how much | question `click`, range `input` | demo-lab-2 |
| goobie-lab `rag`: the k slider moves the cut through the chunks and the window's tokens; a chunk opens | range `input`, `details` | demo-lab-3 |
| goobie-lab `agent`: Next, Back and Show every turn step through the turns; the answer and grade come at the last; a button that turns itself off hands the keyboard's focus to the other way; an answer's "- " lines are a list | button `click`, Enter | demo-lab-4 |
| goobie-lab `agent`: a recorded call runs again live on the site's files, the same as recorded on the posts it searched (whatever was listed since); on all the posts listed today it says how many came since, this post among them, and what it returns now; its result and an opened result stay as you step | Run this call live `click`, Next `click` | demo-lab-5 |
| goobie-lab `agent`: the playground searches the reader's own words live, as plain text; cites link to their passages | form `submit` | demo-lab-6 |
| goobie-lab `agent`: a live run that can't read the site's files says so, and the next try reads them | Run this call live `click` | demo-lab-7 |
| goobie-lab `agent`: on a phone the playground's tool and words are 16px or more, so iOS Safari doesn't zoom on focus (phone only) | style `@media (pointer: coarse)` | demo-lab-8 |

## Standalone pages (`standalone.spec.mjs`, `elements/game.spec.mjs`)

| Behaviour | Pages | Spec |
|---|---|---|
| Loads with a clean console | every same-origin page a post links, iframes or plays (`targets.json` `standalone`: the games, labs, gauntlet pages, presentations, the previs tool, the course's first lesson, the HLS players, the making-of page) | standalone-1 |
| Sets up its media, and every file it plays answers a byte range (206) from R2 | each of those pages with video or audio, every `?v=` variant too (`/media/still-on-shift/?v=previs&embed` plays an mp4) | standalone-3 |
| Its `?v=` variants switch | `/media/still-on-shift/` (`?v=previs`) | standalone-2 |
| HLS streams through hls.js, a seek to the middle is answered from R2 (whole `.ts` segments, so 200 or 206), captions show where the page has a `<track>` | `/media/still-on-shift/`, `-v2`, `-v3` (no captions), `crimson-coil/highlight`, `crimson-coil/film`, `earthlight/highlight` | hls-1 |
| The making-of lightbox: a thumbnail opens its group, arrows page, Esc closes | `/media/bad-very-bad/making-of/` | making-1 |
| Its side buttons page; its close button and backdrop close | same | making-2 |
| Its clips play, in byte ranges | same | making-3 |
| Each embedded game loads and pauses off screen | `/games/storm-bell/`, `/labs/mini-loom/`, `/labs/info-flow/` | game-6 |

## Homepage scene (`home.spec.mjs`)

| Behaviour | Listener | Spec |
|---|---|---|
| The wheel walks the waypoints | window `wheel` | home-1 (desktop) |
| A swipe walks them | window `touchstart` `touchend` | home-2 |
| Arrows, Page keys, space, Home and End walk them | window `keydown` | home-3 |
| A rail dot flies to its waypoint (the cards' page lets clicks through to the rail; only the shown card takes them) | rail `click` | home-4 |
| The day/night toggle tweens the world (the page colour passes through between, the 3D changes with it even with the camera still, once it ends `--pc-bg` is the plain per-mode string again, and the screen is the one a fresh load of that mode draws) | toggle `click` → `ao-mode` → theme.js | home-5 |
| The avatar flips like a coin and lands on a face | avatar `click`, `pointerenter` `pointerleave` | home-6 |
| Without WebGL the scene bails to the flat page, in the stored mode's colours, a close stack (`home-flat`: no empty threshold screen, each stop its card's height) | `home/index.js` `webgl()` → `flat()` | home-7 (Chromium: `--disable-webgl` is its flag) |
| An outside link flies the camera out through the gate (the white at full), then opens; a new-tab link leaves the scene where it stood | window `click` → `bindOutbound`, `flyToLink` (`scene/exit.js`) | home-8 |
| A `data-no-fly` link leaves at once, the panel left as it was | `data-no-fly` | home-9 |
| A lost WebGL context bails to the flat page, the same close stack | canvas `webglcontextlost` | home-10 |
| The backtick opens and closes the staging tool | window `keydown` → onStageHotkey | home-11 (its own keys, drag and copy are a tool for Aaron, not checked) |
| Five night tosses in a row open the lantern door: the last lands lamp-up, the lamp flares, the page goes to `/api/lantern` | avatar `click` → lantern.js | home-12 (the Worker's redirect: live-6) |
| With night stored the first paint is already night: page, card and heading colours before any module runs | Head's inline script, tokens.css | home-13 |
| The first paint is already the staged page (`data-stage-pending`): the hero card alone, where the scene leaves it, so it stays put as the scene mounts and nothing shifts (Chromium's layout-shift entries under 0.05) | `Home`'s inline script, home.css; `enableStage()` takes it off | home-14 |
| Nothing leaves the page staged: a lost scene chunk goes to the flat page; with no module at all the head script's fail-safe gives the no-JS page after 10 s | `flat()`; the inline script's timeout | home-15 |
| Reduced motion and `?tier=static` never stage the page: every stop stands in a document that scrolls | the inline script's own checks; `mount()` | home-16 |
| The leaves door costs the homepage nothing: no request for `/leaves/` or its chunk; selecting another word, "leaves change" or a word in another card opens nothing | document `selectionchange`, `pointerdown` `pointerup` `pointercancel` (passive, capture), `keyup` → `leaves-door.js` check | leaves-1 |
| A double-click on "leaves" in the hero line peels a leaf off the word, washes the page to its ground and opens `/leaves/`; the room strips the `#from=` hash | the same, on `pointerup` | leaves-2 (desktop: a phone long-presses; `@timing`: within 3 s, in `desktop-timing`) |
| The Bless You in Advance meter asks for its levels once a play when they can't be had, never on every frame. | `draw()` in its `index.html` | tape-8 |
| A peek at “chair” loads no player or media. Enter or a second tap plays tape 01. Tape 00 survives a reader view and navigation. Eject forgets it on Back. | `tape-door.js`, `/joy/tape.js`, Head's loader | tape-1 |
| A Music queue advances on another page. Pause, mute and close survive history navigation. Choosing the chair or a library song replaces the other queue. | `deck.js`, `tape.js`, `music-footer.js` | tape-2, tape-3 |
| The music page asks for no audio before a press, and a part of a set starts the set at that second. | `music.js` → `house/index.js`, `mu:play` | music-1, music-7 |
| Listening at the walls plays a room's clip, names it, and Open the door starts the recording where the clip was. Choosing any song ends the listening. | `.ear`, `house/walls.js` | music-8 |
| The directory lists every recording from the page's own buttons and the songs that only have films, filters without accents, finds a part of a set by its name, and shows the room of the one chosen. | `.open-directory`, `house/directory.js` | music-9 |
| A set heard to its end moves the roof clock a minute, and the clock remembers. | `house/night.js`, `localStorage ao:building` | music-10 |
| Stay in this room fills the window with the painting of the song that plays and follows the next song to its room. | `house/stay.js` | music-11 |
| A neighbour's note is in front of the page, and the strips of parts fit at every width. | `.slip`, `.parts` | music-12 |
| The walls, the door and the slider work by keyboard: 5 seconds an arrow, 30 a page, and focus never falls off the page. | `house/index.js`, `music-footer.js` | music-13 |
| The painted buttons of the vending machine play the tape beside them. | `.vend-button`, `music-footer.js` | music-14 |
| Leave It In's drawer holds what the record has dropped by that second: jumping ahead fills it, going back empties it, and the log follows. | `labs/leave-it-in/room.js`, `score.js` | music-15 |
| The strip of parts under a set is one slider: a press or a drag anywhere in a track goes to that second. | `house/strips.js` | music-16 |
| Listening at the walls rides the page down by itself, and stops when somebody scrolls, presses or reaches the bottom. | `house/ride.js`, `house/walls.js` | music-17 |
| The elevator starts high in the window and is at its foot at the bottom of the page, and names the floor beside it. | `house/elevator.js` | music-18 |
| The elevator can be pulled: the page goes along, a ride by itself ends, and let go it stops with its floor in the window. A press still opens the directory. | `house/elevator.js` | music-21 |
| Every release hangs its own cover, and a window wider than the tower shows the city on both sides. | `Cover.astro`, `house/city.js`, `city.css` | music-19 |
| Through the opened door the recording comes up in a second and a bit; one chosen by hand is at once at full volume. | `music-footer.js` | music-20 |
| None of Us Heard It asks for no sound before Play, and a song opened by its address plays whole while the set waits. | `labs/none-of-us-heard-it/page.js` | music-22 |
| A song opened from the music page goes on in its page's own player at the same second, with no cassette; the page's link goes back to its room, where the song goes on from there. An `<audio>`, every set, Draw by Ear past its cover. | `public/joy/carry-on.js`, `aoCarryOn()` in each page | carry-1, carry-5, carry-8 |
| With no press in the tab the page stands at the second, the session is left as it was, and the page's play button goes on from there. | the same | carry-2 |
| Where the page's player is slow or makes its sound as it goes, the recording is heard at once and the player takes it over: records in a frame, After You, Normal Wear's video, the training run. | `data-bridge`, `carry-on-frame.js` | carry-3, carry-4, carry-9, carry-11 |
| Pages with several tapes open at the one that is on. An address that names another opens that one, and the song stays in the cassette. | `data-at` | carry-6, carry-7 |
| The Slipper Cup is joined part of the way through its broadcast. | `join()` in `slipper-cup.html` | carry-10 |
| Another song stays in the cassette until the page plays its own, which then takes its place. | `carry-on.js` `note()`, `tape.js` `aside()` | carry-12 |
| A page kept for Back goes on from where the song has got to since (the two events are sent by hand: Playwright keeps no pages). | `carry-on.js` `pageshow` | carry-13 |
| Every page the music page opens shows a link back to its room there, with nothing over it. | the pages | carry-14 |
| A finished selection of exactly that word (a long-press, a keyboard selection) opens the room | `selectionchange` with no pointer down | leaves-3 |

The scene specs pin `?tier=low`, which the scene supports for slow machines, so software WebGL never drops it to
its static rung mid-test.

## The prompt gallery (`gallery.spec.mjs`)

| Behaviour | Source | Test |
| --- | --- | --- |
| Reveal a zero-sized stage and start Fall School or Final Passage. The countdown advances without a page error. | `play/19/`, `play/21/` | gallery-19, gallery-21 |
| Reveal the same stage for The Moth Meridian. Begin and move the glass. Its image changes without a page error. | `play/20/` | gallery-20 |
| Without Web Audio the film plays and pauses, and the bath responds to a note. | `play/05/`, `play/23/` | gallery-quiet |

## The Christmas look (`season.spec.mjs`)

Every page built with `chrome/Head` (all but `/ai-landscape/`, which has its own document), while the build ships the
look (`src/lib/season.js` `seasonShips`: never with `src/data/season.js`'s switch `'off'`, and on `'auto'` not after
the last day). The page's clock is pinned (`page.clock.setFixedTime`) to the season's first day or the day after its last; a build
that ships none of it skips every row. On the switch `'preview'` the in-season rows ask with `?christmas=on`.

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| In season a page is marked (`data-season`) and links the card snow (`styles/season.css`), nothing on it runs an animation, no error | `Head`'s pre-paint script | season-1 |
| `?christmas=on` shows the look on any day and `?christmas=off` puts it away, each for the rest of the tab, over the date | the pre-paint script, `sessionStorage` | season-2 |
| The homepage builds its garden with the winter (`__homeScene.winter`), and with `?christmas=off` the garden as ever | `scripts/home/index.js` → `mount(winter)` | season-3 (skipped on the flat page) |
| Out of season, or on `'preview'` without `?christmas=on`, nothing of it loads: no mark, no stylesheet, no winter chunk | the pre-paint script | season-4 (skipped on `'on'`) |

## The Barbapapa guide (`strange-signals.spec.mjs`)

| Behaviour | Where | Test |
|---|---|---|
| A film page and the home page are there before `app.js`, and nothing moves when it takes over | `[data-painted]`, `scripts/tools/strange-signals-paint.mjs` | guide-1, guide-2 |
| `#archive` and every other address inside the guide opens its own view; a search reads the whole essays | `render()`, `row.search` | guide-2 |
| A game's page is fetched when it is opened | `cases.js`, `restoreExperiment` | guide-3 |

## The lore course (`lore.spec.mjs`)

| Behaviour | Where | Test |
|---|---|---|
| The tier filter holds from page to page; Back to a page the browser kept shows the filter chosen since | `localStorage['ilmet-tier']`, `pageshow` | lore-1 |

## Fold this page (`crane.spec.mjs`)

The sheet at the end of a listed post (`src/components/post/Crane.astro`, `src/scripts/crane/`). Every test answers
`POST /api/cranes` itself. Run on `desktop` alone so far: the box they were written on has no WebKit.

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| A listed post ends with the sheet; an unlisted post, the live notebook and a notes page do not | `isListed`, `isLive` | crane-1 |
| A press folds it (`ready`, `folding`, `folded`): one `POST {slug}`, the number and its link to `/cranes/#crane-<n>`, the crease pattern left behind, the canvas gone | `[data-crane]`, `.crane-press` `click` | crane-2 |
| Folding again, and again after a reload, sends nothing more and keeps the number | `localStorage['ao-cranes']` | crane-3 |
| A failed count (`503`) still folds; the note has no number and nothing is kept | `hang()` | crane-4 |
| Under reduced motion the finished crane is there at once (`still`), with no flight, counted once; it is whole even with half the sheet off the window | `matchMedia('(prefers-reduced-motion: reduce)')` | crane-5, crane-5b |
| Enter folds it, and the focus stays in the section during the fold and after it | `.crane-press` | crane-6 |
| In the homepage's reader it folds over the panel; going back to the ledger or closing the panel mid-fold takes the canvas away, and the crane still counts | `views/post.js` unmount | crane-7 |
| At 390 px nothing scrolls sideways at any frame, and what follows the sheet does not move as the note empties | `.crane-sky`, `.crane-note` | crane-8, crane-9 |
| A crane that can't be loaded (offline, or a deploy since) hides the sheet and leaves the page as it is | `optional()` in `scripts/lazy.js` | crane-10 |
| One reader and post is one crane even where nothing can be stored | `counted` in `scripts/crane/index.js` | crane-11 |

## The string of cranes (`cranes.spec.mjs`)

`/cranes/` (`src/components/cranes/CranesView.astro`, `src/scripts/cranes/`): every folded post hangs here. The fold
itself is `crane.spec.mjs`.

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| One `GET /api/cranes` a visit: the count, the string on the canvas, the posts listed under it with a link and a tally, no sideways scroll, no script error | `[data-cranes]`, `.is-up` | cranes-1 |
| The arrow keys step through the cranes (label and status line), Esc lets go, Enter opens the post | scene `keydown` | cranes-2 |
| `#crane-<n>` opens on that crane, "by you" when `localStorage['ao-cranes']` holds it, also when the answer is older than the fold | `hashchange`, `find()` | cranes-3 |
| An empty string offers the first fold; a failed answer says it can't be reached | `data-cranes` `bare`, `lost` | cranes-4 |
| Without WebGL 2 the count and the list stand alone | `.is-flat` | cranes-5 |
| Under reduced motion nothing moves by itself | `matchMedia('(prefers-reduced-motion: reduce)')` | cranes-6 |
| A crane on a finished string opens that string (`?of=`), with a link to the one being filled | `ask()`, `COPY.count` | cranes-7 |
| The whole label is the link, and a lost WebGL context comes back with the string | `.cranes-tag a::after`, `webglcontextrestored` | cranes-8 |

Not checked by a spec: a drag turns the string and lets it spin on, the pointer stirs the threads it passes, a mouse over
a crane or a tap on one shows its label (`pointermove`, `pointerup`), the loop stops while the scene is off screen.

## The leaves room (`leaves.spec.mjs`)

`/leaves/` (`src/pages/leaves/index.astro`, `src/scripts/leaves/`): a cup of tea, one leaf per listed entry, that settles
to read the next entry's number. Reached only by its door on the homepage (rows leaves-1 to leaves-3 above).

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| The room renders (a 9 by 9 sample of the canvas varies), is `noindex`, is in neither `/sitemap.xml` nor `/stats-pages.txt`, asks nothing of another origin and leaves storage and cookies as they were | `meta[name=ao-secret]`, `stats-pages.mjs` | leaves-4 |
| `__leaves.skip()` brews to rest: phase `rest`, the loop stopped, the slip and the text alternative read the next entry | `window.__leaves` | leaves-5 |
| Day and night: the canvas's corner is the mode's own ground | `html[data-mode]`, `palette.js` `watch` | leaves-6 |
| Under reduced motion the room is the finished still life at once: the slip within a second, no loop | `matchMedia('(prefers-reduced-motion: reduce)')` `change` | leaves-7 |
| A hover (mouse) or a tap on a leaf names its entry on a paper label | canvas `pointermove` `pointerdown` `pointerup` `pointercancel` `pointerleave`, `touchmove` while stirring | leaves-8 |
| Esc and the "Leave the cup" pill go back home (Back when the homepage sent the guest), with nothing of the door left on it | window `keydown`, `.lv-leave` `click`, the door's `pageshow` | leaves-9 |
| No sideways scroll; both pills at least 44 px tall; the Sound pill toggles `aria-pressed` | `.lv-sound` `click` | leaves-10 |

Not checked by a spec (a tool for the eye, not a contract): dragging round the cup and the Left and Right keys stir,
Space or a tap sips sooner, the offscreen list's Up and Down light a leaf (`.lv-list` `focus` `blur` `keydown`), the
sound (WebAudio, only after a gesture), the tab hidden pauses the loop (`visibilitychange`), a resize re-lays the room.

## Homepage overlay (`overlay.spec.mjs`)

| Behaviour | Spec |
|---|---|
| A card grows into the ledger, with no document load | overlay-1 |
| A row opens its post in the panel, with no document load; `enhance(root)` makes its pictures open the viewer; Esc closes the viewer and leaves the panel open; the fetched page's note for agents is not mounted | overlay-2 |
| Post A, post B, back to A, on to C: every `ao-*` is defined each time; the model renders, the game reloads, the demo responds | overlay-3 |
| A lost chunk (the first the post's view module asks for) still ends on a working post: `mountView`'s `lazy()` opens the real page | overlay-4 |
| A lost post component chunk in the panel opens the post's real page at once, with no reload first: `mountView` hands the view its fallback, which `enhance()` passes on | overlay-4b |
| A link to another post inside a post stays in the panel | overlay-5 |
| Esc closes to the scene, Back reopens the post, Forward closes it | overlay-6 |
| Back to the ledger (`data-close-reader`) and back to the tea house (`data-panel-home`) | overlay-7 |
| Closing the panel stops what plays in it (`ao-stop`): every video of a synced `<ao-compare>` plays; Esc's `ao-stop` has paused each one while it is still in the panel (a listener in the same dispatch reads `paused` and `isConnected`: the browser pauses a removed video by itself, so a check after the drop alone would pass without `ao-stop`); each stays stopped once the panel has dropped its copy (read through handles) | overlay-8 |
| Esc while a synced set is still starting (told to play, its files held until the panel has closed): `ao-stop` pauses every video while still in the panel, and none starts when the bytes arrive, in the dropped copy or in the page | overlay-8b |
| A post the panel can't fetch opens as its real page | overlay-9 |
| A deep link to a post is its real page, components working | overlay-10 |
| The ledger's copy button puts the feed's address on the clipboard | overlay-11 (desktop: clipboard permissions are Chromium's in Playwright) |
| A view is fetched on intent only: nothing on idle, the page on the pointer going down, once | overlay-12 |
| The homepage asks for no picture of a view it isn't showing | overlay-13 |
| Courses brings its own stylesheets with its page (no trip of their own), put before the homepage's, and they apply | overlay-14 |
| Opening and closing every view (and a post) leaves the homepage's body and card colours as they were | overlay-15 |
| A page from another build (`ao-build`) opens as the real page | overlay-16 |
| Back, or "← LEDGER", from a post finds the ledger filtered (`?topic=`, even one set after it was mounted) and scrolled as it was left | overlay-17 |
| A search result (`?hl=&hs=#heading`) opens in the panel with its passage marked, in view | overlay-18 |
| A post's notes open in the panel | overlay-19 |
| The scene draws nothing while the panel covers it, and draws again once it closes | overlay-20 |
| A project's own page ("Start the course", `data-no-fly`) leaves at once from the panel, with no flight | overlay-21 |
| Ask works again in a ledger mounted afresh: its Turnstile widget goes into the box on screen | overlay-22 |
| A view opened just after scrolling a post opens at its top: the post keeps its place only in its own history entry | overlay-23 |
| No view brings a second copy of the site's rules: the homepage carries site.css and views.css, so opening the ledger, projects, about, now and a post adopts no stylesheet | overlay-24 |
| A view in the panel has the colours it has on its own page, by day and by night, and its focused search box looks the same | overlay-25 |
| While the panel is up the day/night switch sits in its header, clear of the card's corner and the nav, and still switches; it goes back on close | overlay-26 |
| On a phone the panel's footer is two short lines (under a tenth of the window), every link kept: exactly the feed, the tea room and every elsewhere | overlay-27 (phone) |
| The panel is a modal for the keyboard: a card's link opened with Enter puts focus in the panel (a dialog, `aria-modal`), the scene and its rail are inert, PageDown scrolls it and Tab stays in it; Esc gives focus back to that link, the scene no longer inert, and putting it back fetches nothing | overlay-28 |

## Pages (`ledger.spec.mjs`, `pages.spec.mjs`)

| Behaviour | Spec |
|---|---|
| The ledger lists every listed post once, newest first, each under the month it was filed in | ledger-1 |
| The hover card opens on pointing (verdict, id), closes on leaving and Escape | ledger-2 (desktop) |
| Keyboard focus opens it; its picture loads | ledger-3 (desktop) |
| A phone never gets one | ledger-4 (phone) |
| A post link inside a post opens it, with the title | ledger-5 (desktop) |
| The copy button on `/ledger` puts the feed's address on the clipboard (`bindFeedCopy`) | ledger-6 (desktop) |
| On a phone a row's title is one line and its summary at most two | ledger-7 (phone) |
| Each chip shows as many rows as it counts and hides empty months; All shows every row | ledger-8 |
| `?topic=video` opens filtered; a chip keeps the rest of the query string; the lit chip again clears it | ledger-9 |
| A chip row that wraps balances its lines, never one chip alone on the last (`text-wrap: balance`) | ledger-14 |
| Start here: the five `START_HERE` posts in order, each with icon, title and stamp | ledger-10 |
| A row's stamp opens its short version in place, with no request | ledger-11 |
| A card with no still shows the post's icon | ledger-12 (desktop) |
| A post link on `/stats` opens its card (`stats.astro` imports `cards/hover.js`) | ledger-13 (desktop) |
| RSS: one item per listed post, guid = the post URL | pages-1 |
| `/version.json`'s shape | pages-2 |
| The first Space, Page Down, End or arrow scrolls a panel page (`#panel-scroll`) before anything was clicked (`scripts/keys.js`); a key typed in a field stays there | pages-12 (desktop) |
| `/stats` draws the snapshot (`/api/stats` 200) | pages-3 |
| `/stats` says the numbers aren't connected (503) | pages-4 |
| The doorway's sort counts each pile up as its dots land, every frame, in its own text node: over the whole sort (watched from the page's first script, since the sort can start as the page loads) the pile buttons never have a node replaced (listen-5), and their figures change | pages-6 |
| A range change rolls the lede's figures (`tweenNumber`, every frame for 450 ms) in their own text nodes: watched from before the range is picked to the roll's end, the provenance buttons around them never have a node replaced (listen-5), and the figures change | pages-7 |
| A link to a heading lands on it, and a search result's passage is in view, though the components above it draw after the load event (`scripts/views/post.js`) | pages-5 |
| `/now` shows the newest snapshot of `src/content/now/`, lit in the nav; its History links every snapshot by date, newest first; each `/now/<date>/` shows that snapshot, marks its own row unlinked and points back to `/now` | pages-8 |
| The note for agents (`chrome/AgentNote.astro`) on `/`, `/ledger/` and a post: an HTML comment first in `<body>` and one `.ao-agent`, `aria-hidden`, at most 1×1 px, nothing focusable in it, never hidden by `display` or `visibility`, outside every `[data-panel-view]`, article and search body; the overlay never mounts a fetched page's (overlay-2) | pages-9 |
| `/llms.txt` names every listed post's Markdown twin (the live notebook by its page); a post's head links its `.md` twin and `/llms.txt`, and the twin is that post | pages-10 |
| Every script a post and the ledger run up front is named in the page's head (`scripts/build/page-scripts.mjs`); hovering a link fetches nothing, pressing it fetches the page the click opens (`scripts/ahead.js`) | pages-11 (the press: desktop) |
| A page drawn ahead or kept for Back opens in the day/night mode chosen on another page meanwhile, its switch's `aria-pressed` with it; a page in view keeps its own (`scripts/mode.js`) | pages-13 |

## The post page (`post.spec.mjs`)

| Behaviour | Spec |
|---|---|
| The short version is the post's card in `previews.json` (verdict, takeaway, points), at `#short`; no preview, no box | post-1 (desktop: built files) |
| Read next: three listed posts, never the post itself; older and newer follow the ledger's order; no series threads | post-2 (desktop: built files) |
| A long post's contents list is open and sticky beside the text at 1440 px, marking the heading read; a closed `<details>` above the text on a phone; a short post has none | post-3 |
| `?hl=` opens the folded `<details>` holding the term and marks it; a `#target` inside a closed `<details>` opens it (`scripts/post/details.js`) | post-4 |
| The header: the 96/256 icon, `AO-### · date · N min`, topic and project chips linking to the ledger's filters; the byline on an AI agent's pages (`voice`: Claude's, Astra's) only, naming that agent; who made the post (its `credits`), on the post and never on its notes page | post-5 (desktop: built files) |
| An unlisted post: noindex, no share card, no short version, its topic glyph, only listed posts in Read next | post-6 |
| Every listed post shares an absolute `/og/<slug>.jpg?v=` card, 1200×630 JPEG under 150 KB, as `og:type article` | post-7 (desktop: built files) |
| RSS categories are the topic label, then the project labels | post-8 (desktop: built files) |
| A wide picture in `<ao-compare>` holds its ratio before it loads, so the page doesn't jump | post-9 |
| A post's pictures come as wide as their slot needs (`srcset`), and a video below the opening gets its poster and its preload as the reader comes within a screen of it (`_core/later.js`) | post-14 |
| Reload, and Back with and without the page cache, put `#panel-scroll` back where the reader was, on a long post with components | post-10 |
| In a post with demos the reader's place is the block at the top of the panel, so Reload, Back and a `#heading` are right again once the demos above have grown | post-15 |
| The notes page is the post view without the short version, Read next or older/newer; its way back is the short version | post-11 |
| Every fenced code block in a post or notes page gets a Copy button beside it (not in the `<pre>`, not in a component) that puts the code on the clipboard (`scripts/post/copy.js`) | post-12 (Chromium) |
| `<ao-slider>`, `<ao-compare>` and `<ao-shots>` take the place they end up with before their scripts arrive (`--ao-cols` and `--ao-aspect` from the build, `scripting: enabled` rules in their style.css); a slider's two pictures are both fetched and shown before its script, and stack if none comes in ten seconds | post-13 (desktop) |

## Search and Ask RAG Goobie (`search.spec.mjs`)

`/api/*` answers come from `fixtures/api.json` (search-200 was recorded from `wrangler dev`, the answers of ask-200 and
ask-notes from Goobie's prompt against DeepSeek; no `related` list names AO-073, so no check waits on the live
notebook); Ask's answers are event streams (`sse`, `fixtures.mjs` `streamOf()`), and search-17 and -19 hold the stream
in the page to see it step by step. Turnstile is a stub that solves at once with the test response. Every spec that
clicks Ask waits for `[data-search][data-ready]` first (the box's module has mounted); search-29 and -30 click it before, on purpose.

| Behaviour | Spec |
|---|---|
| `/` focuses the box (inside it, `/` is a character); nothing of search loads before the first focus | search-1 |
| "gpu" draws the words half's first results within 150 ms of the index being ready (the best of three loads, Pagefind's files served from memory so the time is the code's, not the network's), the rest as their passages come, each linked to its heading with `?hl=&hs=` and marked | search-2 (`@timing`) |
| A row on screen never moves or changes once drawn: the words half's late passages and the meaning half only add rows at the end, as they come, with the 2nd page's passage slow, and with the 1st page's slow so the meaning half draws first. The third row's link, read with the pointer on it, keeps its box and is the element under the pointer once everything is in, and a click (a tap on the phone) opens it | search-26 |
| Words typing in are patched into the answer, never redrawn whole: a cite drawn stays the same link through every redraw and the final render, so one pressed while more words come (released where it is then: `text-wrap: pretty` can move it along its line) is clicked | search-27 |
| The answer's final render keeps the paragraph the words typed into in the page: a cite pressed as the `answer` event comes is never taken out of the page (a MutationObserver on the body sees no removal of it) and is the same, connected link after the fine print, summary and posts go in after the paragraph; the step list above it goes at once, as without a press (search-17), and a click on the cite then counts | search-28 |
| The Pagefind index holds exactly the listed posts and their notes, each a `/ledger/` page that exists | search-3 |
| No unlisted post can be found by its title | search-4 |
| A result opens its post with the sentence marked, open inside its `<details>`, in view in `#panel-scroll` (the frame unscrolled); a click clears it | search-5 |
| The meaning half joins once typing stops (one call), with no `/api/session` request and no Turnstile | search-6 |
| A failed meaning call leaves the words half and says nothing | search-7 |
| Ask RAG Goobie: no Turnstile before Ask opens; `GET /api/session`, then Turnstile, then one mint; the button is disabled and Goobie thinks while a question is out (the first is held until the test lets it go), and a second Enter sends nothing; the answer is text; its `[n]` count posts (every cite of one post reads `[1]`, a run of them shows once), each link goes to its own passage and works; related rows; one session for the next question | search-8 |
| `{ ask: false }` hides the switch and says RAG Goobie is resting, with no Turnstile | search-9 |
| `resting` and `busy` show their line over the closest posts, in place of the steps and of any words already streamed (busy's fixture streams some first) | search-10 |
| A search still answering when Ask opens draws nothing in Ask, and the meaning half is never asked | search-11 |
| A Turnstile challenge left unsolved (`timeout-callback`) says so and frees the button | search-12 |
| A cite of a notes passage (`kind: 'notes'`) links to `/ledger/<slug>/notes/#<anchor>` and opens it with the words marked; a post passage links to the post | search-13 |
| Opening Ask keeps the box's words, focused and selected: Enter asks them, typing replaces them | search-14 |
| Aaron's two answers of 2026-11-01 (`fixtures/answers.mjs`): cites numbered by post with no gaps (1, 2, 3), a run of cites (spaces between too) showing each post once; no `title` tooltip, an `aria-label` "Source n: post, passage"; on a desktop each cite's card is its post's with a line naming its passage (heading, the opening, the full making-of for a notes cite, which gets a card), moving between two cites of one post leaves its loop playing, and a related row's card has no line | search-15 |
| On a phone each `[n]` is a 44 px tap target (an invisible absolute box under `pointer: coarse`) that never covers another cite's number; cites closer than that (a run, one above another) share the room between them; the answer's lines and its cites don't move; a tap under a number opens its passage. On a desktop the target is the cite's own box | search-16 |
| The steps show as the stream comes, in order, each ticked when the next arrives (start, plan with topic labels, found, read with titles from previews.json, write), with a status line; then the answer (cites as in search-15), the fine print (no "How RAG Goobie works" link before that post is listed) and the summary line; `aria-busy` clears | search-17 |
| A cached answer is one event: the answer and "Answered before, from the answer cache · 0.1 s" | search-18 |
| Words typing in are cited as they come (no raw `[n.s]` ever), and the final paragraph is the answer event's render | search-19 |
| The empty Ask box's placeholder steps every 4 s (`page.clock`) from a random example through the list in order, the default line included, and loops; typing stops it, emptying the box starts it again, Search brings back "Search the ledger"; the `aria-label` never changes | search-20 |
| Under reduced motion the Ask box shows the first example and never changes it | search-21 |
| The "Ask RAG Goobie" button shows no card while the how-it-works post isn't in `previews.json`; once it is, hovering shows its card with the line "How RAG Goobie works", leaving closes it and keyboard focus opens it; a phone gets none | search-22 |
| Words typed before the box's module has run (its chunk held) are searched once it mounts | search-23 |
| A tap on Ask before the box's module has run (its chunk held) changes nothing on screen, then opens Ask once it mounts (pressed, its placeholder, one `GET /api/session`); Ask then Search leaves Search pressed with no session and no Turnstile | search-29, search-30 |
| The line under the box says how many posts RAG Goobie reads, in Ask only | search-24 |
| On a 360 px Android phone (Chromium) a cite that ends a line flush makes no sideways scroll (its 44 px box stays inside the panel's padding) | search-25 (desktop project, Android profile) |

## Ask by voice (`voice.spec.mjs`)

`/api/ask/hear` answers from `fixtures/api.json` (`hear-200`, `hear-empty`, `hear-429`); the desktop project launches
Chromium with a fake microphone (`--use-fake-ui-for-media-stream --use-fake-device-for-media-stream`), so the
recording specs run on desktop only (WebKit has no fake device).

| Behaviour | Spec |
|---|---|
| The microphone is hidden in Search and shows once Ask opens with `voice: true`; `hear.js` loads only on its first press; recording it is `aria-pressed`, labelled "Stop recording", counts the seconds and shows the line that the audio is thrown away; a second press sends one `POST /api/ask/hear` (`audio/webm`, the Ask token, the recording) and the text heard goes in the box and is asked through one `POST /api/ask` with it as `q`; back in Search the microphone goes | voice-1 (desktop) |
| A recording stops on its own at 30 s (`page.clock`) and is sent | voice-2 (desktop) |
| An empty transcript says "RAG Goobie didn’t catch that" and a `429` says it is busy; nothing is asked and the microphone works again | voice-3 (desktop) |
| No microphone where the browser has no `MediaRecorder` | voice-4 |
| `{ voice: false }` leaves Ask typed only, with no microphone | voice-5 |

Ask against the real Worker runs under `npx wrangler dev` in the eval (docs/ASK.md, "The eval"): the real Worker,
a real mint with the test secret and real DeepSeek answers, never from the e2e suite.

## The hover card's size (`cards.spec.mjs`)

Ask streams Aaron's two answers (`fixtures/answers.mjs`) on a kept session, so no Turnstile loads.

| Behaviour | Spec |
|---|---|
| At 1366×657 and 1024×600, by day and by night, every card opened from a RAG Goobie cite (with its "RAG Goobie cites:" line), a related row under the answer and the ledger's rows at the top, middle and foot of the window is inside the window whole, shows all of its words (`scrollHeight <= clientHeight`: `place()` measures the content, not the box `max-height` caps) and keeps clear of the link's words, stepping down a size only where it has to | cards-1 (desktop) |
| At 1440×900 the cites' and related rows' cards are full size, and every card shows whole, a row reached as a scroll begins included | cards-2 (desktop) |
| A card whose link leaves the page while it is open (the next answer replacing the one it was in) closes at the pointer's next move | cards-3 (desktop) |

## The projects page (`projects.spec.mjs`)

| Behaviour | Spec |
|---|---|
| Every card (`src/content/projects/*.yaml`) is in its section once, the jump row's counts are the section sizes, a jump link scrolls to its section, stopped entries are lines with no picture | projects-1 |
| Highlights: the reel is `preload="none"` and loads nothing until played, then plays inline (WebKit on a phone too); four highlighted cards; the 15-second cut is linked | projects-2 |
| Every Play and Download card has a needs line; every private card has its ribbon and links only to this site | projects-3 |
| Every card picture and icon loads, and none moves the page when it arrives late | projects-4 |
| A card's post link opens its hover card | projects-5 (desktop) |
| In the homepage overlay the projects view has the same cards in the same sections, and a post link opens in the reader with no document load | projects-6 |

## The tea room (`tea.spec.mjs`)

`/tea/`, the whole site on one chaptered page (`src/pages/tea/`, `src/components/tea/`, `src/scripts/tea/rail.js`).
Every expectation comes from the build or the source (the ledger page, the content files' frontmatter,
`src/data/tea.js`), so the rows hold while posts land on main; chapters are reached by their anchors, so they hold
once the 3D hero pins the top.

| Behaviour | Spec |
|---|---|
| The page loads with every chapter of `CHAPTERS`, in order, each with its word, lede and numeral, and the hero's contents and the rail list them all with the same numerals | tea-1 |
| Its post links are exactly the ledger's listed posts; each sits once under its topic with its AO id; the topic pills, group counts, the counter line ("N posts · N projects · N courses") and "Open the ledger" carry the real counts; Start here is `START_HERE` in order; every listed post's notes page is linked and no other, from each card and index row of a post that has one | tea-2 |
| Projects (each section's cards, in order), courses, the newest Now snapshot and About (its lede and prose, all of `/about/` but its title) show what `/projects/`, `/courses/`, `/now/` and `/about/` show | tea-3 |
| Every internal link and picture resolves: page anchors are ids on the page, every other address answers 200, an anchor on another page is an id there | tea-4 |
| No draft or unlisted post anywhere: no slug in the HTML; no title and no AO id of its own in the page's text or any attribute, outside Now's and About's own words (the main site's, tea-3) | tea-5 |
| Canonical, robots and the sitemap follow the shipped `TEA_SEO` through `teaSeo()` (`'pending'`: self canonical, no robots tag, not in the sitemap); never a feed item, no `data-pagefind-body`, and semantic search and Ask hold only the listed posts and their notes; og:url says what the canonical says, and no share card (`/og/page/tea.jpg` 404), `og:image`, `twitter:card` or JSON-LD block names the page | tea-6 |
| The panel footer's "Tea room" link and the homepage gate's button reach `/tea/`; the gate's `data-no-fly` leaves at once (the scene doesn't hold the click to fly) | tea-7 |
| The hero, the rail and the footer lead back to `/`; the footer carries every `NAV` link | tea-8 |
| The rail marks the chapter being read (`aria-current`), none over the hero; a rail link or strip pill takes the reader to its chapter; a chapter reached by its anchor shows its opener (the one-time fade was set off, or never waited, and ends fully shown; no frame of it is timed) | tea-9 |
| With JavaScript off every chapter shows, nothing waits to fade in, every link shows on a wide window, and on a phone every address is on a link that shows; the day/night switch, which needs its script, isn't shown, nor does the phone's strip keep room for it (its pills run to its end) | tea-10 |
| Day or night chosen on a panel page is what `/tea/` opens in, and the reverse (the shared `scene-mode`) | tea-11 |
| The first Tab is the skip link, in view; it takes the keyboard past the hero and the rail into the first chapter; no positive tabindex | tea-12 |
| No console error, no sideways scroll at 1440 and 390 wide by day and by night (at the top and at every chapter), every picture loads | tea-13 |
| Under 1024 px the strip keeps the chapter being read in view: at every chapter, going down and back up, its pill sits whole inside the strip and clear of its fading end; Tab from "Main site" brings each pill in turn whole into view, clear of the fade, with room for its focus ring; with reduced motion (the strip moves at once) and without (it glides; WebKit starts the glide up to about 0.7 s late, so the pass waits for the pill to arrive and stay) | tea-14 (desktop at 390 wide, and phone) |
| One `h1`, the hero's title, first; each chapter's word an `h2` and the first heading in it; About's sections (`AboutView level={2} title={false}`) at `h3` with no title of their own; no heading skips a level | tea-15 |
| The hero lab `/tea-lab/` is gone (removed 2026-11-13; it answers 404); the sitemap, the feed, the hover cards' list, search, Ask and read-aloud never name it, and no page links it (`/tea/`, the 404 page, every page of the sitemap) | tea-16 |
| An address with a chapter (`/tea/#projects`) lands on it at once: every frame from the first has the window at the top or at the chapter, never between (phone WebKit glides there while the page loads and, the page busy, stops part way); the first link followed on the page glides to its chapter | tea-17 |

## The tea room being rebuilt (`tea-next.spec.mjs`, `tea-engine.spec.mjs`, `tea/<id>.spec.mjs`)

`/labs/tea-room/engine/` until the swap (the address is one constant in `tests/e2e/tea/base.mjs`). Every expectation comes from the
picks (`src/data/tea-picks.json`), the registry and `COPY.room`. The live notebook only warns.

| Behaviour | Spec |
|---|---|
| The sections are the picks' chapters in order, each with its anchor (the `dom` id), its `h2` and one statement; the hero slip, the bookmark and the tab list the same, with the same numerals | tea-next-1 |
| Each chapter shows exactly its shelves' posts, in order, and a topic its one closing link; no other post link on the page | tea-next-2 |
| Courses: the two courses, their names and links | tea-next-3 |
| Every internal link and picture resolves (the live notebook only warns) | tea-next-4 |
| No draft or unlisted post anywhere: no slug in the HTML, no title or id of its own in the page's text or any attribute (decoded), outside Now's and About's words | tea-next-5 |
| The index marks the chapter whose section holds the scroll position | tea-next-9 |
| Without JavaScript the page is book mode: every chapter, word, still and link shows, no stage | tea-next-10 |
| One `h1`; each chapter's first heading its `h2`; the first Tab is the skip link; nine Tab stops in the frame with a ring | tea-next-12 |
| Under 1024 px the tab shows the current numeral and short name whole; its sheet lists every chapter in rows of 44 px or more and closes on a choice | tea-next-14 |
| `/labs/tea-room/engine/` says noindex; no sitemap, feed, index or other page names it | tea-next-16 |
| One link to `/` in the hero slip, in the index as shown, and in the footer, which carries the main nav | tea-next-8 |
| The planned places are the real ones: the screens are fully shut at every section's top from the third chapter on | tea-next-24 |
| An address with a chapter lands on its opening frame in one step (screens open, its word in view); `#ledger` lands on the first topic | tea-next-17 |
| No console message, no sideways scroll, every picture in reach decoded, at every chapter's opening frame and every half screen | tea-next-13 |
| Head and tail: each chapter's paper begins 1.2 vh in (1.0 after the hero) and ends 0.6 vh before its end (1.6 when last); the screens are shut when the footer comes in | tea-next-18 |
| No layout shift from load to settled and through a scripted scroll | tea-next-19 |
| Reduced motion: book mode, nothing running or playing, two frames 700 ms apart identical at six places | tea-next-20 |
| Save-Data: book mode, no request for a loop, a film, three or a model | tea-next-21 |
| The closed index (the bookmark, under 1024 px the tab) covers no text at any chapter's rest places | tea-next-22 |
| A jump to a chapter far off shows its room at once (its inlined preview) while its plates are held, never the night ground, never a broken picture | tea-next-25 |
| A picture that fails to load is never a broken box, and its scene comes back when the network does | tea-next-26 |
| A window fetches only its own composition's pictures, the scene on screen first, and the other after a turn | tea-next-27 |
| Book mode fetches no picture only the stage draws | tea-next-28 |
| On a slow network the first paint is a picture and nothing shifts from load to settled | tea-next-29 |
| One button: an embed shows one paper button and nothing of the thing before a press; a game mounts with none of its own and brings no post hover card; a machine opens in a sheet, the wheel over its paper or its machine never scrolls the page, and Esc closes it | tea-next-30 (two tests) |
| One thing plays: a film pauses a running game; with `?still=1` no video plays (loops: added with the first loop) | tea-next-31 |
| Weight: the top of the page fetches only 2.9's list; the bytes printed | tea-next-32 |
| 3D stays lazy: no `three`, GLTFLoader or `.glb` at load, live, reduced motion, Save-Data, no WebGL | tea-next-33 |
| Not the frame before, per chapter (waits while the chapter is a stub; `TEA_DIFFER_STUBS=1` runs it on stubs) | tea-next-34 |
| The footer's computed styles equal `/tea/`'s (until the swap) | tea-next-23 |
| Purity: the frame at a place is the same loaded directly, flicked to from the top and from the bottom (scrollTo) and turned to with the wheel, in state read back from the page and in pixels (under 0.1% apart), at 1440x900, 760 wide, 390x844 and on the phone; also at the door, before and after every screens change, and the house closing | tea-engine: purity |
| No frame is nearly all dark, no band is dark and flat, no dark flat area is over 0.49 of the frame, and on a phone no more than a fifth of the lower 40% is dark and flat, paper or none, at 240 places (200 on a phone); the floors measured on looks A and B (`scripts/tools/tea/sweep.mjs`, `docs/TEA_ROOM.md`) | tea-engine: the empty-frame sweep |
| At every half screen the page is no wider than the window, and `html` and `body` never set overflow | tea-engine: nothing scrolls sideways |

Each chapter's own rows are in its own file:
- `hero`: [tests/e2e/inventory/tea-hero.md](inventory/tea-hero.md)
- `start`: [tests/e2e/inventory/tea-start.md](inventory/tea-start.md)
- `tv`: [tests/e2e/inventory/tea-tv.md](inventory/tea-tv.md)
- `film`: [tests/e2e/inventory/tea-film.md](inventory/tea-film.md)
- `games`: [tests/e2e/inventory/tea-games.md](inventory/tea-games.md)
- `art`: [tests/e2e/inventory/tea-art.md](inventory/tea-art.md)
- `3d`: [tests/e2e/inventory/tea-3d.md](inventory/tea-3d.md)
- `agents`: [tests/e2e/inventory/tea-agents.md](inventory/tea-agents.md)
- `learning`: [tests/e2e/inventory/tea-learning.md](inventory/tea-learning.md)
- `site`: [tests/e2e/inventory/tea-site.md](inventory/tea-site.md)
- `projects`: [tests/e2e/inventory/tea-projects.md](inventory/tea-projects.md)
- `courses`: [tests/e2e/inventory/tea-courses.md](inventory/tea-courses.md)
- `now`: [tests/e2e/inventory/tea-now.md](inventory/tea-now.md)
- `about`: [tests/e2e/inventory/tea-about.md](inventory/tea-about.md)

## Read-aloud (`read-aloud.spec.mjs`)

Recordings are fixtures the spec makes from the build's `/read/<slug>.json` (silent audio in byte ranges, a word
every 200 ms), so nothing waits for the Worker's key.

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| Listen opens karaoke mode and plays this version's recording; the word read is marked at 1x and 2x; the speed button steps 1x, 1.25x, 1.5x, 2x, each setting `playbackRate`; pause and close | `[data-read-aloud]` click (`listen.js`), `.ra-bar` buttons, `CSS.highlights` `ao-read` | read-1 |
| A click on a word mid-paragraph starts there within a second, within 0.3 s of the word, in its part | article `click` → `caretPositionFromPoint` / `caretRangeFromPoint` | read-2 (`@timing`) |
| A click on a word while the recording's first part is still loading reads and marks from there, and the bar says it plays | `recorded.js` `play()` superseded by a later one | read-2b |
| A reader closed while its recording loads plays nothing when it arrives: no part fetched, nothing on the lock screen | `index.js` `loading` | read-2c |
| With no recording of this version the browser voice reads, block by block: its word boundaries mark the word, the speed sets `rate`, a click starts the next utterance at that word | `speechSynthesis` (a stand-in voice in Chromium) | read-3 |
| The real browser voice reads and pauses | `speechSynthesis` (WebKit) | read-3b (phone) |
| A video starting pauses the reading, the reading starting pauses the video, and `ao-stop` stops it | claim, the bar's `aoPause`, `ao-stop` | read-4 |
| The lock screen names the reading; its play resumes it and pauses a playing video, as the bar's does; closing the reader clears it | `navigator.mediaSession` (`recorded.js`), claim | read-4b |
| In the homepage's reader (the panel mounts `views/post.js`) Listen works, and closing the panel stops it | `ao-stop`, the view's unmount | read-5 |
| `/read/index.json` and `/read/<slug>.json` are the recorded posts', never the live notebook's or an unlisted post's, with the page's `data-read-hash`; a version not recorded answers `200 { ready: false }` | the build, `worker/media/serve.js` | read-6 |
| A post never recorded (unlisted, a live notebook) has no `data-read-hash`: Listen reads in the browser's voice, with no choice of voice, no word of a recording and no `/read/` request | `listen.js`, `bar.js` | read-7 |
| Every tap that reads plays inside itself, as iOS and strict Android autoplay need: Listen speaks a silent utterance and plays the one `<audio>` before its import and fetch, and that element alone then reads the recording; a word, the bar's play, a change of voice and the speed start the recording or the voice within the tap | `listen.js` `unlock()`, `index.js` `play()`, `HTMLMediaElement.play` / `speechSynthesis.speak` (stand-ins that mark the tap) | read-8 |
| The bar is drawn again on every play, pause and next part; the speed button only when the speed changes, so its content is never touched as the reading moves to its next part or pauses (listen-5), and its own click still steps it | `bar.js` `show()` | read-9 |

## The tea room's hero (`tea-hero.spec.mjs`)

The 3D hero at the top of `/tea/` (`src/components/tea/hero/`, `src/scripts/tea/hero/`, `docs/TEA_HERO.md`). Both
projects have WebGL (desktop Chromium, phone WebKit), so the scene runs in both; on a box with a software GPU every
frame is a long task, so a test that checks layout holds the scene's loop through its own hook first, and tests wait
for `data-hero-settled` (the hero will change no layout by itself any more) before they act.

| Behaviour | Spec |
|---|---|
| With reduced motion the poster stays and none of the 3D (its chunk, three, the loader, the manifest, models, picture layers) is fetched | tea-hero-1 |
| Without WebGL the same | tea-hero-2 (desktop: a Chromium flag) |
| Nothing of the 3D is fetched before first paint; where the scene runs its files do come, after it | tea-hero-3 |
| Where WebGL runs the scene mounts, pins and draws with no console error, and what sticks stays at the top mid-scroll | tea-hero-4 |
| On a phone the day/night switch is on screen and on top through the static and the pinned hero, works, and is the only one; landed on the first chapter, the strip is already stuck at the top with the switch inside it | tea-hero-5 (phone) |
| The title box's skip link takes the keyboard past the pinned hero to the chapters | tea-hero-6 |
| Every chapter link in the title box lands on its chapter at its scroll margin | tea-hero-7 |
| The title box holds within 1 px of its static place on every frame while the scene takes over | tea-hero-8 |
| A scene that arrives late moves nothing on screen: with the box still on screen it waits; with the reader on the first chapter it pins with the chapter left where it is | tea-hero-9 |
| Arriving at `/tea/#projects` lands on the chapter, and the scene, ready only once the page has left the top for it, pins without moving the reader off it | tea-hero-10 |
| The day/night switch pressed while the models load is the mode the scene comes up in, its pictures included | tea-hero-11 |
| A lost WebGL context shows the poster until it is back, then the scene with its light made again | tea-hero-12 |
| Reduced motion turned on while the scene runs puts the poster back, the page where it was, and frees every geometry and picture the scene put on the GPU | tea-hero-13 |
| With the scene up the switch fetches no poster under the canvas | tea-hero-14 |
| The poster and the scene take the same shape of frame, a square window included | tea-hero-15 |
| A missing manifest or model keeps the poster and the hero one screen, with no page error | tea-hero-16 |
| Save-Data and a small device keep the poster and fetch none of the 3D | tea-hero-17 |
| A reload inside the scene comes back to the same place in it; a new visit starts at the top | tea-hero-18 |
| The stage is one screen on every path, and the hero's foot fades into the page (static always, with the scene only as the pin lets go) | tea-hero-19 |
| The title box is the same box static and over the scene: no backdrop blur, an opaque card by day | tea-hero-20 |
| The box docks only where it leaves most of the frame to the scene (1024x768 flows, 1366x768 docks with the lens shift scaled) | tea-hero-21 (desktop) |
| On a portrait screen the box waits low and the scene (the tea house and the TV) stands clear above it, the scene keeps the portrait frame's full height, the pinned section is three screens as on every screen, and the camera's move plays over 0.8 of a screen of scroll at least after the box has gone | tea-hero-22 |
| A chapter link tapped in the last moments before the scene pins lands on its chapter, from a chapter (the pin no longer cuts the jump short) and from the top (nor lands it two screens early) | tea-hero-23 |
| Every part the manifest names (the nodes its tracks and idle waves move, the nodes lights and glows hang from, each prop's parent and each material override's node) is in the loaded models: the runtime would skip a missing one without a word | tea-hero-24 |
| Leaving the page while the scene loads (a reload as the manifest arrives, and as the models do) leaves no console error: once the page is being left the scene starts no load and reports none it loses | tea-hero-25 |
| One actor in place of another, on `/tea/` with the shipped manifest (its own followers and whole-actor `visible` and `opacity` tracks left out) plus a follower and a second actor made of its first actor's model, served in its place, so it holds whatever the cast is: down the scroll to 0.8 and back, the follower rides its leader's root and scale, an opacity dissolve (with `fade`) and a visible cut show and hide each actor as keyed, the dissolved-out actor comes back, and nothing reaches the console | tea-hero-26 |
| The shipped scene on the page: the cast is the TV alone, no actor is hidden at the top or follows another, every actor is drawn, and down the scroll and back (0 to 1 in tenths, a step either side of any cut) neither the number of point lights drawn nor the number of pictures on the GPU ever changes | tea-hero-27 |
| A beforeunload that does not lead to leaving (a mailto link fires it in some browsers) while the models load costs nothing: the scene comes up, nothing logged (the scene stops its loads on pagehide only, so the page stays eligible for the back/forward cache) | tea-hero-28 |
| Under 1024 px no line of the title box (skip link, statement, counter, chapter numerals) runs under the fixed day/night switch's column as the box scrolls up under it: on a phone, static or over the scene, with the counter on one line, and at 561, 600 and 640 px wide | tea-hero-29 |
| The page's own mailto link clicked while the models load costs nothing: Chromium sends a beforeunload and the scene loads on; WebKit cancels the loads in flight, which the scene tries again, and comes up with nothing logged | tea-hero-30 |

## The AI landscape, 10 November 2026 (`ai-landscape.spec.mjs`)

Pinned to `/ai-landscape/2026-11-10/` and its sources page: a document of its own (`src/components/ai-landscape/<date>/`,
`src/scripts/ai-landscape/<date>/`). The scene is pinned to `?tier=low` (no stepping down under software WebGL) and
read through `window.__landscape`. The walks draw the 3D at a pixel ratio of 0.5: what they measure is HTML.

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| Every page and sources page answers 200 with no console error, page error or `ai-landscape:` warning (a section that crashed or did not load), carries `ao-build` and none of the site's chrome, and nothing it fetches (each section's module and art included) comes from another origin; a 3D row checks that the scene really mounted | `<meta name="ao-build">`, the page's own `<head>`, `console.warn('ai-landscape: ...')` | landscape-1 |
| `/ai-landscape/` is the newest snapshot; each dated page shows its own date and marks itself among the editions; only an older snapshot links to the newest as Newest, and only the newest shows the empty slot for the next, first; no strip repeats the shelf; each has its 1200×630 share card; with `LISTED` off every page says noindex and neither the sitemap nor the projects page names it, with it on the sitemap lists them all | `data-snapshot`, `data-dated`, `.ail-shelf`, `#ail-editions`, `SNAPSHOTS`, `LISTED` | landscape-2 |
| WebGL draws: frames rise and the canvas is not one flat colour | `window.__landscape.frames` | landscape-3 |
| Scrolling moves the story forward and back (the wheel; a scroll on a phone), and the camera moves only because of it (`?reduced`: no idle sway) | the story clock (native scroll), `progress`, `section` | landscape-4 |
| The pointer turns the camera, and it comes back with the pointer | window `pointermove` → the camera rig's orbit | landscape-5 (desktop: a phone has no pointer) |
| Without WebGL every section reads as text: its heading, its words, each world's picture and nine floors | `hasWebGL()` → `toText()` | landscape-6 (desktop: a Chromium flag) |
| The skip link, first on the page, switches to the same text version, also after the 3D has run through three worlds: no inline style or 3D section height is left, and a resize keeps the text layout | `[data-ail-text]` `click` → `toText()`, window `resize` | landscape-6b |
| Reduced motion: the page scrolls natively, the story arrives unlagged, nothing moves by itself, and no position shows an empty screen | `prefers-reduced-motion` | landscape-7 |
| Nothing runs off the side of the screen, in any section, 3D or text: the page's width, and every visible piece of the lit stage inside the window; no control that takes focus at an opacity under 0.1; nothing of another section under nine points of the window; a lid mark wholly shown or gone; no type under 12 px (14 for a fact, sentence, paragraph or list row); draw calls at most 130 (120 in a world) | `.ail-stage.is-on`, `access.css`, `inert`, `renderer.info.render.calls` | landscape-8 |
| The five companies are reachable by keyboard (the minimap's columns land on each world), and every link answers: an address of the site 200 with its fragment there, a hash an element of the page | document `click` on `a[href^="#"]`, `hashchange` | landscape-9 |
| Never more than 60 words on screen at first depth (80 on a board, `data-board`), at every beat of a walk through the page; a world's nine floors whole from 0.95 to 1.6 screens | SPEC 2.0, PLAN 2.6, D06 | landscape-10 |
| Every string on the page (text, `alt`, `aria-label`, `title`, the 3D page's own words) is found in the snapshot's view model or copy file; a picture's description in its world config; every line-up cell and world floor stands under the company and layer the view puts it | `data/view.js`, `data/copy.js`, `worlds/*.js` `alt` | landscape-11 |
| One frame loop, however often the tab is hidden and shown (a hidden tab holds the frame it was asked for) | `visibilitychange`, `pageshow` → `wake()` | landscape-12 |
| The skip link pressed before the scene's chunk arrives gives the whole text version; the scene that arrives later is dropped; a hash lands on its heading | `toText()`, the scene load's number (`mounts`) | landscape-13 |
| A resize keeps the place in the story; a window under 540 px tall (a phone turned sideways, 200 percent zoom) reads the text version at the reader's section and turns back into the 3D page there; crossing 899 px builds the scene again for the other layout, as a fresh load would | window `resize`, `matchMedia('(max-width: 899px)')` `change` | landscape-14 (the tablet and short-window parts on desktop) |
| A lost WebGL context keeps the reader in the same section, puts focus on its heading and tells the live region; without `?tier=` on software WebGL the watchdog (real frame times) gives up within 10 s | `webglcontextlost`, `core/quality.js` | landscape-15 (desktop) |
| Tab and Enter alone reach a control in every section (each stage ends with a "Next:" link that shows on focus), no Tab stop faded; a rail link puts focus on its section's heading, and a world's name with that focus is seen at once (it prints itself in ink where the scene draws no name); the top's accessibility tree has the hidden heading link to the text version | `.ail-next`, `focusHead()`, `inert` on unlit stages and beats, `worlds.js` `keyed`, `world.css` | landscape-16 (desktop: a phone has no Tab) |
| A section's or a signature's chunk lost to a deploy reloads the page once; with the reload spent a lost section turns the page to text at that section (best at's 22 rows), a lost signature drops its buttons with no unhandled rejection | `lazy()` in `core/dom.js` | landscape-17 (desktop) |
| A jump into a world leaves no other world's signature standing in it | `worlds.js` signature `userData.sig` | landscape-18 |
| A scroll alone steps the comparisons: nine floors in the line-up (and none changes by itself), his four guesses and the board in best at, nine blocks around the five, five companies in billing | the sections' `update(u)` | landscape-19 |
| A text version that starts in the two frames before a scene loads (a window dragged across 540 px and back) stays a text version: no scene arrives on it, no WebGL context is left alive, and the 3D page comes back whole; one frame that throws is dropped and the page still follows the scroll | `enter3D()`'s load number, `frame()`'s guard | landscape-20 |
| In a laptop's short window (1366 by 660, 1280 by 720) no word prints over a word, at every beat of a walk: the row stands under its words, the agents' switch stands clear of the table, a world's tabs are one row, a portrait waits where words are. On a small phone (375 by 667) the same, every floor of the line-up included: its sheet rises so the sentence and its note line stand clear of the five answers, and the board of best at ends under its title and scrolls in itself, its marks staying at its head | `scene/seat.js`, `agents.js` `data-desk`, `worlds.js` `data-row` and `avoid`; `compare.css` `--lu-sheet`, `board.css` (phone) | landscape-21 (the laptop: desktop, the small phone: phone) |
| The watchdog knows a display that hands out 30 frames a second from a slow machine: steady frames at the display's own pace keep the 3D page, slower ones step down and end in the text version; frames four times over the limit (0.7 s, software WebGL) take every step at once and read as text after two windows, while a 2 s stall then good frames keeps the 3D page and gets the whole leap back; a stall while loading is not a pace. The page's own watchdog knows the pace on every one of six loads, the fast ones from the cache too: the scene waits for twelve frames of the bare loop | `core/quality.js` `createWatchdog(rung, hooks, cadence)`, `index.js` `cadence()`, `paced()`, `debug.pace`, `debug.limit` | landscape-22 |
| A finger's targets: a touch tablet held sideways has no rail of dots and gets the 44 px company button with its five 44 px links; a row of the best-at board is one target as tall as its row | `chrome.css`, `access.css` under `(pointer: coarse)` | landscape-23 (the tablet: desktop) |
| A paper board stands right behind each stack (never in a gap) and ends above its lid plate. In the line-up the five rise with one sign each: the lit floor of that company as the page's data has it (glyph, state, parts), whole, under the words above and clear of every lid plate. A change of floor changes the signs, all nine at rest sends the boards down, and a window with no height for sign, plate, row and answers (1280 by 600) leaves them at rest. The screen shows the signs: each, drawn at a pixel ratio of 1 for one look, is more like the page's own drawing of its key (its sheet's canvas) than like the other floor's, and its glass is its own company's colour as drawn | `scene/set.js` `bays` (`up`, `tile`, `show`, `sheet`), `scene/sign.js`, `lineup.js` `lay()`; `compare.lineup.signs()`, `.tall`; a clip screenshot per sign, `grid()` | landscape-24 (the short window: desktop) |
| The lesson: nine house greys, light at the top and dark at the bottom, no hue; the paper number behind the stack is the read floor's own, as the page prints it; at the close two floors stand above the ground and seven under it, under the closing line. Links: one cord on the link being read, solid, three on one off or one and one as that link is documented, with no board behind it. Agents: the room is at dusk while the laptop is shut, the cloud floors keep their light, and it is lit again when the laptop opens | `grammar.js` (`__landscape.lesson`), `prims.cord` (`compare.links.cord()`), `studio.dusk`, `.ail-ag__switch` click | landscape-25 |
| A visitor who leaves while a chunk is still loading is let go: WebKit stops the page's loads when a navigation away begins, the import in flight fails, and no reload takes the visitor back to the page they were leaving (if the page is still there four seconds on, the import is tried again) | `core/dom.js` `lazy()`, window `beforeunload`, `pagehide` | landscape-26 |
| Around the five is a cabinet of nine drawers: a glyph on every front, the drawer being read pulled out toward the camera and the other eight in, and every drawer shut again when my stack takes the cabinet over. On the bench his own router and coding agent stand on the two largest blocks with their companies' figures on them, a solid cord joins him to his router and a cord with a bead his router to his coding agent, dashed as the pair is stamped; only the companies that lend him a piece stand behind, each behind what it lends. A swap takes the figure off a piece that is no longer his own, changes the lenders, and redraws the cord in the new stamp's dash or drops it where no pair is documented. Every name under the bench is whole and within a pointer's reach, at rest and after each swap, with the stamp the swap prints clear of the names and of both swaps (also in a laptop's short window: landscape-21). Enter on a swap swaps and leaves focus on it. A pointer or a finger that rests on a swap and presses once round every piece it offers lands on the swap every time, swaps nothing else and opens no card: the swap keeps its place whatever the length of the name beside it. The router floor is dark under one lamp that stands on the lit diagram, the words are paper on ink while it is, a pick moves the lamp, and the lamp board after it stands in daylight. Under reduced motion each is there with its section: the drawer out whole, the figures and both cords, the bead at rest at the coding agent, the lamp on its diagram. The screen shows both figures (a frame drawn without one differs where it stands) and the pool (the floor in front of the lit diagram is brighter than in front of the others) | `scene/bench.js` `createBase` (`CABINET`), `scene/cast.js`, `mystack.js` (`compare.mystack`: `cast()` with `at`, `cords()`, `lenders()`, `sizes()`, `official()`, `figure()`), `around.js` (`compare.around.drawers()`), `router.js` (`compare.router.lamp()`), `studio.glow.cap`, `.ail-ms__swap` click, Enter, and presses at one place; `mystack.js` `place()`, the pin by its right end and a phone's two bars | landscape-27 |
| The lamp desk lies on the floor in front of five whole stacks: twenty lamps, each column within 14 px of its stack, the desk beginning under the stacks' feet, its face ink where the screen is read (and pale floor there once it has left, before the camera moves on to billing). Billing's five stand at the same tank level with the same beads in every frame sampled, the cycle runs, and no tank stands over a floor. At 1280 by 560 neither section prints a word over a word and the five lid plates are whole or away together. The drawer being read holds its own paper object, out of the drawer, and none stands out at the hand-over; on the bench every thing the cabinet keeps a drawer for is its paper object and nothing else is. The far wall's picture is up. Google's framed portrait hangs whole where its text version shows one (desktop). Meta's wall carries its blank card, also while the room's name stands on it. Reduced motion: every tank half full with three beads, the open drawer's object out at once | `sections/agnostic.js` (`compare.desk()`, `compare.rail()`, `frameIn`, `bare`), `scene/seat.js`, `scene/objects.js`, `around.js` (`compare.around.things()`), `mystack.js` (`sizes().thing`), `scene/set.js` (`studio.plate()`), `scene/world.js` (`parts.portrait`, `portraitK`, `parts.sign`, `sign.keep`), `worlds/google.js`, `worlds/meta.js`, a 10 px screenshot clip (`tone`). Each new picture (the open drawer's object, every object on the bench, the far wall, Google's portrait, Meta's card) is drawn on the screen: one frame drawn with its mesh and one without differ at one of 225 points across it, by more than 25 (the objects, the portrait) or 8 (the far wall seen through the room's haze, the white card on a pale panel) (`drawnBy`, review round 4, T-1) | landscape-28 |
| The text version that follows the 3D page is the one a fresh load gives: after the five worlds, a line-up floor pressed, the laptop shut, a router picked and swaps in my stack, a short window (and in Chromium a lost context) leaves no attribute, state word or name behind, his quote stands and his router is his own. My stack built again after a swap and a far scroll stands the same figures on the same pieces as on the first visit | `core/markup.js` (`remember()`, `restore()`), `index.js` `stop3D()`, `mystack.js` `his` and `dispose()`. Outside `<main>` too: no lid mark image is left on the text version, and the 3D page built again lays one, not one more (`scene/row.js` `dispose()`, review round 4, G-1) | landscape-29 (the lost context: desktop) |
| A visit to my stack, billing or the line-up and back leaves nothing on the GPU: after a first visit, two more change neither the live WebGL buffers and vertex arrays nor three's geometries (`mystack.js` `lowGeo`, billing's bead pile, `scene/thread.js` tube; review round 4, L-1) | `sections/mystack.js`, `sections/agnostic.js`, `scene/thread.js` `dispose()` | landscape-30 (desktop) |
| A fact opens its proof card: the claim's sentence, date and source numbers come from `facts.json`, fetched once; a fact the page made (a price, a gap) says its own; Escape gives the focus back | `.ail-fact` `click`, Enter, Escape | landscape-31 |
| The card opens at once with the button's words when `facts.json` is not here yet, and fills when it comes; a hung request is let go after 5 s and tried once more; when nothing comes it says so and offers Try again | `.ail-fact` `click`, `[data-again]` `click` | landscape-32 |

## The AI landscape, 23 December 2026, and Visual essays (`ai-landscape-essay.spec.mjs`)

The visual essay at `/ai-landscape/` and `/ai-landscape/2026-12-23/`, its sources page, and the shelf at `/visual-essays/`.
The scene is pinned to `?tier=low` and read through `window.__landscape`. On a laptop run it with one worker.

| Behaviour | Listener or attribute | Spec |
|---|---|---|
| Every page answers 200 with a clean console, fetches nothing from another origin, and has its date, canonical address and 1200 by 630 share card | `Page.astro` | essay-1 |
| WebGL draws, and scrolling moves the story forward and back | the story clock (native scroll) | essay-2 |
| At seven window sizes, at every stop, every line stands whole in the window and none prints over another, and nothing pinned to the window sits inside something that moves | the words in the scene (`scene/ink.js`) and the phone's stages | essay-3 |
| Without WebGL, and from the skip link, every section reads whole as text | `hasWebGL()`, `[data-ail-text]` `click` → `toText()` | essay-4 |
| A window too short for the 3D page (a phone under 600 px, anything under 540 px) reads the text version | `tallEnough()` | essay-4b |
| Reduced motion: nothing moves by itself, and every stop still shows its words | `prefers-reduced-motion` | essay-5 |
| The guided scroll: a turn of the wheel, a flick with its long tail and a key each carry the reader one stop, and back | `core/guide.js` `wheel`, `keydown` | essay-6 (desktop) |
| What can be touched is a real button with a name, inside the window, and touching it breaks nothing | `core/touch.js`, `.ail-spot` `click` | essay-7 |
| Every link inside the site answers and every hash is on its page | `a[href]` | essay-8 |
| The rail reaches every part by key, and each takes the focus | document `click` on `a[href^="#"]` | essay-9 (desktop) |
| A lost WebGL context leaves the reader in the same section, as text | `webglcontextlost` | essay-10 (Chromium) |
| `/visual-essays/` lights its nav entry, shows each essay's picture and fits four widths; Open leads to the essay | `PanelPage`, `.es-open` | essay-11 |
| A wheel that keeps turning walks on, and Back, forward and a reload come back to the stop the reader was at | `core/guide.js` `gate()`, `index.js` `keep()`, `popstate` | essay-12 (desktop) |

## The live site (`live.spec.mjs`, `npm run e2e:live`)

GET and HEAD only: `/version.json` is a main build (live-1), every baseline path answers (live-2), media come from
R2 in byte ranges (live-3), `/api/stats` and `/api/reads` answer in their shapes (live-4), the homepage and a post
load without a script error (live-5), `/api/lantern` answers `302` to an https address that isn't this site,
`no-store`, compared and never printed (live-6).

## Broken on main (reported to Aaron)

Nothing in the suite is broken on main (home-4, the rail dots, was fixed by T3.2). A smaller quirk: after `ao-stop`
a running game's veil reads "Paused while something else plays." (the page-wide stop reaches the game through its
`aoPause` first), where "Paused." was meant. game-4 asserts only that it is paused.

## The test browsers' own quirks

- **A slow network on demand.** `E2E_MEDIA_DELAY=150-400 npm run e2e -- <specs>` holds every request for a media
  file on the live site 150-400 ms (`fixtures.mjs`; off when unset), so seeks and waits for data run long as on a
  phone. Under it, on `phone`, WebKit's player plays a clip paused mid-seek again as the seek ends: 318 such plays
  in 1,500 tries on 2026-11-02, nearly all within 10 ms of `seeked` (the latest 237 ms after it, 1.1 s after the
  pause), and none of 199 clips paused just after Play with no seek running. listen-2's flake was one of those,
  of the clip A/B left. It also plays a clip paused as a seek made while playing ends with no data yet to play
  (`readyState` 2): 3-5 ms after the pause, 5 of 30 Pauses pressed at a spectrogram seek's `seeked` (listen-1b
  makes that state certain). Not on by default: it slows every media spec.

- **Playwright's Linux WebKit never loops a video.** At the loop point a `loop` video goes back to 0 and stalls there
  (`readyState` 2, the clock stopped, `seeked` over and over), whatever the file: both 2x2 clips of
  `ai-rigging-vs-a-script`, served live or from a local server with byte ranges, on a bare page with none of the
  site's code, and a `testsrc` clip from ffmpeg (checked 2026-11-01). Chromium loops them, and so does WebKit when a
  script seeks back to 0 after `ended`. It is the engine's GStreamer backend, not the site (Safari plays through
  AVFoundation): on `phone`, a check that needs a clip running must not wait past its first pass.
