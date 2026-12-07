# What the NOTES session cost

Measured 2026-12-07 23:2x UTC, just before AO-111 went up, from the session's own Claude Code transcripts on the cloud
box (every assistant message, deduplicated by message id, keeping its highest output count, as the agent-metrics skill
does). The post's "What it cost" section quotes these numbers.

## How the count is split

- **Research**: the seven research workflows (methods research, tools setup, held-out keys, lanes N1 and N2, the N-E3
  harness and its hard windows), the one direct subagent (an N-E3 dummy run), twelve side sessions of N-E3 (the seven
  blind attempts and two dummy runs, each a `claude -p` session of its own, and three one-question harness isolation
  checks), and the directing agent's messages before Aaron's "you have my permission to continue and push it live when
  done" (2026-12-07 15:47:01 UTC).
- **Film**: every other workflow of the session (film plan and script, voice kit, chapters, chapter 6, both whole-film
  QC rounds, their fixes, the final check) and the directing agent's messages after that message.
- Three of the isolation checks ran on Claude Haiku 5.5 (under 600 output tokens in all). They are priced as Opus here.

## Prices

Claude Opus 5.5 list prices per million tokens, as in AO-082: $4 input, $20 output, $0.20 cache read, $5 cache write kept
5 minutes, $8 cache write kept 1 hour. The transcripts say which cache-write duration each message used.

## The numbers

| part | agents | input | output | cache reads | cache writes, 5 min | cache writes, 1 hour | at list prices |
|---|---|---|---|---|---|---|---|
| research | 154 + the directing agent | 13,224 | 6,889,034 | 1,330,687,916 | 27,810,370 | 1,530,265 | $555.27 |
| film | 58 + the directing agent | 8,615 | 4,261,430 | 1,161,883,856 | 15,851,176 | 729,642 | $402.73 |
| total | 213 | 21,839 | 11,150,464 | 2,492,571,772 | 43,661,546 | 2,259,907 | $958.00 |

Outside Claude: the narration used 5,894 ElevenLabs credits (5,079 for 62 lines and their retakes, 815 for chapter 6's six,
`voice.json`), on Aaron's plan. Nothing ran on a rented graphics card. The work after this measurement (landing the post,
filing) is not counted.
