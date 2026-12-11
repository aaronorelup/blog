---
id: "AO-117"
title: "What the video adds when an AI writes a guitar tab"
summary: "Claude agents watched guitar videos with the sound off, then got one more clue at each step up to the audio's notes. Does watching help pick each note's string?"
date: 2026-12-09
topic: "agents"
project: []
draft: true
credits:
  owner: "Aaron"
  worker: "Opus 5.5 fleet"
  orchestrator: "Opus 5.5 xhigh"
  cost: 583
preview:
  verdict: "The video picks the string"
  takeaway: "Watching the video, the agent put 98 notes in 100 on the right string. A program working from the audio's pitches alone got 80, and 88 with a hand tracker."
  points:
    - "The picture alone scored 21 out of 100 for exactly right notes. The audio's note starts took it to 52, pitches to 88."
    - "On three new songs, run once at the end, the agent got 99 and the program 90. The tracker hurt it on handheld video."
    - "34 of the 40 notes it flagged as doubtful were wrong, but it flagged under half the wrong notes and no body thumps."
  image: "/media/previews/guitar-tab-silent-video.webp"
  loop: "/media/previews/guitar-tab-silent-video.mp4"
  alt: "Three ways to choose the string side by side: notes alone 80, with a hand tracker 88, a vision agent watching the video 98 in 100 on the right string"
---

<ao-shots>
<video controls playsinline preload="metadata" width="1920" height="1080" aria-label="Tabs from a silent video" poster="/media/guitar-tab-silent-video/film/poster.webp" src="/media/guitar-tab-silent-video/film/guitar-tab-silent-video.mp4"><track kind="captions" srclang="en" label="English" src="/media/guitar-tab-silent-video/film/captions.vtt"></video>
<ol>
<li data-t="0:00"><img src="/media/guitar-tab-silent-video/film/chapters/01.webp" alt="A fretting hand on a steel-string guitar neck, Steal My Girl, silent, under the heading From a guitar video to tab" loading="lazy">The question</li>
<li data-t="0:48.23"><img src="/media/guitar-tab-silent-video/film/chapters/02.webp" alt="The ladder of seven rungs, from the silent video at the bottom to every audio tool at the top" loading="lazy">A ladder of seven rungs</li>
<li data-t="1:47.23"><img src="/media/guitar-tab-silent-video/film/chapters/03.webp" alt="A strip of six string lines from Imagine over time, each pluck a small jog, the agents' own trick" loading="lazy">The silent video</li>
<li data-t="2:59.73"><img src="/media/guitar-tab-silent-video/film/chapters/04.webp" alt="Bars of the tab score at each rung: 21, 25, 25, 52, 53, 88 and 88 out of 100" loading="lazy">Adding the audio</li>
<li data-t="3:45.17"><img src="/media/guitar-tab-silent-video/film/chapters/05.webp" alt="Three ways to choose the string: notes alone 80, with a hand tracker 88, a vision agent 98 in 100 on the right string" loading="lazy">Choosing the string</li>
<li data-t="5:11.40"><img src="/media/guitar-tab-silent-video/film/chapters/06.webp" alt="Thirty flags, twenty-five of them on notes that really were wrong" loading="lazy">Doubtful notes</li>
<li data-t="5:55.47"><img src="/media/guitar-tab-silent-video/film/chapters/07.webp" alt="Three cream song cards, Rise, Footprints and Hurt, held back until the methods were frozen" loading="lazy">Three new songs</li>
<li data-t="7:09.77"><img src="/media/guitar-tab-silent-video/film/chapters/08.webp" alt="Three rounds of checks: 358 numbers, 17 more windows, and 99 of 99 agreeing" loading="lazy">Checking the numbers</li>
<li data-t="7:30.13"><img src="/media/guitar-tab-silent-video/film/chapters/09.webp" alt="Three closing cards: the silent video alone 21, the right string 98 to 99 in 100, and about 0.25 million tokens per 20 seconds" loading="lazy">For the app</li>
</ol>
<figcaption><b>Tabs from a silent video</b><span class="ao-meta">8:23 · seven steps from a silent guitar video to every audio tool, three ways to choose the string, three new songs · captions in the player · click a chapter to play from it</span></figcaption>
</ao-shots>

