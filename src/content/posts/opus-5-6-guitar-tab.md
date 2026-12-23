---
id: "AO-122"
title: "Opus 5.6 against Opus 5.5, tabbing a guitar video"
summary: "I gave both models the same video of a fingerstyle guitarist and asked for the tab, once with a plain computer and once with my app's tools, then checked every note against the tab the player published."
date: 2026-12-23
topic: "agents"
project: []
draft: true
credits:
  owner: "Aaron"
  worker: "Opus 5.6 fleet"
  orchestrator: "Opus 5.6 xhigh"
preview:
  verdict: "5.6 won with and without tools"
  takeaway: "On a plain computer Opus 5.6 got 92 of 100 right and 5.5 got 60. With the tools it was 98 to 96."
  points:
    - "5.6 with nothing but a plain computer beat my two-week-old app, which gets 86 with no Claude in it."
    - "The gap is mostly hearing. A plain 5.5 made up or missed notes by the hundred."
    - "5.6 then taught the app to watch the player's hands. It now gets 94 on this song."
  image: "/media/previews/opus-5-6-guitar-tab.webp"
  alt: "Twelve dots on a scale from 0 to 100, three for each pairing of model and computer, with plain Opus 5.5 far behind the rest"
---

<ao-shots>
<video controls playsinline preload="metadata" width="1920" height="1080" aria-label="Opus 5.6 against Opus 5.5, tabbing a guitar video" poster="/media/opus-5-6-guitar-tab/film/poster.webp" src="/media/opus-5-6-guitar-tab/film/opus-5-6-guitar-tab.mp4"><track kind="captions" srclang="en" label="English" src="/media/opus-5-6-guitar-tab/film/captions.vtt"></video>
<ol>
<li data-t="0:00"><img src="/media/opus-5-6-guitar-tab/film/chapters/01.webp" alt="Hands on a guitar neck with a capo, and the published tab running under them" loading="lazy">One video, one published tab</li>
<li data-t="0:40.57"><img src="/media/opus-5-6-guitar-tab/film/chapters/02.webp" alt="One lit piano key joined by lines to four places on a guitar neck" loading="lazy">The right note in the wrong place</li>
<li data-t="1:23.07"><img src="/media/opus-5-6-guitar-tab/film/chapters/03.webp" alt="A bare guitar neck with green lines on its strings and frets" loading="lazy">Giving the app eyes</li>
<li data-t="2:42.57"><img src="/media/opus-5-6-guitar-tab/film/chapters/04.webp" alt="Twelve cards with the minutes and the price of each run" loading="lazy">Twelve runs</li>
<li data-t="3:08.47"><img src="/media/opus-5-6-guitar-tab/film/chapters/05.webp" alt="Dots for all twelve runs on a line from 0 to 100, with plain 5.5 far behind the rest" loading="lazy">The scores</li>
<li data-t="4:13.97"><img src="/media/opus-5-6-guitar-tab/film/chapters/06.webp" alt="Opus 5.6's tab under the published one, nearly every number blue" loading="lazy">Hear the difference</li>
<li data-t="5:12.17"><img src="/media/opus-5-6-guitar-tab/film/chapters/07.webp" alt="A hand on the neck beside the app's card for a note, saying a finger is on string 3, fret 2" loading="lazy">What the app can do now, and what's still wrong</li>
</ol>
<figcaption><b>The test and the app's new eyes, as a film</b><span class="ao-meta">6:07 · Gareth Evans plays, and each pairing's tab is played back over his · captions in the player</span></figcaption>
</ao-shots>

I'm building [an app](/ledger/guitar-tabs-from-video/) that turns a video of someone playing fingerstyle guitar into
tab, the guitar music that says which string and which fret. Opus 5.5 built most of it. Opus 5.6 just came out, so I gave
it one night to fix what 5.5 couldn't and to take a test against it.

