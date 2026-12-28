# The music page

`/music/` is one apartment building at two in the morning, cut open. Every release is a room. A new DJ set goes
on the top floor, and floors are counted from the street, so it never changes another one's number. Putting one further
down or moving one does: the `notes` name floors, so renumber those of every set above it. The order is Aaron's, not the
dates': None of Us Heard It went in under The Professional Audience. The top five get the full height, the rest a lower
ceiling, and the first set is the one the roof plays. The tea room's shelf has an order of its own
(`public/tea-room/collections.js`).

## Add a DJ set

1. Put the master at `public/media/music/<slug>.mp3` and make its own page under `public/labs/<slug>/`.
2. Add one line at the top of `sets` in `src/data/music.json`:

   ```json
   {"title":"Keep Warm","room":"kitchen","edition":"10 tracks","action":"Open the kitchen","page":"/labs/keep-warm/","audio":"/media/music/keep-warm.mp3","duration":1233,"art":"/labs/keep-warm/cover.webp","context":"Two or three sentences.","movements":[[0,"The Fridge Is in G"],[156.24,"Toast"]],"notes":[[172,"11F","We smelled the toast."]]}
   ```

   `movements` are `[second, name]`. They become the strip under the painting, the marks in the skyline and the clips
   heard through the wall. `notes` are `[second, who, text]`: a neighbour pushes one under the door at that second.
   Both can be left out, and so can `room` and `duration` (the press measures it). A long piece that is no DJ set
   says what it is in `kind`, which is then printed in place of "DJ set".
3. `npm run music:press`, then `npm run media:push`.
4. Add a twenty minute set to `sets` in `public/tea-room/collections.js` too: the tea room keeps its own shelf.
   `npm test` says so when one is missing.
5. Its page links back to its room and carries the song on (next section).
6. Commit.

`music:press` measures the recording and writes its skyline and clip starts (`src/data/music-pressed.json`), the levels
that move the lights (`public/music/levels/<slug>.bin`, 20 a second) and the short clips heard through the walls
(`public/media/music/walls/`, which `media:push` sends to R2 with the master). It also makes the small covers
(`public/music/art/`). Only new or changed releases are done: a new take under an old name counts as changed while its
master is on this machine, and `-- --only <part of its address> --again` does one over in any case. It needs `ffmpeg`. `npm test` says so when a release was not pressed.

A set with no `room` gets the empty flat with its cover on the wall, so it can go out before it has a painting.

A song is the same line in `singles` or `night`, without movements. Any number of them fills a floor. A song in
`tapes` has a `label` too, the word or two printed on the cassette, and one in `racer` has a `style` in place of `page`,
`art` and `context`. A film goes in `films`, which makes its page too, unless it is `standalone` and
brings its own.

## A song's own page

Every page `/music/` opens has a visible link that reads "← Music" and goes to its room: `/music/#<slug>` for a set,
`#songs`, `#night`, `#tapes`, `#music-box` or `#films` for the rest. A page that is also framed in a post hides it there.

The song goes on across the click, both ways, at the second it had reached. The music page keeps that place in this tab's
session, and `public/joy/carry-on.js` hands it to the page's own player and back; the cassette stays away meanwhile. Put
this in the page before its other scripts (`resume.js` included), with `data-song` exactly as `audio` is in `music.json`:

```html
<script src="/joy/carry-on.js" data-song="/media/music/<slug>.mp3"></script>
```

and once the page's player is ready:

```js
window.aoCarryOn?.({ audio });
```

That is all an `<audio>` needs. Give `seek`, `play`, `volume` and the rest beside it when the page has its own functions
for them. The top of `carry-on.js` lists them, and the attributes for older takes, several tapes on one page and
addresses that open on something else. A player that makes its sound as it goes, or a slow one, sets `data-bridge`: the
recording sounds by itself at once, and the page's player takes over when it is ready (`play/12`, the training run). One
in a sandboxed frame uses `carry-on-frame.js` (`records/sleeve.js`). Nothing is fetched unless a session says so.
A browser that wants a press first (Safari, on every new page) leaves the player standing at that second.

`tests/e2e/carry-on.spec.mjs` plays every kind of page both ways, takes the sets from `music.json`, and looks for the
link on every page the music page opens. A new set needs the selector of its `<audio>` in `SETS` there.

## Give it a painting