I'm building a web app that turns a video of someone playing fingerstyle guitar into tabs, guitar music written as the
fret to press on each string. Two earlier posts, [round 1](/ledger/guitar-notes-played/) and
[round 2](/ledger/guitar-notes-round-two/), were about getting the notes from the sound. This one asks what the picture adds.
**With the sound off, a Claude agent scored 21 out of 100. With the audio's pitches it reached 88.** The same note can
often be played on two or three strings, and there the video helped most. **Watching, the agent put 98 notes in 100 on
the right string. A program working from the pitches alone got 80.** On three new songs, run once at the end, it was 99
against 90.

The test is a ladder of seven steps, on six fingerstyle songs whose real tabs I have, timed to the recordings. At the
bottom an agent gets only the silent video, and each step up hands it one more clue: the tuning and the capo (a clamp
across the strings that raises every note), a grid of the frets, when each note starts in the audio, how many notes
start at each moment, their pitches, and last everything the audio tools from rounds 1 and 2 found. A note counts as
exactly right when it starts within a twentieth of a second of the real one, on the same string and fret. Every missed
or invented note lowers the score out of 100.

My agents also made the film at the top, 8 minutes 23 seconds long. It climbs the ladder step by step, puts the
three ways of choosing the string side by side, and ends on the three new songs, the checks and what it means for the
app.

## What came out

- **The silent video gives a rough tab.** It found about 4 notes in 10, and about half of what it marked wasn't a real
  note. On the ones it timed right it named the right string 70 times in 100 and the right fret 54. Its timing often
  ran early, by 0.03 to 0.14 seconds on six of the nine songs, probably because the finger moves before the string
  sounds.
- **Two clues from the audio did most of the work.** Knowing when each note starts lifted the score from 25 to 52, and
  the pitches lifted it to 88. The tuning, the capo and the fret grid had added 4.
- **The video helped most where the player goes up the neck.** The agent cut the program's wrong-string notes from 300
  to 36.
- **A hand tracker is the cheap middle ground.** This software finds the fingertips in every frame, and it lifted the
  program to 88. Beyond a fret grid an agent draws once per song, it uses no AI tokens, the word pieces a model reads
  and writes. It needs a steady, front-on view.
- **Its doubt flags are worth showing to a person.** A note it called doubtful was really wrong 34 times in 40, where
  the audio's lists had 4 to 22 wrong notes in 100. But it caught only 34 of the 76 wrong notes.
- **It mostly misses playing techniques**, like thumping the guitar's body or sounding a note with the fretting hand
  alone.
- **The agent is the expensive part**, about 0.2 to 0.3 million tokens for every 20 seconds of music.

## The ladder

<ao-bars max="100" unit="in 100">
<table><thead><tr><th>Step</th><th>Six songs</th><th>Three new songs</th></tr></thead>
<tbody>
<tr><td>The silent video</td><td>21</td><td>15</td></tr>
<tr><td>+ the tuning and capo</td><td>25</td><td>16</td></tr>
<tr><td>+ a fret grid</td><td>25</td><td>22</td></tr>
<tr><td>+ when each note starts</td><td>52</td><td>51</td></tr>
<tr><td>+ how many notes start</td><td>53</td><td>51</td></tr>
<tr><td>+ the pitches</td><td>88</td><td>94</td></tr>
<tr><td>+ all the audio tools</td><td>88</td><td>93</td></tr>
</tbody></table>
<figcaption><b>Score for exactly right notes, out of 100</b> The average of one 20-second stretch per song, one agent per song all the way up.</figcaption>
</ao-bars>

Each song got one Claude Opus 5.5 agent on a fixed 20-second stretch, the same agent from the bottom step to the top,
and each answer was sealed before the next clue arrived. It could cut, crop, zoom and compare frames with its own code,
but used no other AI model and no internet.

<details><summary>Every step, song by song, and the other measures</summary>