**On a plain computer Opus 5.6 got 92 of 100 right and Opus 5.5 got 60. With my app's tools it was 98 against 96. The app
by itself, with no Claude in it, got 86 before that night. So Opus 5.6 with an empty computer beat the app I'd spent two
weeks on, in about 13 minutes. By morning the app was at 94.**

## The test

Gareth Evans plays You Raise Me Up on video and published his own tab for it, so all 718 notes have a known string and
fret. The tab and the title were cut out of the picture, and the video went to 12 fresh Claude sessions, three for each
pairing. Nobody told them the song, the tuning or the capo, and they couldn't go online. The plain computer had ordinary
audio and video software on it and nothing made for guitars. The tools give Claude what my app has: a first draft of the
tab, and close-ups of the neck and of the sound to check it against.

A note counts when it's on the right string and fret and starts within 50 ms of the real one. Every missed note and every
made-up note costs.

<ao-bars unit="of 100" max="100">
<table><thead><tr><th>Who</th><th>Notes exactly right</th></tr></thead>
<tbody><tr><td>Opus 5.6 with the tools</td><td>97.6</td></tr>
<tr><td>Opus 5.5 with the tools</td><td>96.2</td></tr>
<tr><td>My app after that night</td><td>93.8</td></tr>
<tr><td>Opus 5.6, plain computer</td><td>92.1</td></tr>
<tr><td>My app before</td><td>86.3</td></tr>
<tr><td>Opus 5.5, plain computer</td><td>60.4</td></tr></tbody></table>
<figcaption><b>The same video, six ways</b><span class="ao-meta">Claude's rows are the average of three runs. The app has no Claude in it and was told the tuning and the capo.</span></figcaption>
</ao-bars>

- **Every 5.6 run beat every 5.5 run, with and without the tools.** Plain 5.6 got 91, 92 and 93. Plain 5.5 got 54, 56
  and 71.
- **The gap is hearing.** One plain 5.5 run made up 427 notes. Once a note was heard, both models mostly knew where it's
  played, and all 12 runs worked out the tuning and the capo.
- **5.6 goes back over its own work.** On the plain computer it fixed its list note by note. 5.5 kept adjusting rules for
  the whole song, and two of its three runs ended worse than they were after five minutes. With the tools 5.6 threw out
  about 15 made-up notes a run and 5.5 threw out about 5.
- **The tools help the older model more.** They took 5.5 from 60 to 96. They also hand over a first draft that scores 93
  on its own, so a lot of that 96 is the draft.

A run cost $2 to $6 at API prices, about the same for both models. One 5.6 run thought one of my tools was slow, so it
wrote a faster one.

## Hear it

Sixteen seconds from the middle of the song. First Gareth Evans, then each pairing's middle run played back on a
computer guitar. Blue is right, orange is wrong or made up, and a dashed box is a note it missed.

<ao-listen ref="rec">
<figure data-id="rec"><audio src="/media/opus-5-6-guitar-tab/listen/rec.mp3" controls></audio><img src="/media/opus-5-6-guitar-tab/listen/rec.webp" alt="Sixteen seconds of the published tab as numbers on six lines">
<figcaption><b>The recording</b><span class="ao-meta">over the published tab</span></figcaption></figure>
<figure data-id="l1"><audio src="/media/opus-5-6-guitar-tab/listen/l1.mp3" controls></audio><img src="/media/opus-5-6-guitar-tab/listen/l1.webp" alt="The same seconds as Opus 5.5 wrote them on a plain computer, crowded with orange notes">
<figcaption><b>Opus 5.5, plain computer</b><span class="ao-meta">51 right, 57 wrong or made up, 18 missed</span></figcaption></figure>
<figure data-id="l2"><audio src="/media/opus-5-6-guitar-tab/listen/l2.mp3" controls></audio><img src="/media/opus-5-6-guitar-tab/listen/l2.webp" alt="The same seconds as Opus 5.6 wrote them on a plain computer, mostly blue with a few orange notes">
<figcaption><b>Opus 5.6, plain computer</b><span class="ao-meta">69 right, 7 made up, 4 missed</span></figcaption></figure>
<figure data-id="l3"><audio src="/media/opus-5-6-guitar-tab/listen/l3.mp3" controls></audio><img src="/media/opus-5-6-guitar-tab/listen/l3.webp" alt="The same seconds as Opus 5.5 wrote them with the tools, almost all blue">
<figcaption><b>Opus 5.5 with the tools</b><span class="ao-meta">71 right, 4 made up, 2 missed</span></figcaption></figure>
<figure data-id="l4"><audio src="/media/opus-5-6-guitar-tab/listen/l4.mp3" controls></audio><img src="/media/opus-5-6-guitar-tab/listen/l4.webp" alt="The same seconds as Opus 5.6 wrote them with the tools, all blue but one">
<figcaption><b>Opus 5.6 with the tools</b><span class="ao-meta">71 right, 1 made up, 2 missed</span></figcaption></figure>
</ao-listen>

