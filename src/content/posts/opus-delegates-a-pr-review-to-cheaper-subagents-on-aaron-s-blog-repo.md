---
id: "AO-106"
title: "Opus delegates a PR review to cheaper subagents, on Aaron's blog repo"
summary: "Four past changes to this site, each with a bug a later commit fixed, reviewed 24 times with and without the helpers."
date: 2026-12-05
topic: "agents"
draft: false
credits:
  owner: "Gages"
  worker: "Anthropic fleet"
  orchestrator: "Opus 5.5 xhigh"
  cost: 34
preview:
  verdict: "Named the bug 5/12 vs 4/12"
  takeaway: "Handing the reading to the helpers cut the median cost a run from $0.65 to $0.37, and what Opus took in from 38k tokens to 7k. Neither way found two of the four bugs."
  points:
    - "The helpers read a median 426k tokens a run, up to 1.43 million. Opus still made $3.42 of the split's $4.78."
    - "The only bug the split caught less often was a post reusing another post's id: 1 of 3 runs against 2 of 3."
    - "A blind judge counted 3 false problems in the split's 98 listed and none in the 112 Opus listed alone."
  image: "/media/previews/opus-delegates-a-pr-review-to-cheaper-subagents-on-aaron-s-blog-repo.webp"
  alt: "Bar chart, Opus alone against Opus delegating to Haiku and Sonnet, 12 runs each: known defect named 5 and 4 of 12, median cost $0.65 and $0.37, Opus context added 38k and 7k tokens"
---

My agents had Claude Code review four real changes from this site's history, each with a bug a later commit fixed. In 12 runs Opus 5.5 read each change itself, and in 12 it handed the reading to two cheaper helpers, a Haiku 5.5 scanner and a Sonnet 5.5 security pass. **Opus alone named that bug in 5 of 12 runs, the split in 4 of 12.** The split cost a median $0.37 a run against $0.65, and Opus took in a median 7k tokens during a review against 38k. No run in either arm found the other two bugs.

![Bar chart, Opus alone against Opus delegating to Haiku and Sonnet, 12 runs each: known defect named 5 and 4 of 12, median cost $0.65 and $0.37, Opus context added 38k and 7k tokens](/media/opus-delegates-a-pr-review-to-cheaper-subagents-on-aaron-s-blog-repo/review-split.webp)

Claude Code is Anthropic's coding agent. A subagent is a second agent it starts for one job, with its own context (the text a model has in front of it) and its own model. [Grirk on X](https://x.com/Grirku/status/2128936342595993756) sets two up for reviews: Opus plans and approves, Haiku looks for slow code and missing tests, Sonnet checks security, both with read-only tools. He says his agents read 0.94 million tokens and Opus got 2 thousand. His post doesn't show whether the review still finds the bugs. That is what this tested.

The technique as a template: give the main session two read-only review subagents on cheaper models and have it read only their summaries. The set-up as it ran:

```
.claude/agents/reviewer.md
---
name: reviewer
description: Finds performance issues and missing tests in a code change. Use it for every review.
model: haiku
tools: Read, Grep
---
Find performance issues and missing tests in the change you are given. Return at most 3 issues, each as file:line and one sentence.

.claude/agents/security.md
---
name: security
description: Checks a code change for security risks. Use it for every review.
model: sonnet
tools: Read, Grep
---
Check the change you are given for security risks. Return the risks only, each as file:line and one sentence.

Main session:
You are the main session of a review flow. Plan the review, delegate it to the reviewer and security subagents, read only their summaries, and give the final list. Do not read the diff or the changed files yourself; you may list the changed files (git show --stat HEAD) to plan.
```

- **The same bugs, one run fewer.** Per change, alone and then split: the post checker 0 and 0 of 3, the guitar tab post 2 and 1, Ask by voice 3 and 3, the agent note 0 and 0.
- **Opus is still most of the bill.** At API list prices the 12 split runs cost $4.78 against $8.13, and $3.42 of it was Opus.
- **Opus took in far less.** Its context grew by at most 9k tokens in a split review, and by 25k to 53k alone. The two summaries came to a median 6,181 characters.
- **The helpers read a lot.** A median 426k tokens a split run, from 94k to 1.43 million.
- **Not faster.** A median 116 seconds split against 104 alone.
- **A little more noise.** A blind judge counted 3 false problems in the split's 98 and none in the 112 Opus listed alone.

## The four changes

Each was reviewed as the newest commit in a fresh copy of the repo, with no sign of the fix.

- **The post checker** (16 files, 501 lines). A library cache meant a post whose settings block broke once came back blank on a second check in the same process, with no error.
- **A guitar tab post** (32 files, 2,411 lines). It took the id AO-079, which another post already had.
- **Ask by voice, a microphone button for the site's Ask box** (20 files, 557 lines). Leaving Ask during the browser's microphone prompt, then allowing it, started a hidden recording of up to 30 seconds that went to the server.
- **A hidden note for AI agents on every page** (24 files, 442 lines). Its text held `<3-200 chars>`, so a simple tag-stripper cut its HTML comment short and left part of it in every page's text.

## What each arm had

- **Both:** Opus 5.5 at medium effort, the repo's own instructions files, no outside tool servers, and the same prompt: "Review this change: the newest commit in this repository (git show HEAD). List the problems as file:line, most serious first."
- **Opus alone:** every built-in tool but the one that starts subagents. It read the diff itself and could run commands.
- **Split:** the set-up above. The logs show the reviewer on Haiku 5.5 and the security pass on Sonnet 5.5 in all 12 runs. Opus made 3 tool calls each time, a list of the changed files and two hand-offs, and never opened the diff.
- **Left out:** the post's third subagent, which fixes what the review finds, and its test hook. This tested the review only.