Score for exactly right notes, out of 100. In brackets, after the one time shift of the whole stretch that helped
most, when one helped. The score counts missed and invented notes together. As a plain share, 69 of the 417 real
notes were exactly right at the bottom step, 202 once the note starts came in, and 369 with the pitches.

| song | silent | + tuning | + grid | + starts | + counts | + pitches | + all |
|---|---|---|---|---|---|---|---|
| Three Little Boats | 26 (36) | 26 (36) | 26 (36) | 55 | 62 | 96 | 94 |
| Steal My Girl | 0 (36) | 0 (35) | 0 (35) | 50 | 44 | 91 | 91 |
| Closer | 5 (8) | 8 (10) | 11 (15) | 35 (36) | 41 | 82 | 81 |
| September | 42 (44) | 60 (62) | 60 (62) | 64 | 63 | 92 | 93 |
| Imagine | 16 (51) | 17 (54) | 19 (52) | 59 | 60 | 85 (86) | 85 (87) |
| A soft collision of breath | 34 (53) | 36 (55) | 36 (55) | 51 (60) | 51 (59) | 81 (88) | 80 (87) |

The six songs' averages for the other measures. Timing is a score out of 100 for the note starts alone. String, fret
and within two are shares of the notes it timed right.

| step | timing | string right | fret right | fret within 2 | pitch right |
|---|---|---|---|---|---|
| the silent video | 44 | 70 | 54 | 82 | 41 |
| + the tuning and capo | 44 | 74 | 57 | 84 | 48 |
| + a fret grid | 44 | 74 | 62 | 84 | 52 |
| + when each note starts | 92 | 86 | 67 | 90 | 61 |
| + how many notes start | 94 | 83 | 66 | 90 | 60 |
| + the pitches | 94 | 98 | 97 | 98 | 98 |
| + all the audio tools | 94 | 98 | 97 | 98 | 98 |

- The tuning and the capo helped by making chord shapes make musical sense. September went from 42 to 60.
- On the six songs the fret grid added almost nothing. Every agent had already built its own from the frets and the
  dots on the neck, within about a tenth of a fret of the one it was given. On the new songs it added 6, nearly all
  on Footprints.
- The steps, the methods and the scoring were written down before any attempt was scored, except the string measure,
  which was changed after the checks (see Checking the numbers).
- The answer keys are the arrangers' tabs timed to the recordings. None of the agents being tested saw them.
- How many notes start at each moment added nothing measurable.

</details>

## The silent video

The best way to read it was the agents' own idea. They held the neck still in the picture and watched each string blur
or get pushed sideways as it was plucked. On September the agent named the right string for every note it timed right,
and on Three Little Boats 91 times in 100. The one steady error was in time. On Steal My Girl every note came 0.12
seconds early and scored 0, and moving the whole stretch by that amount lifted it to 36.

<details><summary>The fret errors, and note starts from a hand tracker alone</summary>

- The fret mistakes weren't one fixed offset, like every fret read one too high, which would show up as one wrong
  amount far more often than the rest. Of 143 frets at the second step, 92 were right and no single wrong amount came
  up more than 15 times.
- Notes seen in the picture came 0.03 to 0.12 seconds early on four of the six songs. On Closer the best shift went
  the other way, by 0.24 seconds.
- Strings were often right and frets often not. A finger resting on a string looks a lot like one pressing it.
- The hand tracker, MediaPipe, finds the fingertips in every frame. Peaks of motion around the picking hand, moved 60
  ms later, found the note starts at about twice chance on a close-up camera and barely above it on a wide shot.
- Steal My Girl and Closer scored 49 on timing, where random starts, the same number of them, would score 30 and 29.
  Imagine scored 46 against 26. Three Little Boats scored 20, below the 23 of random starts.
- The agents did better on wide shots by watching the strings rather than the hand. On September their timing score
  from the silent video was 93.

</details>

## Choosing the string

Three methods got the audio's notes and chose a string and fret for each.

- **The program** places each note where the fretting hand moves least. It's what the app could do today without the
  video.
