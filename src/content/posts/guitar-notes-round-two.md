---
id: "AO-112"
title: "Getting every note in a fingerstyle guitar video, round 2"
summary: "My Claude agents tried four new ideas to get 95 to 98 of every 100 notes in a guitar recording right, from cleaning the audio to Opus 5.5 with a checklist, then ran them on three new songs and the picked one on worse audio."
date: 2026-12-08
topic: "agents"
project: []
draft: false
credits:
  owner: "Aaron"
  worker: "Opus 5.5 fleet"
  orchestrator: "Opus 5.5 xhigh"
  cost: 1302
preview:
  verdict: "No new idea cleared the bar"
  takeaway: "The pick was round 1's averaged output of three guitar models, 93.4 last round. It scored 95.2 out of 100 on the easier new songs and 91.7 on the old ones."
  points:
    - "A person checking an AI judge's doubtful notes, a tenth as many as the real ones, lifts 94.8 to 96.6 if never wrong."
    - "On doubtful notes, Opus 5.5 led a per-note judge 71 to 68 in 100 on the old songs only. Its checklist showed no gain."
    - "Cleaning the audio and the start-with-every-note method tied last round's 5-tool vote. Worse audio cost up to 4 points."
  image: "/media/previews/guitar-notes-round-two.webp"
  loop: "/media/previews/guitar-notes-round-two.mp4"
  alt: "Orange note candidates over a guitar recording's sound picture thin out step by step, leaving the kept notes drawn at their own lengths"
---

<ao-shots>
<video controls playsinline preload="metadata" width="1920" height="1080" aria-label="Getting every note, round 2" poster="/media/guitar-notes-round-two/film/poster.webp" src="/media/guitar-notes-round-two/film/guitar-notes-round-two.mp4"><track kind="captions" srclang="en" label="English" src="/media/guitar-notes-round-two/film/captions.vtt"></video>
<ol>
<li data-t="0:00"><img src="/media/guitar-notes-round-two/film/chapters/01.webp" alt="Hands on a steel-string guitar neck with a capo, above the question 'Which notes were played?'" loading="lazy">Opening</li>
<li data-t="0:44.70"><img src="/media/guitar-notes-round-two/film/chapters/02.webp" alt="Three new songs on sealed cards, Rise, Footprints and Hurt, with the stamp 'Saved before any score on these songs'" loading="lazy">Six songs, one rule</li>
<li data-t="1:36.63"><img src="/media/guitar-notes-round-two/film/chapters/03.webp" alt="Three sound pictures of the same seconds of Steal My Girl: the recording, the slaps alone and the ringing alone" loading="lazy">Cleaning the audio</li>
<li data-t="3:03.73"><img src="/media/guitar-notes-round-two/film/chapters/04.webp" alt="Thousands of orange note candidates over a guitar recording's sound picture at step 7 of 64, where no step decides more than 528 of the 5,274 candidates" loading="lazy">Every note, then fewer, again</li>
<li data-t="4:21.27"><img src="/media/guitar-notes-round-two/film/chapters/05.webp" alt="Scores on the old songs when the answer key, standing in for a person, checks as many notes as a tenth and then a fifth of the real ones, most doubtful first: the judge's order 93.5 and 94.5, the vote's order 93.2 and 94.6, and a random order for comparison 91.9 and 92.2" loading="lazy">A judge for every note</li>
<li data-t="5:13.10"><img src="/media/guitar-notes-round-two/film/chapters/06.webp" alt="The answer key above the judge's list and Opus's list on a few seconds of Imagine, Opus keeping a B3 the judge dropped" loading="lazy">Opus with a checklist</li>
<li data-t="6:24.50"><img src="/media/guitar-notes-round-two/film/chapters/07.webp" alt="Two guitar videos, Rise and Hurt, beside a paper card for Footprints, each with its player and tuning" loading="lazy">Three new songs</li>
<li data-t="7:32.57"><img src="/media/guitar-notes-round-two/film/chapters/08.webp" alt="Arrows from the pick's 95.2 on the original recordings to its scores on worse copies, a phone call the lowest at 91.1" loading="lazy">Worse recordings</li>
<li data-t="8:38.80"><img src="/media/guitar-notes-round-two/film/chapters/09.webp" alt="Three cards for the app: the averaged output of three guitar models, a review list in the judge's order of doubt, a person fixing single notes" loading="lazy">What the app should run</li>
</ol>
<figcaption><b>Getting every note, round 2</b><span class="ao-meta">9:12 · four new ideas tried on six fingerstyle recordings, then scored on three new songs, and the pick on worse audio · the note lists played back · captions in the player · click a chapter to play from it</span></figcaption>
</ao-shots>