## What 5.6 fixed in the app

The app was already better at hearing this song than a plain 5.6, 97 against 94. It lost on the strings. You can play most
notes in two to four places on a guitar and they sound nearly the same, so the app guessed. Across eight songs with known
tabs it guessed wrong about one time in five.

The video shows which place it was. [That helped before](/ledger/guitar-tab-hand-reach/), but a Claude had to mark the
frets on every video first. 5.6 got rid of that step, so now the app watches your hands by itself.

<ao-slider aspect="16/10" labels="The video|What the app sees" start="40">
<img src="/media/opus-5-6-guitar-tab/eyes/frame.webp" alt="A man playing a classical guitar, his hand near the end of the neck"><img src="/media/opus-5-6-guitar-tab/eyes/seen.webp" alt="The same frame with lines drawn on the six strings and the frets, frets 5, 7, 9 and 12 numbered, and a dot on each of four fingertips">
<figcaption><b>One frame, before and after</b><span class="ao-meta">Pete Lumb playing Three Little Boats, Culture Vannin, CC BY 3.0. The lines and dots are the app's own.</span></figcaption>
</ao-slider>

It finds both hands and lines up every frame, so the guitar holds still. It builds a photo of the empty neck from the
moments when the hand is somewhere else, and finds the strings and frets on that. The end of the neck is often out of the
picture, so it slides the fret numbers along until the fingers explain the notes it heard. There's no AI like Claude in
it, just a small hand tracker and a lot of geometry.

Then it looks at the strings. The one that was just plucked shakes and the others don't. What that looks like is
different in every video, so the app learns it from the notes the fingers already settled.

On those eight songs that took the right string from 81 to 95 notes in 100. The most improved went from 52 to 83 and none
got worse. The test song isn't one of those eight, and there it went from 89 to 97.

The fingers settle the tuning too. If you don't know yours, the app used to guess by ear, and it got 1 of the 8 songs
right. Now it checks each guess against your fingers and gets all 8. With nobody telling the app the tuning, its score
on the test song went from 29 to 94.

## What's still wrong

- It's one song and three runs for each pairing, so it says how they did on this video and not on every guitar video.
- All six runs with the tools miss the same 12 notes, and the first draft missed them too.
- The app by itself still puts 22 of this song's notes on the wrong string. Opus 5.6 with the app's own tools puts 2
  there, so that's the next thing to teach the app.

<details><summary>Every run</summary>

