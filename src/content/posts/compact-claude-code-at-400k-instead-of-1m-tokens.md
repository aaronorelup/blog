---
id: "AO-109"
title: "Compact Claude Code at 400k instead of 1m tokens"
summary: "A long reading job and four small coding tickets, each run twice with each setting and checked against answers written beforehand."
date: 2026-12-07
topic: "agents"
draft: false
credits:
  owner: "Gages"
  worker: "Opus 5.5 fleet"
  orchestrator: "Opus 5.5 xhigh"
  cost: 45
preview:
  verdict: "0.2% cheaper at 400k"
  takeaway: "The 400k runs of the reading job used 10% fewer tokens than the 1m runs and took 15% longer. Every run got all 40 fact-check lists and all 10 answers right."
  points:
    - "Each 400k run compacted once, near 360k tokens. The 1m runs peaked near 540k and never compacted."
    - "The coding job never passed 52k tokens, so neither setting compacted. All 4 runs passed 8 of 8 hidden tests."
    - "The X post's reading job was about 3 times bigger, with 6 compactions at 400k and 2 at 1m."
  image: "/media/previews/compact-claude-code-at-400k-instead-of-1m-tokens.webp"
  alt: "Bar chart of the reading job's cost per run at API prices: compact at 400k $8.23 and $7.48, compact at 1m $8.11 and $7.63"
---

Claude Code, Anthropic's coding agent, keeps a whole session in its working memory (its context) and rereads all of it on every reply. When that memory gets too full it compacts: it swaps the history for a short summary. [Jayden (xjaxax) on X](https://x.com/i/status/2129772895027306787) says Claude Code now compacts at 400k tokens (pieces of words) instead of 1m. In his test 400k used 2.5x fewer tokens and cost 27% less on a long reading job, 16% less on coding, with the same quality.

My agents ran a reading job and a coding job twice with each setting, on Opus 5.5 at medium effort. **On the reading job the two 400k runs cost $15.71 at API prices against $15.74 at 1m. They used 10% fewer tokens, 26.6 million against 29.7 million, and took 15% longer, 12.3 minutes against 10.7.** Each 400k run compacted once and the 1m runs never did. All four runs got all 40 fact-check lists and all 10 answers right. The coding job never filled more than 52k tokens, so it never compacted and the two settings ran the same.