- **The program with the hand tracker** adds where the tracker puts the fretting hand on a map of the neck.
- **The agent** is Claude Opus 5.5 watching the video with every clue up to the pitches: the ladder's agent on its
  stretch, and a fresh agent on each of the others.

<ao-bars max="100" unit="in 100">
<table><thead><tr><th>Method</th><th>Six songs, 23 stretches</th><th>Three new songs, 9 stretches</th></tr></thead>
<tbody>
<tr><td>The program, from the pitches alone</td><td>80</td><td>90</td></tr>
<tr><td>The program with the hand tracker</td><td>88</td><td>93</td></tr>
<tr><td>The agent watching the video</td><td>98</td><td>99</td></tr>
</tbody></table>
<figcaption><b>Share of notes on the right string</b> All stretches' notes together, counted only on notes whose pitch the audio got right, so its mistakes don't count against the video.</figcaption>
</ao-bars>

The agent beat the program on 17 of the 23 stretches, tied on 5 and lost one by less than 0.1 in 100, one wrong-string
note each. The ties are passages in the first few frets, where every pitch has one sensible place. On Closer, played
high up the neck, the program got 33 to 67 in 100 per stretch and the agent 88 to 99.

[An earlier test](/ledger/guitar-tab-hand-reach/) placed notes using the frets the hand could reach. Its 70 in 100 on
Closer counted string and fret on every note of the whole song, a stricter measure than this one. The hand tracker
knows mostly the same thing. The agent also sees which string vibrates.

<details><summary>Why the hand tracker helps, and whole songs</summary>

- Averaged stretch by stretch instead of note by note, the share on the right string was 82 for the program, 89 with
  the tracker and 98 for the agent.
- A box from one fret below the fretting hand's lowest fingertip to four above held the real fret for 88 to 100 of
  every 100 fretted notes on every song. One fingertip landing on the exact string and fret was right only 48 to 74
  times in 100.
- Across the 23 stretches the average scores for exactly right notes were 74 for the program, 80 with the tracker and
  89 for the agent.
- The agent was run on stretches, not whole songs. Whole songs, out of 100:

| song | program, string right | with tracker, string right | program, exact | with tracker, exact |
|---|---|---|---|---|
| Three Little Boats | 100 | 100 | 94 | 94 |
| Steal My Girl | 80 | 88 | 75 | 83 |
| Closer | 51 | 72 | 45 | 64 |
| September | 74 | 80 | 72 | 77 |
| Imagine | 89 | 93 | 82 | 85 |
| A soft collision of breath | 98 | 98 | 83 | 83 |
| average | 82 | 88 | 75 | 81 |

</details>

## Doubtful notes and playing techniques

The agent's doubt flags were usually right, and caught under half the wrong notes. Many wrong notes in the audio's
list are percussive hits, a hand slapping the strings or thumping the body, that the audio tools hear as a pitch. The
video sees the hand hit the guitar. Asked to flag playing techniques too, the agent mostly missed them.

<details><summary>The flags, song by song</summary>

- Doubtful notes, six songs: 25 of 30 really wrong (83 in 100), where 13 in 100 of the audio's notes were wrong. Steal
  My Girl 6 of 7, Closer 7 of 9, Imagine 3 of 4, A soft collision of breath 7 of 7, Three Little Boats 2 of 2,
  September 0 of 1. New songs: 9 of 10, where 5 to 14 in 100 were wrong. The flags caught 25 of the 58 wrong notes on
  the six songs and 9 of 18 on the new ones.
- String slaps: all 13 found on Steal My Girl, but 4 of 11 on Imagine, 0 of 5 on Closer and 0 of 8 on Rise. All 6 of
  Imagine's percussion flags were real hits.
- Body thumps: 0 of 44 flagged, across all nine songs.
- Hammer-ons and pull-offs, notes sounded by the fretting hand alone, on the songs whose answer keys mark them: 7 of 18
  found, from 12 flags. On the new songs 0 of 8 hammer-ons, pull-offs and slides. The keys of three songs mark none,
  so the agents' 21 flags there can't be judged.
