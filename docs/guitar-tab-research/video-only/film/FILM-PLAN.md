# Film plan: "Tabs from a silent video"

The film at the top of a new post on aaronorelup.com about the video-only tab study (branch research/video-only,
docs/guitar-tab-research/video-only/RESULTS.md). It is the fourth film of a series (AO-110, AO-111, AO-112) and must
look like it belongs: same look, same narrator.

- 1920x1080, 30 fps, about 7 minutes, 9 chapters, narrated (narration is muxed in at assembly, NOT by you).
- Narration: `SCRIPT.md` (41 lines). Exact line times per chapter: `timing.json` (start/end in seconds from the start of
  the chapter; each chapter's `duration` and `frames` are exact). The narration track of each chapter is
  `vo/chNN.wav`: use it in Studio preview to time your beats if you like, but render the chapter **silent**.
- Viewer: a guy in his 20s-30s on X into AI who does not know this project. Every on-screen term must be plain.

## The series look (match it; reference frames: `ref/grid.png`, `ref/f_*.png`)

- Dark navy background (about #0e1322 to #121a2c) with a very faint square grid.
- Top left, small gold capitals with letter spacing: `CHAPTER N · TITLE · CONTEXT`, e.g. `CHAPTER 3 · THE SILENT
  VIDEO · RUNG ZERO, SIX SONGS`. Under it the heading in a warm yellow serif (about #f0c060), 44-56 px.
- Top right, small grey capitals: `TABS FROM A SILENT VIDEO`.
- Body text in a clean sans, off-white (#e8e6df) and muted grey-blue for secondary text.
- Cards: dark panels with a thin light border and soft radius; a "paper" card (cream #f3eee2, dark text, serif
  italic quotes) for Aaron's words and for song cards.
- Accent colours from the reference frames: gold/amber for highlights, a soft blue for one series, warm orange for
  another; small pill labels with a thin border for tags such as `COUNTS ONLY` or `HELD BACK`.
- Bottom left, one line of small monospace grey text naming where the numbers come from (e.g.
  `RESULTS.md section 2 · 23 windows · string right on pitch-right notes`). Never a key, a path to answer keys, or a
  note name.
- Motion: calm and readable. Elements arrive with short fades/slides (0.3-0.6 s) timed to the narration line that
  names them; numbers count up only when the line says them; nothing moves for decoration. Every number on screen
  stays readable for at least 2 seconds. Text minimum 26 px except the source line.
- Fonts: load them locally or from Google Fonts in a way the render can use offline-safe (check the HyperFrames
  contract); if unsure use a serif such as "Source Serif 4" / "Newsreader" and a sans such as "Inter", and a mono such
  as "JetBrains Mono".

## Hard rules (a QC agent checks every one)

1. **No answer key, ever.** Never show or imply a note name, string or fret of any answer key, and no tab of a real
   song (not the agents' tabs either: at L5 they are 98 % right, so they reveal the key). Use counts, scores and made-up
   illustrations. An illustration that shows notes/frets must be generic guitar fact (e.g. "the same pitch at three
   places": E4 on string 1 open, string 2 fret 5, string 3 fret 9) and must not be presented as a song's notes.
2. **No tab from the original videos.** Use only the masked crops listed below. Look at every frame range you use
   (extract frames with ffmpeg) and reject any with a visible tab, note name, caption or channel overlay.
3. **Footage only from these songs**, silent: Three Little Boats (boats), Steal My Girl (capo), Imagine (standard).
   Never Closer, September or "A soft collision of breath" footage, and no footage of the three new songs (paper cards
   only). Credits appear in chapter 9's end card (written there by the ch09 builder).
4. **Numbers only from SCRIPT.md / RESULTS.md**, and every number on screen must match what the narration says at that
   moment. If you want an extra number on screen, it must be in RESULTS.md, and you must name it in your report.
5. No em dashes, no semicolons, no exclamation marks, no emoji in on-screen text. Plain words.
6. Exact length: render exactly `frames` frames of 1920x1080 at 30 fps for your chapter.

## Assets (all local, read-only; copy what you use into your project)

| what | path (under /tmp/claude-0/s/835134185895/scratchpad/) | notes |
|---|---|---|
| masked silent clips | `clean/boats.mp4` (1920x1080, 67 s), `clean/capo.mp4` (1920x556, 228 s), `clean/standard.mp4` (1920x648, 177 s) | already masked (SANITIZE.md); still look before use |
| the same with the fret map drawn on | `cv/geom/grid/boats.mp4`, `cv/geom/grid/capo.mp4`, `cv/geom/grid/standard.mp4` | yellow fret numbers and string lines from the geometry agent |
| fret-map reference stills | `cv/geom/ref/*_ref.png` | nut, capo, wires and strings numbered |
| hand tracker (MediaPipe) | `cv/hands/<song>.json`: `{fps, W, H, frames:[{i, t, hands:[{label, score, pts:[[x,y,z] x21]}]}]}` in clip pixels | draw a skeleton or a box if you want |
| string-blur strips made by the agents (their own tool) | `attempts/V/standard/work/kymo_760_0.png` (six strings over time: each pluck is a jog in its line), `attempts/V/boats/work/vib_vis.png`, `attempts/V/boats/work/kymoY_a.png` | look at them first; no fret numbers from a key are in them |
| series reference frames | `film/ref/grid.png`, `film/ref/f_*.png` | the AO-112 film |

Do not open `sealed/`, `stash/`, `ho/stash/`, or any answer key, and do not fetch anything from R2.

## Chapters (line ids from SCRIPT.md; exact times in timing.json)

**ch01 The question (L01-L04).** 0-3 s: film title card "Tabs from a silent video" over slow, dimmed boats footage,
small subtitle "Can an AI read guitar tab from a video with no sound?". L01: a guitar video frame (capo footage) shrinks
into a frame, beside a short strip of generic tab lines labelled "tab: fret numbers on six lines, one per string"
(empty lines or generic digits clearly labelled as an example). L02: a fretboard diagram: one pitch lights up in three
places (generic example per rule 1), label "the same note, three places". L03-L04: cream paper card "What Aaron asked"
with his words, verbatim, quoted in serif italic:
"I want to try a bunch of methods of creating tablature from the video only, no audio no notes"
"start by giving it no information at all other than the video without audio and slowly spoon feed it more information"
"I want to know how much information we can get out of it and how useful that information is"
signed "Aaron, 2026-12-08".

**ch02 A ladder of seven rungs (L05-L10).** A vertical ladder, rungs L0 at the bottom to L6 at the top, each rung
appearing as its line names it: L0 silent video · L1 tuning and capo · L2 fret map · L3 note starts (from the audio) ·
L4 notes per start · L5 pitch of every note · L6 every audio tool. Icons simple (video frame, tuning pegs, grid,
ticks on a timeline, small count, note head, stack). L09: six song tiles (boats, capo, standard as footage
thumbnails; Closer, September, A soft collision of breath as plain cards marked COUNTS ONLY), "20 s each", "one Opus
5.5 agent per song". L10: an envelope seals each answer before the next rung; a stamp "BLIND: no answer key in reach";
"keys read only by the scoring code".

**ch03 The silent video (L11-L16).** Capo or standard footage on one side. Stat cards as the lines name them: "about 4 in 10 notes caught at the right moment" and "about half of what they
marked was not a real note" (L11), "string right 70 in 100", "fret right 54 in 100", "fret within 2: 82 in 100"
(L12, on the notes they timed right). L13: the string-blur strip (kymo image), label "their own idea: hold the neck still, watch each string blur".
L14: big "21" with caption "tab score: time, string and fret all at once, minus missed and made-up notes", and a
smaller line "fewer than 1 real note in 5 fully right". L15: a timeline with the true note
starts (ticks) and the video's notes all shifted 0.12 s early (illustrative positions, not a real song's notes); slide
them right by 0.12 s: score 0 becomes 36. L16: two small hand icons: "resting" vs "pressing", label "look alike".

**ch04 Adding the audio (L17-L20).** A bar chart, the tab score (exact tab F1) by rung for the six songs (mean): L0 0.21, L1 0.25,
L2 0.25, L3 0.52, L4 0.53, L5 0.88, L6 0.88 (show as 21, 25, 25, 52, 53, 88, 88 out of 100). Bars grow as their lines
come: L1 and L2 at L17 (with a note "the agents drew their own fret map", optional small capo fret-map footage),
L3 at L18 with a second small metric "timing 44 → 92", L4 at L19, L5 and L6 at L20 with "only the string and fret
left to choose". Use "→" only as an arrow glyph between numbers.

**ch05 Choosing the string (L21-L27).** Three method cards, introduced one per line: 1 "Notes alone: least hand
movement" (L22, 80), 2 "Plus the hand's position: a hand tracker on the fret map" (L23, 88, "an agent draws the
map once per song, then no tokens"; show capo or standard
fret-map footage with the fretting hand marked, e.g. a box over the frets under the fingertips drawn from
cv/hands + the grid video), 3 "A vision agent watching the video" (L24, 98). Then L25: wrong-string counters 300 /
177 / 36 "of about 1,530 notes" (the 177 is the hand tracker's, show it quietly). L26: a tally "won 17 · tied 5 ·
lost 1 (by 0.001)" and a note "ties: passages near the nut, one sensible place per note". L27: a callout "Closer:
layout 33 to 67, agent 88 to 99 (string right, 3 windows)". From L21 on, a pill "only notes whose pitch the audio got right". Source line: "23 windows of 20 s · share of notes
on the right string, notes whose pitch is right". The shares are note-weighted: 80 / 88 / 98.

**ch06 Doubtful notes (L28-L30).** L28: a row of 100 small dots, 13 tinted "wrong in the audio's list" (an
illustration of 13 in 100, not real positions). L29: 30 flags, 25 filled "really wrong", 5 hollow; label "25 of 30 flags right", then "but caught fewer than half
of the wrong notes (25 of 58)".
L30: four rows: "string slaps, one song: 13 of 13 found", "string slaps, the other songs: 4 of 16", "thumps on the
guitar body: 0 of 31", "hammer-ons and pull-offs: 7 of 18".

**ch07 Three new songs (L31-L35).** L31: three cream song cards, "Rise · Gareth Evans", "Footprints · Evan
Handyside", "Hurt · AcousticTrench", with a stamp "HELD BACK UNTIL THE METHODS WERE FROZEN"; "each method ran
once". L32: three small warning cards: "Rise: fret map one string too high", "Hurt: handheld camera, new tracker",
"Folder names gave away the titles", label "written down before any score". L33: "the big steps were the same": a mini
ladder chart for the new songs: L0 15, L3 51, L5 94 (optionally next to the dev values 21, 52, 88). L34: three bars 90 / 93 / 99 (layout /
hand tracker / vision agent, share of notes on the right string) and a counter "wrong strings 56 → 5 (of about 537)". L35: per-song row: Footprints
100/100/100; Rise: "52 of the layout's 56 wrong strings", agent 2; Hurt: hand tracker drops (whole song 99 → 94),
agent 97-100 per window.

**ch08 Checking the numbers (L36-L37).** Three rounds as three columns: "round 1: 358 numbers, two checkers with their
own code", "round 2: the new songs and 17 extra windows", "round 3: the final string measure, 99 of 99 agree". L37:
"4 faults in the scoring code found and fixed · everything scored again · no conclusion changed".

**ch09 For the app (L38-L41), then credits.** L38 first: a small line "9 songs · 20 s at a time". Three cards: "Silent video alone: a poor tab (tab score 21)",
"With the audio's notes: the best of three ways to choose the string (98 to 99 in 100); its doubt flags are usually
right (25 of 30) but catch fewer than half", "Cost: about 0.25 M tokens per 20 s" and then L41 "Next: send the agent only the passages that leave the first few frets". After
L41, an end card (about 7 s): "Tabs from a silent video" and the credits, small and clear:
- Steal My Girl and Imagine: fingerstyle arrangements, tabs and performances by Gareth Evans (goliathguitartutorials.com), via the Internet Archive.
- Three Little Boats (Manx traditional), arranged by James Franklin, played by Pete Lumb, Culture Vannin, via Wikimedia Commons, CC BY 3.0.
- Closer: Gareth Evans. Wake Me Up When September Ends and A soft collision of breath: Evan Handyside (intellimusica.com). Rise: Gareth Evans. Footprints: Evan Handyside. Hurt: AcousticTrench (acoustictrench.com). Counts only.
- Made by a team of Claude Opus 5.5 agents. Narration: ElevenLabs.

## Delivery per chapter

- Project at `film/chapters/chNN/` (one HyperFrames project per chapter).
- `film/out/chNN.mp4`: silent, 1920x1080, 30 fps, exactly `frames` frames.
- `film/out/chNN_snap_*.png`: 3-5 stills at the moments that matter most (each with the second it was taken at).
- `film/chapters/chNN/REPORT.md`: what is on screen at each line, every number shown and its source, every footage
  range used (song, start-end seconds), anything you could not do.