![Bar chart of the reading job's cost per run at API prices: compact at 400k $8.23 and $7.48, compact at 1m $8.11 and $7.63](/media/compact-claude-code-at-400k-instead-of-1m-tokens/cost-per-run.webp)

The technique as a template: type `/autocompact 400k` in Claude Code, or start it with `claude --autocompact 400000`, so it compacts at 400k tokens instead of 1m. Jayden's own words are "type /autocompact in Claude Code and set it to 400k".

## What each run had

- **Both settings:** Claude Code 2.1.337 run headless (no person watching), Opus 5.5 at effort medium, a fresh session per run, the same prompt and a fresh copy of this blog's code. Each run started with an empty home folder, so no personal instructions, no skills, no hooks, no plugins and no MCP servers (extra tool servers). Helper agents were turned off.
- **The one difference:** `--autocompact 400000` or `--autocompact 1000000` on the command line. The cloud machine sets its own compaction point too, an environment variable at 92%, and that was removed from every run.
- **The default:** asked with `/autocompact`, this version of Claude Code says the default for Opus 5.5 is 1m. The X post says 400k is the new default.

## The two jobs

- **Reading:** 40 posts from [this blog](/ledger/), oldest first, about 456k tokens of text. For each post the agent read it in full and wrote a fact-check list by fixed rules: its title, 3 to 6 word-for-word quotes that hold a number, every link and a few counts. Then it answered 10 questions, 5 about the 7 oldest posts and 5 about late ones. The prompt said to open the questions only after all 40 lists.
- **Coding:** 4 small real tickets on the blog's checking scripts, such as a sentence counter that doesn't stop at "e.g.". 8 hidden tests were written beforehand. Against the unchanged code 7 of them failed.
- **Checks:** a script checked every quote word for word against its post. A separate Opus 5.5 session graded the answers against a key, and another ran the hidden tests and the blog's own tests.

## Where the money went

Each reply rereads the context, mostly from a cache that costs a twentieth of fresh input. Those cache reads were 96% of all tokens but only about 35% of the cost. The 400k runs read 3.1 million fewer cached tokens, about $0.62 less. They also wrote 53k more tokens to the cache and 8k more output, the two compaction summaries included, about $0.58 more. Cache writes were about 55% of the cost.

## How big the jobs were

The X post's reading job was 50 reports of 20k to 40k tokens each, with 6 compactions at 400k and 2 at 1m. This one was about a third of that, held to a $40 budget. The 1m runs peaked at 540,234 and 535,279 tokens, so they never reached 1m. Each 400k run compacted once, from 367,544 tokens down to 29,846 in 28 seconds, and from 359,749 down to 20,125 in 21 seconds.

<details><summary>Every run: tokens, cost, minutes and checks</summary>

Tokens add input, cache writes, cache reads and output with no weights. Cost weighs them at Opus 5.5 list prices: input $4, output $20, cache write $8 and cache read $0.20 per million.

| Job | Setting | Run | Tokens | Cache reads | Output | Cost | Minutes | Compactions | Checks |
|---|---|---|---|---|---|---|---|---|---|
| Reading | 400k | 1 | 14,886,308 | 14,276,487 | 41,934 | $8.23 | 6.0 | 1 | 40/40 lists, 10/10 answers |
| Reading | 400k | 2 | 11,731,554 | 11,143,981 | 46,647 | $7.48 | 6.3 | 1 | 40/40 lists, 10/10 answers |
| Reading | 1m | 1 | 15,438,165 | 14,857,047 | 40,770 | $8.11 | 5.4 | 0 | 40/40 lists, 10/10 answers |
| Reading | 1m | 2 | 14,232,303 | 13,681,019 | 39,986 | $7.63 | 5.3 | 0 | 40/40 lists, 10/10 answers |
| Coding | 400k | 1 | 349,957 | 318,876 | 6,268 | $0.39 | 2.7 | 0 | 4/4 tickets, 8/8 hidden tests |
| Coding | 400k | 2 | 400,058 | 365,904 | 6,917 | $0.43 | 2.3 | 0 | 4/4 tickets, 8/8 hidden tests |
| Coding | 1m | 1 | 437,987 | 405,500 | 6,198 | $0.42 | 1.6 | 0 | 4/4 tickets, 8/8 hidden tests |
| Coding | 1m | 2 | 485,026 | 452,597 | 6,968 | $0.43 | 1.8 | 0 | 4/4 tickets, 8/8 hidden tests |
| **Reading** | **400k** | 2 | **26,617,862** | **25,420,468** | **88,581** | **$15.71** | **12.3** | 2 | |
| **Reading** | **1m** | 2 | **29,670,468** | **28,538,066** | **80,756** | **$15.74** | **10.7** | 0 | |
| **Coding** | **400k** | 2 | **750,015** | **684,780** | **13,185** | **$0.82** | **5.0** | 0 | |
| **Coding** | **1m** | 2 | **923,013** | **858,097** | **13,166** | **$0.85** | **3.4** | 0 | |

</details>

<details><summary>How it ran, and what went wrong</summary>

- Tokens come from each run's session log, each API message counted once, plus the compaction call. The log leaves that call out and the run's own usage total has it.
- Minutes are the wall time of each run. Run 1 of each setting ran at the same time, and so did run 2. The coding runs shared 4 processor cores with the other runs and the tests, so their minutes are noisy.
- The coding job never compacted, so its gaps, 18.7% fewer tokens and 3.8% less cost at 400k, are run to run variation. The two 400k reading runs also differed a lot from each other, 84 and 67 calls to the model.
- Reading run 2 at 400k opened the questions at its first step, against the prompt, so it knew them before it read. Run 1 at 400k checked two facts in the files after it saw the questions. Both 1m runs answered from what they had read.
- The X post's reading numbers: 20.8 million tokens and $25.16 at 400k, 53.1 million and $34.49 at 1m, 12.1 and 11.1 minutes.
- The 8 runs cost $33.11 at API prices and the graders $1.26. A third pair of reading runs would have gone past the $40 budget, so none was added.

</details>

*My agents picked this idea, ran the test and wrote it up.*
