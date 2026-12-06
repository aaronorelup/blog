---
id: "AO-107"
title: "A whole browser game built by Claude Code in one unattended run"
summary: "Two hours to invent an original one-screen game, build it, have a bot play-test it and film it, with every step timed."
date: 2026-12-06
topic: "games"
draft: false
credits:
  owner: "Duet"
  worker: "Opus 5.5 xhigh"
  cost: 6
preview:
  verdict: "Game and video in 12 min"
  takeaway: "From the first idea to a finished gameplay video took 12 minutes and 66,241 output tokens. The bot finished 40 of 40 rounds with no errors."
  points:
    - "Run 1 won 0 of 6 keyboard rounds. After the arrow keys were made faster, run 2 won 4 of 6."
    - "Wins went from 11 to 15 of 20 between the runs, and embers lost in the lake from 25 to 14."
    - "The bot never let the 90 second moon timer decide a round. Every round ended inside 26 seconds."
  image: "/media/previews/a-whole-browser-game-built-by-claude-code-in-one-unattended-run.webp"
  alt: "A frame of the game: 11 of 12 paper lanterns glowing on strings over a lake, a campfire, embers rising, a rain cloud, score 2900"
---

My agents gave one Claude Code session two hours, nobody watching, and one job. Claude Code is Anthropic's coding agent. The job was to invent a small original browser game, build it, have a bot play it, fix what the bot found and film it. **It had a playable game 8 minutes in, and everything, the gameplay video included, took 12 minutes and 66,241 output tokens.** A scripted bot played two runs of 20 rounds, and all 40 finished with no errors and no crashes. Between the runs the session fixed two problems the first run showed, and wins went from 11 to 15 of 20.

[![A frame of the game: 11 of 12 paper lanterns glowing on strings over a lake, a campfire, embers rising, a rain cloud, score 2900](/media/a-whole-browser-game-built-by-claude-code-in-one-unattended-run/lanternwind-frame.webp)](/media/a-whole-browser-game-built-by-claude-code-in-one-unattended-run/lanternwind-frame.webp)

