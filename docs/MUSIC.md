# The music page

`/music/` is one apartment building at two in the morning, cut open. Every release is a room. A new DJ set goes
on the top floor, and floors are counted from the street, so it never changes another one's number. Moving a set does:
the `notes` name floors, so renumber them.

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
5. Commit.

`music:press` measures the recording and writes its skyline and clip starts (`src/data/music-pressed.json`), the levels
that move the lights (`public/music/levels/<slug>.bin`, 20 a second) and the short clips heard through the walls
(`public/media/music/walls/`, which `media:push` sends to R2 with the master). It also makes the small covers
(`public/music/art/`). Only new or changed releases are done: a new take under an old name counts as changed while its
master is on this machine, and `-- --only <part of its address> --again` does one over in any case. It needs `ffmpeg`. `npm test` says so when a release was not pressed.

A set with no `room` gets the empty flat with its cover on the wall, so it can go out before it has a painting.

A song is the same line in `singles`, `night` or `gallery`, without movements. Any number of them fills a floor. A song in
`tapes` has a `label` too, the word or two printed on the cassette, and one in `racer` has a `style` in place of `page`,
`art` and `context`. A film goes in `films`, which makes its page too, unless it is `standalone` and
brings its own.

## Give it a painting

One wide picture, 21:9 (3:2 for a song's room), at least 2000 px wide. Then:

`npm run music:press -- --room <name> <picture.png>`

That writes every size the page asks for, the wall colour, and a depth map for the lean (when Python has `onnxruntime`,
`numpy` and `pillow`; without it the room does not lean). A name is small letters, numbers and dashes. Set
`"room":"<name>"` on the release. Lamps need no work: warm
bright paint glows by itself.

Add an entry to `src/data/rooms.js` only for more: what to look at on a phone, what hops on the bass, a painted
clock or lamp the music drives (`src/scripts/house/props.js`) with its place and how near it is, and the words for people who can't see it.

The house style, so rooms belong to one building. References: the Keep Warm cover and an earlier room.

> One wide room of a cut-away apartment building at two in the morning, seen straight on like a dollhouse: flat back
> wall, a strip of floor along the bottom, a thin ceiling edge along the top, camera perfectly level, no perspective
> tilt. Use the references only for their illustration style: ink outlines, flat deep night colours, fine paper and
> riso grain, one warm light source. THE ROOM: … THE LEFT THIRD of the picture is almost empty: plain dark <colour>
> wall and quiet floor in shadow, nothing on it. No people, no animals, no lettering or numbers anywhere, no border.

The title stands on that empty third. When the painting's own empty part is narrower, give the room a smaller `--copy`
in `src/styles/house.css`.

## Staying in a room

The four corners in the player fill the window with the painting of the song that plays, down to the player
(`src/scripts/house/stay.js`). When the next set starts the window moves to its room, the screen stays awake, and Escape
leaves. It needs nothing from you: a room without a painting shows the empty flat. The Night Shift's windows are no
rooms, so when one of its songs comes up the page goes there instead.

## What it may cost

No audio is asked for before somebody presses something. Only paintings near the window load, each under about 120 KB.
The windows, tickets and player show small covers. Paintings, covers and levels keep their names, so a browser may show
an old one for a day after it was made again (`public/_headers`). The lights run at 30 frames a second only while music plays, and stop for reduced motion, save-data, software WebGL or
a machine that can't keep up. The still paintings are the whole page then.

The player's queue is the order of `music.json` (`src/lib/music/tracks.js`), and the tea room keeps its own copy of the
songs and sets (`docs/TEA_ROOM.md`).