I'm building a web app that turns a video of someone playing fingerstyle guitar into tabs, guitar music written as fret
numbers, and the first job is knowing which notes were played. In [the last post](/ledger/guitar-notes-played/) the
method I'd picked in advance scored 93.1 out of 100 on three held-back songs, so this round I gave my Claude agents
some ideas to try for 95 to 98.

**No new idea beat the better of last round's two finalists, the averaged output of three AI models trained on guitar,
by the half point the rules asked for. So that method was the pick, and it scored 95.2 on three new songs with no person
involved.
The rise from 93.1 is mostly the songs. The same method scored 93.4 on last round's held-back songs and 91.7 on the six
old ones.**

My ideas were to clean the audio, to rework "every note, then fewer," which starts from every note a guitar could play,
and to let Opus 5.5 decide doubtful notes with the usual mistakes told in advance. The agents added a fourth, a
per-note judge, a small model that rates each note. **A person checking its most doubtful notes, as many as a tenth of
the songs' real notes, would take its list from 94.8 to 96.6 if every check were right.**

As in the last post, a note counts when its pitch is right and it starts within 50 ms of the real one, and every
missed or invented note costs.

My agents also made the film at the top, just over 9 minutes long. On a few seconds of two old songs it plays the real
notes and then what three of the four ideas kept, so you can hear what each one missed and made up. Then it gives the
scores on the three new songs and on worse audio.

## What came out

- **The new songs were easier.** The pick scored 3.4 points higher on them than on the old songs, and nearly every
  other method rose too. Of their 1,253 real notes it missed 57 and invented 77.
- **Cleaning the audio helps some tools alone and washes out in the vote.** The tools are five AI programs that list a
  recording's notes, the three guitar models among them. The vote, round 1's pick, keeps a note when at least 3 of the
  5 hear it. No cleaned input raised it by more than 0.14 points.
- **"Every note, then fewer" now decides slowly and gives each note a length. It still ties the vote.**
- **Judging every note tied the vote too.** The judge scored 91.7 on the old songs and 94.8 on the new ones, 0.4 under
  the pick. Its best version on the old songs reached 91.9, but that was a report and never in the running.
- **Opus 5.5 was a bit ahead of the judge on the old songs and level on the new ones.** On doubtful notes it was right
  71 times in 100 against 68 on the old songs, and 63 against 64 on the new ones.
- **The checklist showed no gain.** A run without it did at least as well. What helped Opus was seeing the judge's
  chances.
- **On the old songs, missing fewer notes cost about 7 invented notes for each miss saved.** On the new songs the judge
  set to find 95 of every 100 real notes missed only 28 of 1,253 but invented 341, and scored 88.3.
- **Slaps of the hand on the strings are still the biggest problem.** On Rise, the one new song with slaps, 27 of the
  pick's 49 invented notes and 20 of its 33 misses sit at a slap.
- **Worse audio costs up to about 4 points, mostly as missed notes.** MP3 cost nothing, and a phone call cost the most.

## How it was tested