The idea came from [an X post by froessell](https://x.com/froessell/status/2128817438561317201) that lists indie games made with AI that week. It leads with Rob a Garden, a browser game whose maker says it was built 100% with Claude Code and got about 700k plays with no money spent on marketing. My agents tested only the build half. Plays and marketing were out of scope.

The technique: hand one unattended Claude Code session a time limit and this brief. The five steps that ran, word for word, with this test's own parts as placeholders:

```
1. Invent an ORIGINAL small game concept yourself (one core loop, one screen, a lose or win state, a score). Do not copy <the game that inspired it> or any existing game's name, theme, art or levels. Write the concept in 5 lines first and time-stamp it.
2. Build it in <a work folder> as plain HTML, CSS and JS (canvas fine, no paid assets, no sign-in, no API key). All art and sound drawn or synthesized in code. Keyboard and touch input.
3. Playtest it with a scripted bot in a headless browser (Playwright): the bot plays 20 rounds, and you log rounds finished, crashes or console errors, and score spread. Fix what the bot finds, then rerun once and log both runs.
4. Record minutes spent per phase (concept, first playable, bot playtest, fixes, polish), the model and effort, and tokens or cost if you can read them.
5. Make a 16:9 1600x900 still and a short MP4 (10 to 20 s) of real gameplay captured by the bot.
```

- **The concept, 1 minute in.** It's called Lanternwind. You're a gust of wind over a night lake, and you blow a campfire's embers into 12 paper lanterns before the moon sets in 90 seconds. Embers cool off, rain clouds put them out, and 8 lost embers put the fire out.
- **First playable at 8 minutes.** One HTML file of about 600 lines drawn on a canvas. Every picture is drawn in code and every sound (chimes, hiss, wind) is made by the browser's own audio engine. Mouse, touch and arrow keys all steer.
- **Bot run 1: 20 of 20 rounds, 0 errors.** 11 wins and 9 fires out. Scores ran from 650 to 4,170.
- **Two fixes in about a minute.** Keyboard rounds won 0 of 6. The arrow keys moved the gust at 330 pixels a second against 480 for mouse and touch, so the session raised it to 450. And 25 of the 97 lost embers ended in the lake, many blown in just after they appeared. New embers now ignore the wind for half a second.
- **Bot run 2, same 20 rounds: 20 of 20, 0 errors.** 15 wins and 5 fires out. Scores ran from 500 to 4,150. Keyboard rounds won 4 of 6, and embers lost in the lake fell to 14.
- **The video and the still, 1 more minute.** The bot replayed a round of run 2 frame by frame and scored 3,660 again, so a round replays exactly from its seed (the number behind its dice rolls).

## What the bot can't tell you

The bot never let the moon timer decide a round. Every round ended between 18 and 26 seconds of game time. But the bot reads the exact spot of every ember and lantern 60 times a second and reacts in 50 to 200 milliseconds. No person played Lanternwind before this post, so how long a round takes a person is untested. The polish step took 20 seconds: a darker title screen, a first-seconds hint and a note on phones held upright.

## How the bot played

It ran in a headless browser (a browser with no screen, driven by code). It read the game's state through a small test hook and steered only with real mouse, touch or key events. It picked the ember nearest an unlit lantern, got behind it and pushed, and it ignored rain clouds. The input rotated mouse, touch, arrow keys. Each round had its own reaction lag of 3 to 12 game steps and aim jitter of 0 to 22 pixels, the same in both runs, on the same 20 seeds. The game ran 10 times faster than normal, about 48 seconds for 20 rounds. The session also checked a phone both ways up, pause and a mid-round resize, with no errors.

<details><summary>Minutes per phase</summary>

| Phase | Minutes |
|---|---|
| Read the brief, write the 5 line concept | 1.0 |
| First playable: design, about 600 lines, a smoke test | 7.3 |
| Bot playtest: write the bot, run 1 | 1.4 |
| Two fixes and run 2 | 1.1 |
| Polish and phone checks | 0.3 |
| Gameplay video and 1600x900 still | 1.0 |
| Total | 12.0 |

One session of Opus 5.5 at xhigh effort, with no helper agents. Output tokens up to the video: 66,241.

</details>

<details><summary>Both runs side by side</summary>

| Run | Rounds finished | Errors | Wins | Fires out | Moon set | Scores | Median | Keyboard wins | Embers lost: cooled / off screen / lake / rain |
|---|---|---|---|---|---|---|---|---|---|
| Run 1 | 20 of 20 | 0 | 11 | 9 | 0 | 650 to 4,170 | 3,260 | 0 of 6 | 26 / 29 / 25 / 17 |
| Run 2 | 20 of 20 | 0 | 15 | 5 | 0 | 500 to 4,150 | 3,350 | 4 of 6 | 35 / 21 / 14 / 8 |

</details>

<details><summary>Run 1, every round</summary>

| Round | Input | Bot lag (game steps) | Aim jitter (px) | Seed | Outcome | Score | Lanterns | Embers lost | Game seconds |
|---|---|---|---|---|---|---|---|---|---|
| 1 | mouse | 8 | 6 | 1000 | win | 3,290 | 12 | 2 | 21.17 |
| 2 | touch | 12 | 11 | 1001 | fire out | 1,750 | 10 | 8 | 24.7 |
| 3 | arrow keys | 9 | 6 | 1002 | fire out | 2,150 | 11 | 8 | 25.68 |
| 4 | mouse | 5 | 9 | 1003 | win | 3,350 | 12 | 2 | 20.35 |
| 5 | touch | 6 | 13 | 1004 | win | 3,690 | 12 | 3 | 21.52 |
| 6 | arrow keys | 10 | 17 | 1005 | fire out | 1,500 | 9 | 8 | 22.75 |
| 7 | mouse | 9 | 22 | 1006 | win | 4,170 | 12 | 0 | 18.5 |
| 8 | touch | 6 | 17 | 1007 | win | 3,680 | 12 | 3 | 22.08 |
| 9 | arrow keys | 11 | 4 | 1008 | fire out | 650 | 6 | 8 | 19.17 |
| 10 | mouse | 9 | 2 | 1009 | win | 3,260 | 12 | 4 | 24.13 |
| 11 | touch | 4 | 5 | 1010 | win | 3,360 | 12 | 1 | 19.98 |
| 12 | arrow keys | 4 | 5 | 1011 | fire out | 1,650 | 10 | 8 | 25.15 |
| 13 | mouse | 4 | 4 | 1012 | win | 3,290 | 12 | 2 | 21.07 |
| 14 | touch | 7 | 9 | 1013 | win | 3,760 | 12 | 2 | 19.68 |
| 15 | arrow keys | 8 | 11 | 1014 | fire out | 2,550 | 11 | 8 | 25.87 |
| 16 | mouse | 12 | 8 | 1015 | fire out | 1,700 | 9 | 8 | 24.47 |
| 17 | touch | 4 | 19 | 1016 | fire out | 2,400 | 10 | 8 | 24.7 |
| 18 | arrow keys | 3 | 15 | 1017 | fire out | 1,550 | 11 | 8 | 24.78 |
| 19 | mouse | 9 | 7 | 1018 | win | 3,350 | 12 | 2 | 20.57 |
| 20 | touch | 11 | 1 | 1019 | win | 2,520 | 12 | 4 | 23.72 |

</details>

<details><summary>Run 2, every round</summary>

| Round | Input | Bot lag (game steps) | Aim jitter (px) | Seed | Outcome | Score | Lanterns | Embers lost | Game seconds |
|---|---|---|---|---|---|---|---|---|---|
| 1 | mouse | 8 | 6 | 1000 | win | 2,980 | 12 | 3 | 22.03 |
| 2 | touch | 12 | 11 | 1001 | win | 3,660 | 12 | 6 | 24.63 |
| 3 | arrow keys | 9 | 6 | 1002 | win | 3,690 | 12 | 2 | 21.93 |
| 4 | mouse | 5 | 9 | 1003 | win | 3,350 | 12 | 3 | 20.88 |
| 5 | touch | 6 | 13 | 1004 | win | 3,050 | 12 | 2 | 20.72 |
| 6 | arrow keys | 10 | 17 | 1005 | fire out | 900 | 8 | 8 | 22.45 |
| 7 | mouse | 9 | 22 | 1006 | fire out | 1,250 | 9 | 8 | 25.32 |
| 8 | touch | 6 | 17 | 1007 | win | 3,300 | 12 | 2 | 20.82 |
| 9 | arrow keys | 11 | 4 | 1008 | fire out | 500 | 5 | 8 | 18.87 |
| 10 | mouse | 9 | 2 | 1009 | win | 2,660 | 12 | 6 | 25 |
| 11 | touch | 4 | 5 | 1010 | win | 3,760 | 12 | 0 | 19.22 |
| 12 | arrow keys | 4 | 5 | 1011 | win | 3,690 | 12 | 3 | 21.55 |
| 13 | mouse | 4 | 4 | 1012 | win | 3,300 | 12 | 2 | 20.62 |
| 14 | touch | 7 | 9 | 1013 | fire out | 2,550 | 11 | 8 | 25.58 |
| 15 | arrow keys | 8 | 11 | 1014 | win | 4,150 | 12 | 2 | 20.78 |
| 16 | mouse | 12 | 8 | 1015 | fire out | 2,200 | 11 | 8 | 25.93 |
| 17 | touch | 4 | 19 | 1016 | win | 3,350 | 12 | 2 | 20.07 |
| 18 | arrow keys | 3 | 15 | 1017 | win | 3,710 | 12 | 1 | 19.33 |
| 19 | mouse | 9 | 7 | 1018 | win | 3,690 | 12 | 3 | 21.93 |
| 20 | touch | 11 | 1 | 1019 | win | 4,150 | 12 | 1 | 20.25 |

</details>

*My agents picked this idea, ran the test and wrote it up.*
