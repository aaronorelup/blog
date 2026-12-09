# What round 2 cost

Measured 2026-12-09 01:53 UTC, just before AO-112's film went up, from the Claude Code transcripts on the cloud box.
Every assistant message is counted once, deduplicated by message id and keeping its highest output count, as round 1's
`notes/costs.md` and the agent-metrics skill do. A second agent wrote its own count from scratch and matched every
figure to the cent. The post's "What it cost" section quotes these numbers.

## How the count is split

- **The research**: the twelve round-2 research workflows. They covered the three new answer keys, finishing the keys,
  the shared base, the designs, lanes C, C-B, H, J and O, the pick and the rules file (X), the held-out runs and the
  worse-audio runs (R). They ran 2026-12-08 05:23 to 20:57 UTC.
- **The Opus sessions**: each Opus 5.5 attempt ran as a `claude -p` session of its own. There were 81 on the six old
  songs (11:35 to 14:02 UTC) and 18 on the three new songs (17:31 to 18:25 UTC).
- **Writing the post**: the workflow that wrote AO-112 from the records, checked every number and read it against
  WRITING.md (20:19 to 21:42 UTC).
- **The film**: its plan and script workflow and the workflow that made it: voice, nine chapters, join, master, QC and
  web files (2026-12-08 20:20 UTC to 2026-12-09 01:40 UTC).
- **The agent leading the round**: only what is left of its own transcript, from 2026-12-08 21:57 UTC to 2026-12-09
  01:43 UTC. Its earlier messages are no longer on the box and are not counted.
- Every counted message is Claude Opus 5.5 (12,030 messages, no other model).

## Prices

Claude Opus 5.5 list prices per million tokens, as in round 1: $4 input, $20 output, $0.20 cache read, $5 cache write
kept 5 minutes, $8 cache write kept 1 hour. The transcripts say which cache-write duration each message used.

## The numbers

| part | agents | input | output | cache reads | cache writes, 5 min | cache writes, 1 hour | at list prices |
|---|---|---|---|---|---|---|---|
| the research | 72 | 12,840 | 6,969,370 | 1,589,185,182 | 80,915,451 | 0 | $861.85 |
| the Opus sessions, old songs | 81 | 4,200 | 2,136,515 | 101,272,842 | 0 | 6,415,858 | $114.33 |
| the Opus sessions, new songs | 18 | 734 | 356,950 | 16,216,251 | 0 | 1,214,399 | $20.10 |
| writing the post | 9 | 802 | 580,968 | 91,397,944 | 3,053,709 | 0 | $45.17 |
| the film | 37 | 5,528 | 2,659,143 | 717,092,876 | 11,611,353 | 0 | $254.68 |
| the agent leading the round, from 21:57 UTC | 1 | 140 | 41,019 | 11,893,022 | 0 | 276,638 | $5.41 |
| total | 218 | 24,244 | 12,743,965 | 2,527,058,117 | 95,580,513 | 7,906,895 | $1,301.55 |

## Workflow by workflow

| workflow | part | agents | output | cache reads | at list prices |
|---|---|---|---|---|---|
| the three new answer keys | research | 21 | 2,630,703 | 691,374,124 | $234.33 |
| the designs and their pilots | research | 6 | 590,712 | 81,945,959 | $40.40 |
| the shared base | research | 2 | 126,620 | 31,163,558 | $12.75 |
| cleaning the audio: the evidence and the ring model | research | 2 | 252,695 | 58,882,260 | $87.79 |
| "every note, then fewer" | research | 6 | 623,376 | 164,290,845 | $87.40 |
| cleaning the audio | research | 4 | 360,369 | 86,570,081 | $103.96 |
| Opus with a checklist (leading the sessions above) | research | 6 | 579,030 | 131,687,275 | $91.26 |
| the judge | research | 6 | 507,578 | 91,361,149 | $78.25 |
| finishing the keys, and the training-list check | research | 7 | 568,704 | 96,744,019 | $39.74 |
| the pick, the rules file and the worse-audio recipes | research | 6 | 315,939 | 57,946,039 | $23.98 |
| the new songs' lists and scores | research | 4 | 292,973 | 72,996,957 | $41.77 |
| the worse-audio runs | research | 2 | 120,671 | 24,222,916 | $20.22 |
| writing the post | post | 9 | 580,968 | 91,397,944 | $45.17 |
| the film's plan and script | film | 7 | 449,202 | 89,731,677 | $36.41 |
| making the film | film | 30 | 2,209,941 | 627,361,199 | $218.27 |

## Not counted

- The agent leading the round before 2026-12-08 21:57 UTC (planning, launching the workflows, the false alarms, the
  rules file, the held-out run, starting the post and the film). Its log is gone from the box, so it is not measured.
- Landing the film: the checks before it went up and the landing itself.
- Round 1's workflows and its one direct test agent.
- Outside Claude: the narration ran on Aaron's ElevenLabs plan, and nothing ran on a rented graphics card.