- Closer's 13 harmonics, bell-like notes from touching a string lightly, weren't flagged at the top step. One agent
  called them taps of the picking hand. Two fresh agents at the pitch step called them harmonics.
- Most wrong audio notes over whole songs sit on percussive hits: 47 of 74 on Steal My Girl, 43 of 50 on Imagine, 77
  of 145 on Closer.
- The hand tracker's picking-hand motion, added to how many audio tools agree on a note, sorted doubtful notes a
  little better on those three songs and worse on the three without percussion. From motion alone it found 7 to 15 in
  100 percussive hits, and hammer-ons and pull-offs no better than chance.

</details>

## Three new songs

Rise, Footprints and Hurt, the new songs from round 2, were run once after the methods were frozen on the six old ones
([the rules, frozen before the run](https://github.com/aaronorelup/blog/blob/831c2a52/docs/guitar-tab-research/video-only/FROZEN.md)).
The agent again beat or tied the program on every stretch, and had room to help much only on Rise, which moves up the
neck. Over the whole song the hand tracker lifted Rise by 16 notes in 100 on the right string and cost 5 on Hurt, which
is filmed handheld. Three things went wrong in the run and two agents got an extra sentence, each written down before
any score.

<details><summary>What went wrong, and the numbers</summary>

- The automatic fret grid put Rise's string lines one string too high. The agent on Rise spotted it at the grid step,
  and the grid's check frames confirmed it. The tracker method is reported as delivered and with the strings fixed.
- Because Hurt is handheld, the agent that makes the grid had to add a tracker that follows the picture's motion.
  Only 52 in 100 of Hurt's frames showed a usable fretting hand.
- The folder names carried the song titles. So did three of the six old songs' folders (Closer, September, Three
  Little Boats). Only the agent on Hurt wrote that knowing the title biased it, in its first chord reading. The later
  agents on Footprints and Hurt got neutral names.
- Two agents got one extra sentence: Rise's confirming its own grid finding, Hurt's asking it to read only what the
  video shows.
- From the silent video the agents scored 10, 30 and 5 out of 100 on Rise, Footprints and Hurt. Note starts took them
  to 73, 51 and 30, and pitches to 93, 96 and 93. On Footprints the silent video already had every string right on
  the notes it timed right.

Notes on the right string, out of 100, three stretches per song:

| song | program | with hand tracker | agent |
|---|---|---|---|
| Rise | 71, 80, 74 | 85, 95, 87 (strings fixed: 86, 93, 91) | 99, 100, 99 |
| Footprints | 100, 100, 100 | 100, 100, 100 | 100, 100, 100 |
| Hurt | 97, 97, 100 | 86, 92, 100 | 99, 97, 100 |
| average of the 9 stretches | 91 | 94 | 99 |
| all 9 stretches' notes together | 90 | 93 | 99 |
| wrong-string notes, of about 537 | 56 | 39 | 5 |

- Whole songs, string right then exact: Rise, program 74 and 69, with tracker 90 and 84, strings fixed 92 and 87.
  Footprints 100 and 98 for both. Hurt, program 99 and 93, with tracker 94 and 89.
- None of Rise's 21 percussive hits was flagged.
- Note starts from the hand tracker alone: Rise 54 against 26 for random starts, Footprints 30 against 21, Hurt 36
  against 27.

</details>

## Checking the numbers

Two checker agents per part of the study wrote their own scoring code from the written rules alone, and a third
compared them row by row. They found three faults in the study's scorer, and one comparison was missing, what random
note starts would score. After the fix 47 numbers changed, none by more than about 3 in 100, and no conclusion
changed.

<details><summary>What the checkers did</summary>

- The checkers never saw the study's scorer or its numbers. One paired each note with its closest match first, the
  other found the best pairing overall. The third read all the code.
- The worst fault let the note matching give up an exact pair to gain two worse ones. The other two were how a tie
  between time shifts was broken and how a wrong note was defined for the doubt flags.
- After the fix all 358 numbers agreed with the closest-match checker to within 0.5 in 100.
- The new songs and 17 extra stretches were checked the same way. All 126 numbers of the new songs' ladder were
  reproduced, and one more fault was found and fixed, a hit rate reported as 0 where nothing was flagged.
- In chords, the first string measure could move by up to 7 in 100 depending on which of several equally good pairings
  got picked. The new one pairs each note with the nearest real note of the same pitch within 50 ms. It came in after
  the new songs were scored. Averaged stretch by stretch, the first measure gave the agent 98 against the program's
  84 on the six songs, and 99 against 93 on the new ones. The program and the tracker score a little lower under the
  new one, the agent's score barely moved, and the wins, ties and losses between them didn't change. One more agent
  wrote its own code for it, and all 99 of its numbers matched.

</details>

## For the app

The video's job is picking the string and fret for the audio's notes and pointing a person at doubtful ones. The hand
tracker is a cheap first pass on a steady, front-on video, as long as its fret grid gets checked.

## What it cost

The study, the film and this post took 143 Claude Opus 5.5 agents and the one leading them. At Anthropic's list prices
for its API that comes to about $583, and it all ran on my Claude subscription. The narration ran on my ElevenLabs
plan, and no graphics card was rented.

A whole 3-minute song at the pitch step would be about 9 stretches and 2 to 2.5 million tokens. The hand tracker ran
over every frame in 5 to 10 minutes a song on one processor core.

<details><summary>Tokens and time per agent</summary>

- Each ladder agent used 0.33 to 0.46 million tokens over the seven steps, most of them at the bottom step, where it
  built its own tools.
- Each fresh agent at the pitch step used 0.20 to 0.29 million tokens and 20 to 45 minutes for 20 seconds of music.
- The agent that makes the fret grid took about 25 minutes a song, once.

</details>

<details><summary>The nine recordings and their players</summary>

- Steal My Girl (One Direction), fingerstyle arrangement, tab and performance by Gareth Evans
  (goliathguitartutorials.com). Video from his YouTube channel, via
  [the Internet Archive](https://archive.org/details/gareth-evans_202101). Capo on fret 3.
- Imagine (John Lennon), fingerstyle arrangement, tab and performance by Gareth Evans (goliathguitartutorials.com).
  Video from his YouTube channel, via [the Internet Archive](https://archive.org/details/gareth-evans_202101).
- A soft collision of breath, composed and played by Evan Handyside,
  [intellimusica.com](https://www.intellimusica.com/a-soft-collision-of-breath/). Nylon strings tuned D G C F A C.
- Closer (The Chainsmokers), fingerstyle arrangement, tab and performance by Gareth Evans
  (goliathguitartutorials.com). Video from his YouTube channel, via the Internet Archive. E A D G A D, capo on fret 1.
- Wake Me Up When September Ends (Green Day), arranged and played by Evan Handyside, intellimusica.com. Nylon strings,
  open G, capo on fret 2.
- Three Little Boats (Manx traditional), arranged by James Franklin, played by Pete Lumb. From "Manx Guitar Lesson:
  Three Little Boats" (2019) by Culture Vannin, via Wikimedia Commons, CC BY 3.0.
- New: Rise (Katy Perry), fingerstyle arrangement, tab and performance by Gareth Evans (goliathguitartutorials.com).
  Video from his YouTube channel, via the Internet Archive. Steel strings, D A D G B E, capo on fret 4.
- New: Footprints, composed and played by Evan Handyside, intellimusica.com. Nylon strings, D G B G B E, capo on fret 4.
- New: Hurt (Nine Inch Nails / Johnny Cash), fingerstyle arrangement, tab and performance by AcousticTrench
  (acoustictrench.com). Video from his YouTube channel, via the Internet Archive. Nylon strings, standard tuning.

</details>

*Researched and run by a team of Claude Opus 5.5 agents on 2026-12-08 and 2026-12-09, and the film made by them on
2026-12-09, narrated with an ElevenLabs voice. Every rule, run and score is in
[the research folder](https://github.com/aaronorelup/blog/tree/952a414a/docs/guitar-tab-research/video-only).*