One wide picture, 21:9 (3:2 for a song's room), at least 2000 px wide. Then:

`npm run music:press -- --room <name> <picture.png>`

That writes every size the page asks for, the wall colour, and a depth map that bends the picture a little when the
reader's mouse moves (when Python has `onnxruntime`, `numpy` and `pillow`; without it the room stays still). A name is
small letters, numbers and dashes. Set `"room":"<name>"` on the release. Lamps need no work: warm bright paint glows by
itself. Then cut it into parts, below: that is what makes a room look deep.

Add an entry to `src/data/rooms.js` only for more: what to look at on a phone, what hops on the bass, a painted
clock or lamp the music drives (`src/scripts/house/props.js`) with its place and the painted part it is on, and the words
for people who can't see it.

The house style, so rooms belong to one building. References: the Keep Warm cover and an earlier room.

> One wide room of a cut-away apartment building at two in the morning, seen straight on like a dollhouse: flat back
> wall, a strip of floor along the bottom, a thin ceiling edge along the top, camera perfectly level, no perspective
> tilt. Use the references only for their illustration style: ink outlines, flat deep night colours, fine paper and
> riso grain, one warm light source. THE ROOM: … THE LEFT THIRD of the picture is almost empty: plain dark <colour>
> wall and quiet floor in shadow, nothing on it. No people, no animals, no lettering or numbers anywhere, no border.

Paint things big and near: a small thing far away can only slide, it has no sides to turn. The title stands on that empty third. When the painting's own empty part is narrower, give the room a smaller `--copy`
in `src/styles/house.css`.

## Cut it into parts

A picture bent by a depth map tears where a near thing ends, because nobody painted what is behind it. So a room is a
stack of cut-outs, each with its own depth, over a room that is painted behind all of them. Four steps:

1. **Paint what is behind.** Give the painting to an image editor (GPT Image on Higgsfield did these) and ask for the same
   picture without its front things, everything else unmoved; then the same again, until only the bare room is left. Save
   them as `<work dir>/<name>/0.png` (the painting), `1.png`, `2.png` and so on, all one size.
2. **Say what the parts are** in `scripts/music/relief/<name>.json`: for each step the things that are gone from the next
   picture, farthest first. `is` finds a thing (`find` in words, `on` and `off` as points, `box`, or `shape` by hand),
   `round` is how much it bulges, `z` how near it stands (0 the wall, 1 the front of the floor). Without `z` it stands
   where it touches the floor. `tickets.json` and `studio.json` show most of it.
3. **Cut.** On the laptop, under a GPU lease: `GPU=1 <ComfyUI's python> scripts/music/relief.py <work dir> <name>`. Look at
   `look.png`, the room leant all the way to each side: no torn edge, no second copy of a thing on the wall behind it. Change
   the JSON and run it again; without `GPU=1` it uses what the models said last time and takes seconds.
4. **Hang it:** `npm run music:press -- --room <name> <picture.png> --parts <work dir>/<name>`.

`src/scripts/house/light.js` draws the parts back to front as little meshes, and `LEAN` there is how far the room turns.

## The city beside the tower

On a window wider than the house the city stands on both sides (`src/scripts/house/city.js`, `src/styles/city.css`): a far
sky, the middle distance and two near streets, one screen tall, that rise past the window as the reader goes down, from
the roof to the street. They know nothing of floors, so a new set changes nothing. `scripts/music/city.mjs` makes the
files from the paintings, night and day.

## Staying in a room

The four corners in the player fill the window with the painting of the song that plays, down to the player
(`src/scripts/house/stay.js`). When the next set starts the window moves to its room, the screen stays awake, and Escape
leaves. It needs nothing from you: a room without a painting shows the empty flat. The Night Shift's windows are no
rooms, so when one of its songs comes up the page goes there instead.

## What it may cost

No audio is asked for before somebody presses something. Only paintings near the window load: the picture first (under
about 120 KB), then its parts (under about 170 KB). The city is about 500 KB, only on windows with room for it and only
after the page has loaded.
The windows, tickets and player show small covers. Covers and levels keep their names, so a browser may show
an old one for a day after it was made again (`public/_headers`); a painting's address ends in the `made` of
`room-art.json`, so a new one shows at once. The lights run at 30 frames a second only while music plays, and stop for reduced motion, save-data, software WebGL or
a machine that can't keep up. The still paintings are the whole page then.

The player's queue is the order of `music.json` (`src/lib/music/tracks.js`), and the tea room keeps its own copy of the
songs and sets (`docs/TEA_ROOM.md`).

## None of Us Heard It

Nothing of this set is written by hand but its page (`public/labs/none-of-us-heard-it/`: `index.html`, `page.css`, `page.js`,
`scenes.js`). `scripts/music/none-of-us-heard-it.mjs` brings the songs' texts, the seconds and the 34 scenes from the set's own
repo, and keeps this set's line in `music.json` and in the tea room in step. A scene's code goes into git, everything it loads
to R2 (docs/MEDIA.md). `scripts/music/none-of-us-heard-it-pictures.py` makes the cover, the share picture, the icon and the
room out of the scenes' stills. In the set's repo `python set/page/make.py [--sound]` runs both and presses the set.

Where the set leaves a stretch of a song out, or somebody skips inside a song, the picture seen last stays over the scene for
0.6 s and fades (`hold` in `scenes.js`). Steps of up to two seconds are loops of a beat or two and jump with the music. On a
phone a song shows its scene's still, cut so that the card's `focus` lies in the middle; when the still has words the edge
would cut off, `python set/page/phone.py NN SECOND` in the set's repo takes another second for phones only.