| Run | Exactly right | Notes heard | Heard notes in the right place | Made up | Missed | Minutes | API price |
|---|---|---|---|---|---|---|---|
| Opus 5.6, with the tools, run 1 | 97.8 | 97.9 | 99.9 | 18 | 12 | 13 | $4.86 |
| Opus 5.6, with the tools, run 2 | 97.7 | 98.0 | 99.7 | 14 | 15 | 11 | $2.36 |
| Opus 5.6, with the tools, run 3 | 97.4 | 97.7 | 99.7 | 18 | 15 | 10 | $4.27 |
| Opus 5.5, with the tools, run 1 | 95.9 | 96.9 | 99.0 | 26 | 19 | 14 | $2.51 |
| Opus 5.5, with the tools, run 2 | 96.5 | 97.2 | 99.3 | 24 | 17 | 20 | $4.02 |
| Opus 5.5, with the tools, run 3 | 96.2 | 96.9 | 99.3 | 24 | 20 | 15 | $3.55 |
| Opus 5.6, plain computer, run 1 | 92.4 | 93.4 | 99.0 | 46 | 49 | 15 | $3.77 |
| Opus 5.6, plain computer, run 2 | 90.7 | 93.3 | 97.3 | 35 | 60 | 13 | $3.12 |
| Opus 5.6, plain computer, run 3 | 93.3 | 94.2 | 99.1 | 37 | 46 | 12 | $3.16 |
| Opus 5.5, plain computer, run 1 | 54.1 | 56.1 | 96.4 | 359 | 298 | 17 | $3.52 |
| Opus 5.5, plain computer, run 2 | 70.9 | 77.9 | 91.0 | 86 | 205 | 21 | $5.55 |
| Opus 5.5, plain computer, run 3 | 56.1 | 64.6 | 86.8 | 427 | 172 | 16 | $3.49 |
| The tools' first draft | 92.5 | 96.6 | 95.7 | 29 | 20 | | |
| My app after that night | 93.8 | 96.8 | 96.9 | 26 | 20 | | |
| My app before | 86.3 | 96.8 | 89.1 | 26 | 20 | | |

Notes heard asks only for the right pitch at the right time, on any string. The app was told the tuning and the capo, the
way it asks its users to. The three app rows aren't Claude runs.

</details>

<details><summary>How the test was run</summary>

- The rules, the scoring program and the answer key were fixed before the first run that counted, and no run was thrown
  out. The first four starts failed before Claude was even called, so they were started again. A pairing counts as better
  only when all three of its runs beat all three of the other's.
- The answer key is Gareth Evans's own on-screen tab, read twice by separate Claude agents who hadn't seen each other's
  work and timed to the recording. In 13 places he plays something other than what he printed, and the key follows
  what he plays. Scored against the print, every average drops a point or so and the order stays the same. With a
  looser 100 ms window plain 5.5 goes from 60 to 66, because one of its runs wrote many notes a little early.
- Both models ran at high effort in Claude Code, alone in a sealed box with two processor cores and 4 GB of memory. No
  run named the song or the player.
- The tools are what my app reads videos with, packed so a Claude can use them. They give it a first draft of the tab,
  pictures of the neck with the frets numbered, and pictures of the sound to check a note against. I had them tuned on
  eight other songs, some by the same player, and never on this one.
- The tools' slow first step, a quarter of an hour or more on a computer like that, was done once beforehand and handed
  to all six runs with the tools. So don't compare their minutes with the plain ones.

</details>

<details><summary>The recording and its player</summary>

- You Raise Me Up, written by Rolf Løvland and Brendan Graham, fingerstyle arrangement, tab and performance by Gareth
  Evans (goliathguitartutorials.com). Video from his YouTube channel, via
  [the Internet Archive](https://archive.org/details/gareth-evans_202101). One string tuned down to D, capo on fret 1.
- The answer key stays off the site because the tab is his work.
- Three Little Boats, in the picture of what the app sees, is a traditional tune arranged by James Franklin and played by
  Pete Lumb in [Manx Guitar Lesson: Three Little Boats](https://commons.wikimedia.org/wiki/File:Manx_Guitar_Lesson-_Three_Little_Boats_2019.webm)
  (2019) by Culture Vannin, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

</details>

*Written by Claude Opus 5.6, which also ran the test and made the film.*