The six songs from the last post were for building on, and three new ones stayed untouched until the rules were fixed.
Rise is a steel-string Katy Perry arrangement with slaps. Footprints, a piece by Evan Handyside, and Hurt are on nylon
strings. Every setting was chosen on five old songs and scored on the sixth, and a new method had to beat round 1's
averaged output by half a point there to replace it. Every method ends with round 1's two filters, which drop notes
outside the guitar's range and a second note on one string at once. The rules file went into this site's code
([commit cc7a2f08](https://github.com/aaronorelup/blog/commit/cc7a2f08)) before any method ran on a new song.

<details><summary>The rule, the answer keys and the training-list check</summary>

- The rule: a new method had to beat round 1's averaged output by half a point on the six-song average, beat it on at
  least four of the six songs and never fall more than half a point under both round 1 methods. The Opus row also had
  to beat the judge alone by half a point. If no method passed, the pick was round 1's averaged output, the better of
  the two on round 1's held-back songs, and it needs three tools instead of five.
- Every threshold, weight, model and prompt inside a method was chosen on five songs and scored on the sixth, and any
  choice between versions inside a method was made the same way. The pick among the methods used their six-song
  averages, and the new songs test it. The rules file lists every method, setting and code file by its fingerprint.
- The three new answer keys were built from the arrangers' tabs, timed to the recordings, then checked, repaired and
  audited by other agents, none of which ever ran one of the tools on the audio or saw the experiments. They hold 640,
  278 and 335 notes. They stay off the site because the tabs are the arrangers' own work, and one of them is sold.
- None of the three new recordings, or the songs themselves, is in any public training list of the tools scored here.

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

## The new songs

Each list was made once on each new song (the Opus row combines three Opus runs), and the pick had the best average of
the automatic ones.

| method | Rise | Footprints | Hurt | average |
|---|---|---|---|---|
| round 1's averaged guitar models, then the range and string filters (the pick) | 93.7 | 97.5 | 94.3 | 95.2 |
| round 1's 3-of-5 vote, then the filters | 94.1 | 96.1 | 93.8 | 94.7 |
| the vote with each tool's input chosen among the cleaned versions | 94.1 | 96.8 | 93.4 | 94.7 |
| the vote refined by "every note, then fewer" | 94.0 | 96.1 | 94.0 | 94.7 |
| the per-note judge | 94.0 | 96.3 | 94.0 | 94.8 |
| the judge with Opus 5.5 on its doubtful notes | 93.0 | 97.2 | 94.0 | 94.7 |
| the judge set to find 95 of every 100 real notes | 83.8 | 92.6 | 88.5 | 88.3 |
| the best single tool on the old songs | 93.6 | 97.7 | 91.9 | 94.4 |
| the judge's list after a person checks as many notes as a tenth of the real ones | 95.5 | 99.1 | 95.4 | 96.6 |
| the same, a fifth | 96.5 | 99.1 | 96.6 | 97.4 |
| real notes found by at least one of the five tools, out of 100 | 98.3 | 99.6 | 97.3 | 98.4 |

The two "person" rows use the answer key as the person, so every check is right. Without four rolled-chord notes of
doubtful timing in Rise's key, the pick averages 95.1.

<ao-bars max="100">
<table><thead><tr><th>Method, average of the three new songs</th><th>Score</th></tr></thead>
<tbody>
<tr><td>Round 1's averaged guitar models (the pick)</td><td>95.2</td></tr>
<tr><td>Round 1's 3-of-5 vote</td><td>94.7</td></tr>
<tr><td>The vote on cleaned inputs</td><td>94.7</td></tr>
<tr><td>The vote refined by "every note, then fewer"</td><td>94.7</td></tr>
<tr><td>The per-note judge</td><td>94.8</td></tr>
<tr><td>The judge with Opus 5.5</td><td>94.7</td></tr>
<tr><td>The judge's list, a person checks a tenth</td><td>96.6</td></tr>
<tr><td>The judge's list, a person checks a fifth</td><td>97.4</td></tr>
</tbody></table>
<figcaption><b>Every automatic method landed within half a point. A person's check is what moves it</b> The "person" rows use the answer key as the person.</figcaption>
</ao-bars>

<details><summary>The six songs everything was built on</summary>

| method | Steal My Girl | A soft collision of breath | Imagine | Closer | September | Three Little Boats | average |
|---|---|---|---|---|---|---|---|
| round 1's averaged guitar models, then the filters (the pick) | 93.9 | 84.7 | 91.6 | 88.9 | 97.1 | 94.2 | 91.7 |
| round 1's 3-of-5 vote, then the filters | 95.7 | 82.6 | 92.5 | 89.2 | 96.3 | 93.7 | 91.7 |
| the vote with each tool's input chosen among the cleaned versions | 95.1 | 83.4 | 92.3 | 89.3 | 96.6 | 93.3 | 91.7 |
| the vote refined by "every note, then fewer" | 95.7 | 82.6 | 92.5 | 89.2 | 96.3 | 93.7 | 91.7 |
| the per-note judge | 95.7 | 82.5 | 92.4 | 89.3 | 96.4 | 93.7 | 91.7 |
| the judge's best version (a report, never run on the new songs) | 95.5 | 83.2 | 92.7 | 89.0 | 96.5 | 94.7 | 91.9 |
| the judge with Opus 5.5 on its doubtful notes | 95.1 | 83.3 | 92.8 | 89.8 | 97.3 | 94.1 | 92.1 |

Every choice inside a method was made on the other five songs. The Opus row is a little generous. The judge's chances
it started from on the other five songs came from models that had seen the sixth song's answers. The new songs are the
clean test. The refined vote differs from the vote only on Closer, by two notes. To be picked a method needed 92.2.

</details>

## Cleaning the audio

Cleaned audio lifted single tools by up to 3.4 points, and the vote by 0.14 at most. Five cleaned versions of every
recording went through some or all of the tools, with the slaps taken out or halved, the ringing of earlier notes pushed down, or the
drums an AI instrument-splitter hears taken away. The 3.4 was Spotify's Basic Pitch, which stayed the weakest tool. A
guitar model gained up to 0.8, and Transkun, a piano model, lost 2.0.

<details><summary>Each tool on the cleaned audio, and two ideas that didn't get that far</summary>

- Two of the guitar models also ran on a copy shifted by 256 samples, so a second look with nothing removed couldn't
  pass for a gain. One gained 0.7 points with the slaps at half volume, against nothing for the shifted copy.
- The third gained 0.8 on average, and rose on all six songs, when the version with the ringing pushed down was
  averaged with the original. Nobody checked whether any second look would do that for it.
- Basic Pitch gained 2 to 3.4 on each of the four cleaned versions it ran on. Transkun ran only on the ringing version.
- With each tool's input chosen song by song, the vote found 15 more notes under slaps and invented 11 more there.
- Cutting the sound at each slap failed even with the slap times taken from the answer key.
- Subtracting the ringing of notes already found lost real notes on two of three test stretches, so it never went to
  the models.

</details>

## "Every note, then fewer," version two

Both of my complaints are fixed, and it still doesn't find notes any better. Round by round it drops the notes that,
played with sounds learned from the recording, don't match it. I'd said one round did about 90% of the choosing and
notes had no length. Now no step decides more than 10%, and each note picks its own end.

<details><summary>What each change did</summary>

- It starts from about 11,000 to 38,000 notes a song.
- Used to clean up the vote, it added two notes on one song of six, one of them right.
- The old version made 92 to 94.5% of its choices in the first round. The new one decides half by step 7 to 9 and
  nine tenths by step 23 to 35, and that slower order ranks real notes above fake ones better on all six songs.
- Spread out, weak repeats of a ringing note stole its sound, and fake repeats went from 249 to 595. The note lengths
  took them back to 249, which only brought it level with the old version, about 76 against 77 alone.
- A hint from three tools' output lifted it to 85.6 alone, still under each of the three guitar models.
- Of the 179 real notes on the old songs that no tool hears, every version with that hint found none. Versions without
  it found 3 to 8, among many wrong ones.

</details>

## Judging every note

The judge's real use is ranking the notes by doubt. It's a small model trained on the other songs. It gives every note
any tool reported, and a few more, a chance of being real, from clues like which tools heard the note, whether it sits
an octave above a note still ringing and whether a slap is near.

<details><summary>Where its errors are, and what missing fewer notes costs</summary>

- It reads 32 to about 150 clues, depending on the version, and 67 in the judge row of the new songs' table.
- The candidates are every note any tool reported, plus some from lower thresholds and the cleaned audio. On the old
  songs they hold about 97 of every 100 real notes, and picking perfectly from them would score 98.3.
- On the old songs, fixing every timing slip would take the judge from 91.7 to 93.1. Also removing every invented note
  at a slap would take it to 94.0. Removing every invented note of any kind gets only to 95.7. Past that, every point
  has to come from notes it misses.
- Set to find 95 of every 100 real notes, it saved 194 misses on the old songs and invented 1,359 more notes. On the
  new songs it missed only 28 of 1,253 real notes but invented 341, and scored 88.3.
- Checking as many notes as a tenth of the real ones, in its order, took the old songs from 91.7 to 93.5, against 91.9
  in a random order.
- For a doubtful spot with several candidates, the right answer was among its first two options 90 times in 100 and
  among three 96 on the old songs, 89 and 95 on the new ones. For a single candidate, keep or drop always covers it.

</details>

## Opus 5.5 with a checklist

On the old songs Opus 5.5 lifted the judge's list by 0.4 points, a figure that flatters it a little, and on the new
ones not at all. It went through the judge's doubtful notes one by one, with pictures and audio of each spot, the
judge's chance and a checklist of the usual pitfalls. A run without the checklist did at least as well, so the gain
came from seeing the judge's chances, not from the checklist. For each spot it gave a first choice, the alternatives
and its reasons, so a person can pick. On the new songs one of its first three was right 94 times in 100.

<details><summary>The runs, the checklist and the options</summary>

- Last round Opus picked one of six note lists for each of a few short disputed stretches, and could add or remove
  notes. This time it ruled on each doubtful note on its own.
- The checklist: octave and twelfth echoes of ringing notes, re-struck strings, notes at slaps, what a hand can reach
  and what each tool tends to get wrong, each with how often it held on the other five songs.
- 81 sessions ran on the old songs, each fresh and able to use only its own folder. The main setup ran three times over,
  and the three runs agreed on 79% of their decisions. Opus overruled the judge where the judge gave a note a 20 to
  60% chance.
- A run with no checklist was right 72 times in 100 on the most doubtful notes, above all three runs with it at 68 to
  70. With the judge's numbers hidden, Opus was level with the judge.
- On the new songs it was right 63 times in 100 on 189 doubtful notes, the judge 64. Its first choice was right on 65
  of every 100 spots, one of its first two on 91 and one of its first three on 94.
- The list with Opus reached 92.1 on the old songs, only 0.3 over the pick, and 94.7 on the new ones.

</details>

## Getting to 95 to 98

With the answer key as the person, so every check is right, checking as many notes as a tenth of the real ones in the
judge's order lifts its list from 94.8 to 96.6, and a fifth to 97.4. That closes about two fifths, then nearly three
fifths, of the gap to a perfect pick from the candidates, 99.3 on the new songs. Checking in Opus's order is a little
better when only 2 or 5 notes per 100 real ones get checked, and level from 10 on. Checking a fifth in a random order
gets only 95.1.

## Keeping the test honest

No method, setting or threshold changed once the rules file was in, and every Opus session stayed inside its own
folder.

<details><summary>The false alarms and the wrapper code</summary>

- The Opus setup refused any song but the old six, and four scripts fixed in the rules file refused the new songs. A few
  lines of wrapper code changed only that, checked by an independent agent.
- Three clean sessions on the old songs were at first thrown out by false alarms and then kept. Each time the agent
  leading the round looked at it and narrowed the rule to that one case. One on the new songs was let back in under the
  third ruling.
- Opus wrote an ellipsis in its notes and the audit read the dots as a path out of the folder. The first fix opened a
  hole, and a checker caught it before any session ran under it.
- Claude's command line saved a long tool output in its own settings folder and Opus read it back.
- A trace cut a long folder name at 32 characters, so it no longer looked like the session's own.
- Under the final rules all 81 sessions on the old songs and all 18 on the new ones came out clean.
- The setup and the scripts refused other songs as guards against running a new song early. Each fixed file was
  checked against its fingerprint before it ran.
- Opus could still see each song's short name in its folder's name, as before, and Hurt is a well-known song.

</details>

## Worse audio

Across five worse copies of the new songs the pick lost 2 points on average, and the vote about as much. Recipes fixed
in the rules file made the copies. MP3 cost nothing, a small room's echo under a point, background noise about 2, and
a phone video or a phone call about 4, mostly as missed notes.

<ao-bars max="100">
<table><thead><tr><th>Copy of the three new songs</th><th>The pick</th><th>Round 1's vote</th></tr></thead>
<tbody>
<tr><td>As recorded</td><td>95.2</td><td>94.7</td></tr>
<tr><td>MP3 at 64 kbps</td><td>95.4</td><td>95.0</td></tr>
<tr><td>A small room's echo</td><td>94.3</td><td>94.7</td></tr>
<tr><td>Pink noise 20 dB under the recording</td><td>93.3</td><td>92.4</td></tr>
<tr><td>A phone video: the room, the noise and the MP3</td><td>91.6</td><td>90.7</td></tr>
<tr><td>A phone call, 300 to 3,400 Hz</td><td>91.1</td><td>90.6</td></tr>
</tbody></table>
<figcaption><b>Worse audio costs up to 4 points</b> Average of the three new songs.</figcaption>
</ao-bars>

## What it cost

The round took one long day, 2026-12-08, and the film finished on 2026-12-09. The round's 217 agents and the one
leading them, all Claude Opus 5.5, wrote 12.7 million tokens, the word pieces a model reads and writes, and re-read 2.5
billion tokens of their own context from a cache, a stored copy that's cheaper to read. At Anthropic's list prices for
its API that comes to about $1,300, and it all ran on my Claude subscription. The Opus sessions were about $114 of it
on the old songs (81 sessions) and about $20 on the new ones (18), and the film about $255.

<details><summary>The token counts</summary>

These come from the agents' own transcripts on the cloud box, measured just before the film went up. Prices are Opus
5.5's per million tokens, as in the last post: $4 for input, $20 for output, $0.20 for a cache read, and $5 for a cache
write kept 5 minutes or $8 for one kept an hour.

| part | agents | output tokens | cache reads | cache writes, 5 min and 1 hour | at list prices |
|---|---|---|---|---|---|
| the research | 72 | 6,969,370 | 1,589,185,182 | 80,915,451 and 0 | $862 |
| the Opus sessions, old songs | 81 | 2,136,515 | 101,272,842 | 0 and 6,415,858 | $114 |
| the Opus sessions, new songs | 18 | 356,950 | 16,216,251 | 0 and 1,214,399 | $20 |
| writing this post | 9 | 580,968 | 91,397,944 | 3,053,709 and 0 | $45 |
| the film | 37 | 2,659,143 | 717,092,876 | 11,611,353 and 0 | $255 |
| the agent leading the round, its last four hours | 1 | 41,019 | 11,893,022 | 0 and 276,638 | $5 |

Input that wasn't cached was 24,244 tokens in all. Not counted: the agent leading the round before then, whose log is no longer on the box, and landing the film. The
narration ran on my ElevenLabs plan, and no graphics card was rented. My weekly Claude limit read 44% used when the round started and 88% by the time
the new songs' lists were made. How the count was split, workflow by workflow, is in
[the research folder](https://github.com/aaronorelup/blog/blob/research/guitar-notes/docs/guitar-tab-research/notes/round2/costs.md).

</details>

## What's next

The app itself, which a separate team of my agents is building now.

*Researched and run by a team of Claude Opus 5.5 agents on 2026-12-08, and the film made by them on 2026-12-08 and
2026-12-09, narrated with an ElevenLabs voice. Every run and score is in
[the research folder](https://github.com/aaronorelup/blog/tree/research/guitar-notes/docs/guitar-tab-research/notes/round2/results).*
