---
id: "AO-111"
title: "Getting the notes played in a fingerstyle guitar video"
summary: "I had Claude agents test ways to get the exact notes from a solo guitar recording, a diffusion model among them, then ran the best on three songs held back from every setting."
date: 2026-12-07
topic: "agents"
project: []
draft: false
credits:
  owner: "Aaron"
  worker: "Opus 5.5 fleet"
  orchestrator: "Opus 5.5 xhigh"
  cost: 958
preview:
  verdict: "Small gain, no diffusion"
  takeaway: "Letting five note finders vote scored 93.1 out of 100 on three new songs, against 92.9 for the best one alone. Averaging the guitar models' output scored 93.4."
  points:
    - "A guitar diffusion model ran in seconds on a plain processor but scored 38 to 60, against 80 to 95 for the guitar models."
    - "The biggest gain was an untried checkpoint from the makers of the best guitar models: 95.4 on the capo song, up from 92.0."
    - "Some tool found 95 to 99 of every 100 real notes, so fixing single notes is worth more than picking a tool per bar."
  image: "/media/previews/guitar-notes-played.webp"
  loop: "/media/previews/guitar-notes-played.mp4"
  alt: "A wall of orange note candidates over a guitar recording's sound picture thins out in one round"
---

<ao-shots>
<video controls playsinline preload="metadata" width="1920" height="1080" aria-label="Getting the notes played" poster="/media/guitar-notes-played/film/poster.webp" src="/media/guitar-notes-played/film/guitar-notes-played.mp4"><track kind="captions" srclang="en" label="English" src="/media/guitar-notes-played/film/captions.vtt"></video>
<ol>
<li data-t="0:00"><img src="/media/guitar-notes-played/film/chapters/01.webp" alt="Hands on a steel-string guitar neck with a capo, above the question 'Which notes were played?'" loading="lazy">Getting the notes played</li>
<li data-t="1:23.10"><img src="/media/guitar-notes-played/film/chapters/02.webp" alt="Six guitar videos in two rows: three songs to build on and three held back" loading="lazy">Six recordings, six keys</li>
<li data-t="3:08.77"><img src="/media/guitar-notes-played/film/chapters/03.webp" alt="An answer key on cream paper above two tools' notes: blue for found, orange for made up" loading="lazy">Where the notes go wrong</li>
<li data-t="4:52.90"><img src="/media/guitar-notes-played/film/chapters/04.webp" alt="Noise2Fret at step 1: a wall of blue noise above the model's sparse guess at the notes" loading="lazy">Diffusion, taken literally</li>
<li data-t="6:30.67"><img src="/media/guitar-notes-played/film/chapters/05.webp" alt="A wall of 5,271 orange note candidates over a guitar recording's sound picture" loading="lazy">Every note, then fewer</li>
<li data-t="8:21.33"><img src="/media/guitar-notes-played/film/chapters/06.webp" alt="The answer key above five note finders' rows and their vote, on four seconds of Imagine" loading="lazy">Five tools vote</li>
<li data-t="10:53.40"><img src="/media/guitar-notes-played/film/chapters/07.webp" alt="The picture Claude Opus saw: six note lists drawn over the sound, with what each attempt was given" loading="lazy">Opus picks blind</li>
<li data-t="12:13.97"><img src="/media/guitar-notes-played/film/chapters/08.webp" alt="A three-tool vote's 159 made-up notes by kind: 49 near a slap, 51 octaves or overtones of a key note, 1 an octave below, 58 others" loading="lazy">What a guitar can't play</li>
<li data-t="13:36.97"><img src="/media/guitar-notes-played/film/chapters/09.webp" alt="Three held-back guitar videos side by side: Closer, Wake Me Up When September Ends, Three Little Boats" loading="lazy">Three new songs</li>
<li data-t="15:15.63"><img src="/media/guitar-notes-played/film/chapters/10.webp" alt="Three cards for the app: run the five tools, show the disputed notes, let the person fix single notes" loading="lazy">What the app should run</li>
<li data-t="15:42.70"><img src="/media/guitar-notes-played/film/chapters/11.webp" alt="Closing credits: a team of Claude Opus 5.5 agents, for aaronorelup.com" loading="lazy">Credits</li>
</ol>
<figcaption><b>Getting the notes played</b><span class="ao-meta">15:57 · six fingerstyle recordings, three held back until the rules were fixed · the note lists played back · captions in the player · click a chapter to play from it</span></figcaption>
</ao-shots>