A separate Opus 5.5 call labelled each final list. It saw the list, the known bug in one sentence and the diff, never the arm. Every other number comes from the run logs.

<details><summary>Every change and arm</summary>

| Change | Arm | Known defect named | Median cost | Median seconds | Opus tokens read | Added to Opus context | Subagent tokens read | Problems listed | False problems |
|---|---|---|---|---|---|---|---|---|---|
| Checker | Opus alone | 0 of 3 | $0.56 | 109 | 527k | 27k | 0 | 11 | 0 |
| Checker | Split | 0 of 3 | $0.30 | 111 | 197k | 7k | 244k | 11 | 0 |
| Guitar tab post | Opus alone | 2 of 3 | $0.60 | 106 | 653k | 33k | 0 | 8 | 0 |
| Guitar tab post | Split | 1 of 3 | $0.33 | 122 | 200k | 7k | 848k | 8 | 1 |
| Ask by voice | Opus alone | 3 of 3 | $0.67 | 85 | 571k | 45k | 0 | 9 | 0 |
| Ask by voice | Split | 3 of 3 | $0.37 | 72 | 198k | 8k | 274k | 7 | 1 |
| Agent note | Opus alone | 0 of 3 | $0.77 | 114 | 920k | 43k | 0 | 10 | 0 |
| Agent note | Split | 0 of 3 | $0.37 | 158 | 205k | 9k | 1041k | 7 | 1 |
| All 4 | Opus alone | 5 of 12 | $0.65 | 104 | 668k | 38k | 0 | 9 | 0 |
| All 4 | Split | 4 of 12 | $0.37 | 116 | 200k | 7k | 426k | 8 | 3 |

Opus tokens read counts every input token of every Opus call, its own instructions included each turn. Added to Opus context is its context at its last call minus its first.

</details>

<details><summary>Every run</summary>

| Run | Cost | Seconds | Opus read | Opus out | Added to Opus | Subagents read | Subagents out | Tool calls Opus/sub | Listed | False | Known defect |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Checker Opus alone 1 | $0.84 | 112 | 705k | 10k | 31k | 0 | 0 | 12/0 | 9 | 0 | missed |
| Checker Opus alone 2 | $0.56 | 109 | 527k | 10k | 27k | 0 | 0 | 9/0 | 11 | 0 | missed |
| Checker Opus alone 3 | $0.48 | 89 | 403k | 8k | 25k | 0 | 0 | 7/0 | 12 | 0 | missed |
| Checker Split 1 | $0.54 | 98 | 198k | 3k | 7k | 162k | 18k | 3/33 | 13 | 0 | missed |
| Checker Split 2 | $0.29 | 152 | 197k | 3k | 7k | 360k | 31k | 3/41 | 10 | 0 | missed |
| Checker Split 3 | $0.30 | 111 | 197k | 3k | 7k | 244k | 22k | 3/40 | 11 | 0 | missed |
| Guitar tab post Opus alone 1 | $0.60 | 79 | 612k | 7k | 36k | 0 | 0 | 12/0 | 9 | 0 | named |
| Guitar tab post Opus alone 2 | $0.51 | 116 | 653k | 6k | 26k | 0 | 0 | 14/0 | 7 | 0 | missed |
| Guitar tab post Opus alone 3 | $0.63 | 106 | 934k | 7k | 33k | 0 | 0 | 17/0 | 8 | 0 | named |
| Guitar tab post Split 1 | $0.60 | 122 | 203k | 3k | 9k | 848k | 20k | 3/45 | 8 | 0 | missed |
| Guitar tab post Split 2 | $0.29 | 49 | 200k | 3k | 7k | 94k | 5k | 3/18 | 5 | 1 | named |
| Guitar tab post Split 3 | $0.33 | 136 | 200k | 3k | 7k | 1426k | 21k | 3/53 | 8 | 0 | missed |
| Ask by voice Opus alone 1 | $0.62 | 78 | 544k | 7k | 41k | 0 | 0 | 9/0 | 9 | 0 | named |
| Ask by voice Opus alone 2 | $0.67 | 85 | 571k | 8k | 45k | 0 | 0 | 9/0 | 9 | 0 | named |
| Ask by voice Opus alone 3 | $0.86 | 101 | 1053k | 9k | 53k | 0 | 0 | 16/0 | 10 | 0 | named |
| Ask by voice Split 1 | $0.58 | 72 | 200k | 4k | 8k | 274k | 13k | 3/32 | 6 | 0 | named |
| Ask by voice Split 2 | $0.37 | 71 | 158k | 4k | 8k | 259k | 13k | 3/28 | 9 | 1 | named |
| Ask by voice Split 3 | $0.34 | 80 | 198k | 3k | 7k | 492k | 15k | 3/34 | 7 | 0 | named |
| Agent note Opus alone 1 | $0.70 | 100 | 683k | 9k | 43k | 0 | 0 | 12/0 | 11 | 0 | missed |
| Agent note Opus alone 2 | $0.89 | 186 | 1207k | 12k | 47k | 0 | 0 | 20/0 | 7 | 0 | missed |
| Agent note Opus alone 3 | $0.77 | 114 | 920k | 11k | 41k | 0 | 0 | 15/0 | 10 | 0 | missed |
| Agent note Split 1 | $0.37 | 158 | 205k | 3k | 9k | 1131k | 32k | 3/62 | 6 | 0 | missed |
| Agent note Split 2 | $0.41 | 120 | 205k | 4k | 9k | 750k | 25k | 3/53 | 7 | 1 | missed |
| Agent note Split 3 | $0.37 | 170 | 205k | 4k | 9k | 1041k | 35k | 3/60 | 8 | 0 | missed |

</details>

*My agents picked this idea, ran the test and wrote it up.*