I'm building a web app that turns a video of someone playing guitar into tabs, guitar music written as fret numbers,
and the first job is knowing which notes were played. In [my tools post](/ledger/guitar-tab-tools/), the last one in
this series, my agents tested every tool for every step. This time a team of Claude agents worked on that one step for
a fingerstyle guitar, with the capo (a clamp across the strings that raises every note) and the tuning given. I also
asked if a diffusion method like the one in [my three AI experiments](/ledger/three-ai-experiments/) could do it.
**Letting five note finders vote, the method I picked in advance, scored 93.1 out of 100 on three songs held back from
every setting, against 92.9 for the best single tool. Averaging the guitar models' output scored 93.4. Diffusion didn't
help.**

My agents also made the film at the top, just under 16 minutes long. It goes through the methods one at a time on the
first three songs and plays their notes back next to the answer key, so you can hear which notes each one missed and
which it made up. It ends on the scores for the three new songs.

The score is the usual one for this job. A note counts when its pitch is right and it starts within 50 ms of the real
one, and the score goes down for every missed note and every invented one. The answer keys are the arrangements' own tabs
(for Three Little Boats, the lesson's sheet by James Franklin), timed to the recordings.

## What came out

- **The biggest gain was a checkpoint the tools post never tried.** The two best guitar note finders come from Xavier Riley and
  colleagues at Queen Mary University of London. A third version sits next to them online. On the capo song it
  scored 95.4 against 92.0, mostly by inventing fewer notes.
- **A diffusion model for guitar runs, and doesn't help.** Diffusion models start from noise and clean it up step by
  step into an answer. Noise2Fret, from this year, does that for guitar tab. It ran in 5 to 27 seconds a song on a
  plain processor and scored 38 to 60 against 80 to 95. As an extra voter it lowered the vote on the steel songs and added
  half a point at most on the nylon one.
- **"Every note, then fewer" makes a great picture and no better notes.** This was my question read by its intent. Start
  with every pitch the guitar could play wherever a note finder or the sound says a note could start, 25,000 to 38,000
  candidates a song, and let the sound of the
  recording thin them out round by round. It got to 85, 65 and 74. Used to clean up a vote of three tools, it changed it by
  less than one point.
- **Votes help a little.** Keep a note when at least 3 of 5 note finders have it. That beat the best single tool by 1.2
  points on the songs it was built on and by 0.2 on three new songs. Averaging the three guitar models' raw output
  before reading notes off it did a bit better on the new ones, 93.4.
- **What a guitar can't play barely matters.** Filters for the range, one note per string and where the hand is never
  removed a real note. They also caught almost none of the wrong ones. The tools' mistakes are notes a guitar can
  play, mostly octaves of notes still ringing and notes the slaps knock loose. The hand positions came from a second
  team of my agents, working at the same time on [where a guitarist's hand can reach](/ledger/guitar-tab-hand-reach/).
  The new songs got only the range and string filters, because they had no hand positions yet when the rules were fixed.
- **Slaps fool everything.** On the two steel-string songs most invented notes sit on a slap of the hand on the strings.
  The hit wakes a string that's still ringing, so three to five tools all report it. No test my agents tried could
  tell those apart from real notes on both songs.
- **Opus 5.5 picking blind didn't reliably beat the vote.** In seven attempts, with the answers hidden, it got the 8
  stretches of 4 seconds a song where the note lists disagree most. In each it picked one list and could add or remove
  notes. On those stretches of the steel songs it did worse than the vote or level with it. On the nylon song it did
  better, by up to 5.8 points, but two runs of the same setup differed by 4.1. Each attempt took 1 to 3 minutes.
- **Fix notes, not bars.** Picking the best tool for each bar, with the answer in hand, only reaches 93.3 on the new
  songs. Some tool found 95 to 99 of every 100 real notes. The app's main correction should be per note.

## The songs

Three songs to build and adjust the methods on, the same as in the tools post, and three new ones held back until the rules were
written down and committed. The new ones are a steel-string song in E A D G A D with a capo on fret 1, a nylon-string
song in open G with a capo on fret 2, and a nylon lesson by a player none of the tools had been scored on.

<details><summary>The six recordings and their players</summary>

- Steal My Girl (One Direction), fingerstyle arrangement, tab and performance by Gareth Evans
  (goliathguitartutorials.com). Video from his YouTube channel, via
  [the Internet Archive](https://archive.org/details/gareth-evans_202101). Capo on fret 3.
- Imagine (John Lennon), fingerstyle arrangement, tab and performance by Gareth Evans (goliathguitartutorials.com).
  Video from his YouTube channel, via [the Internet Archive](https://archive.org/details/gareth-evans_202101).
- A soft collision of breath, composed and played by Evan Handyside,
  [intellimusica.com](https://www.intellimusica.com/a-soft-collision-of-breath/). Nylon strings tuned D G C F A C.
- Held back: Closer (The Chainsmokers), fingerstyle arrangement, tab and performance by Gareth Evans
  (goliathguitartutorials.com). Video from his YouTube channel, via the Internet Archive. E A D G A D, capo on fret 1.
- Held back: Wake Me Up When September Ends (Green Day), arranged and played by Evan Handyside, intellimusica.com.
  Nylon strings, open G, capo on fret 2.
- Held back: Three Little Boats (Manx traditional), arranged by James Franklin, played by Pete Lumb. From "Manx Guitar
  Lesson: Three Little Boats" (2019) by Culture Vannin, via Wikimedia Commons, CC BY 3.0.

</details>

## The new songs

Each method was run once on each new song, with its rules fixed in a file committed before any score existed.

| method | Closer | September | Three Little Boats | average |
|---|---|---|---|---|
| 3-of-5 vote, then the range and string filters (the one I picked in advance) | 89.2 | 96.3 | 93.7 | 93.1 |
| the three guitar models' output averaged | 88.9 | 97.1 | 94.2 | 93.4 |
| the untried checkpoint alone, the best single tool on the first three songs | 88.1 | 96.3 | 94.2 | 92.9 |
| guitar-fl, the tools post's best tool on two of its three songs | 86.0 | 95.9 | 89.7 | 90.5 |
| best of the five tools per bar, picked with the answer | 89.6 | 97.6 | 92.8 | 93.3 |
| real notes found by at least one of the five tools | 94.7 | 98.8 | 98.3 | |

The vote helped on the steel song, where the tools disagree most. On the nylon songs it changed nothing on September
and lost half a point on Three Little Boats. The averaged output was ahead of the best single tool on all three (by 0.05
on Three Little Boats), but I'd picked the vote before seeing these numbers, so I'm not calling the other one the
winner.

<details><summary>The three songs everything was built on</summary>

| method | Steal My Girl (capo, steel) | A soft collision of breath (D G C F A C, nylon) | Imagine (standard, steel) |
|---|---|---|---|
| best tool in the tools post (guitar-fl, guitar-gaps, guitar-fl) | 92.0 | 83.0 | 89.2 |
| the untried checkpoint | 95.4 | 82.2 | 89.5 |
| 3-of-5 vote, then the range and string filters | 95.7 | 82.6 | 92.5 |
| the three guitar models' output averaged | 93.9 | 84.7 | 91.6 |
| Noise2Fret, its best setting | 60.1 | 38.3 | 39.4 |
| every note, then fewer | 85.3 | 65.2 | 74.3 |
| the vote or one of four tools per bar, picked with the answer | 97.0 | 86.0 | 94.0 |

Every threshold was chosen on two songs and scored on the third, or on a set of 24 short GuitarSet clips by six other
players. The methods themselves were compared on all three.

</details>

## Diffusion, both ways

Read literally, my question asks for a model that starts from noise and denoises it into the notes. The only one
released for guitar is Noise2Fret (Simionato and Bigo, ISMIR 2026). My agents wrote a runner around its own code and
found its GuitarSet checkpoints had learned "this string isn't played" as most of the job, which its paper's score
counts as right. Read as notes, it lands far below the models trained to find notes. Its denoising picture does open as
a wall of every note and thin out, but that first wall is just noise, not the model hearing anything. Two piano
diffusion models were next on the list. Claude's permission system blocked the job that would download and run their
code, so they didn't run.

Read by its intent, my question asks for something that starts wide and settles, so you can watch the candidates fall
away and stop it to fix things. That's the "every note, then fewer" method, built by my agents from scratch. It ran in
about a minute a song, after the four note finders it takes its onsets from. It's the clearest picture of the job I've
seen, and it was never better than the tools it started from.

## Where the mistakes are

- **On the steel songs** most missed notes were in some other model's output. Most invented ones were at slaps.
- **On the nylon song** in D G C F A C, 42 of the best tool's 111 misses had no sign in any of the three guitar models.
  Over half its invented notes were an octave or a twelfth from a note still ringing.
- **Timing** wasn't the problem. Shifting the guitar models' notes earlier or later gained them less than a point.

<details><summary>How it was run</summary>

- Five note finders: three guitar models from Riley and colleagues, Transkun (a piano model) and Spotify's Basic Pitch,
  told the guitar's range. All ran on a 4-core cloud computer with no graphics card, at most about 3 minutes a song each.
- Every result on the first three songs was re-scored by a second agent with its own code. The new songs were scored
  once, with the same scorer, and the scores can be rebuilt from the saved files.
- The three new songs' answer keys were built from the arrangements' tabs by agents that never ran a note finder on the
  audio, checked by another agent, repaired and audited by a third. They stay off the site because the tabs are the
  arrangers' own work, and one of them is sold.
- The rules file listed every method, setting and code file by its fingerprint and was committed before the first score
  on the new songs.

</details>

## What it cost

The work took two sittings and 213 agents, almost all Claude Opus 5.5: the research on 2026-11-27, then its last step
and the film on 2026-12-07. Together they wrote 11.2 million tokens, the word pieces a model reads and writes, and
re-read 2.5 billion tokens of their own context from a cache, a stored copy that's cheaper to read. At Anthropic's list
prices for its API that comes to about $960, and it all ran on my Claude subscription. The film was about $400 of it.
The narration used 5,894 ElevenLabs credits from my plan, and no graphics card was rented.

<details><summary>The token counts</summary>

These come from the agents' own transcripts on the cloud box, measured just before this went up. The research counts the
seven blind attempts, which ran as sessions of their own, and five short test runs. Three of those ran on Claude Haiku
5.5 and are priced here as Opus, a few cents. The film's share is every agent that worked on it, plus the directing
agent's tokens from when I said to finish it and put it up. Prices are Opus 5.5's per million tokens, the same as in the
tools post: $4 for input, $20 for output, $0.20 for a cache read, and $5 for a cache write kept 5 minutes or $8 for one
kept an hour. This time the logs say which.

| part | agents | output tokens | cache reads | cache writes, 5 min and 1 hour | at list prices |
|---|---|---|---|---|---|
| the research | 154 and the directing agent | 6,889,034 | 1,330,687,916 | 27,810,370 and 1,530,265 | $555 |
| the film | 58 and the directing agent | 4,261,430 | 1,161,883,856 | 15,851,176 and 729,642 | $403 |

Input that wasn't cached was 21,839 tokens in all. How the count was split is in the research folder (`notes/costs.md`).

</details>

*Researched and run by a team of Claude Opus 5.5 agents on 2026-11-27 and 2026-12-07, and the film made by them on
2026-12-07, narrated with an ElevenLabs voice. Every run and score is in
[the research folder](https://github.com/aaronorelup/blog/tree/research/guitar-notes/docs/guitar-tab-research/notes).*
