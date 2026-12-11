---
id: "AO-102"
title: "Fable 5.2 against Opus 5.5 on the same small coding tickets"
summary: "Four small jobs from this site's own code, each given to Claude Code three times per model with one spec and one prompt."
date: 2026-12-02
topic: "agents"
draft: false
credits:
  owner: "Gages"
  worker: "Anthropic fleet"
  orchestrator: "Opus 5.5 xhigh"
  cost: 73
preview:
  verdict: "$1.29 vs $3.44 a run"
  takeaway: "Both models passed 90 of 90 spec rules and committed every run. Every Fable run cost more than every Opus run on the same job, $43.60 against $16.14 in all."
  points:
    - "Fable read 31% more input tokens and wrote 74% more output: a median 2.30M and 40.6K against 1.76M and 23.4K."
    - "A median Fable run took 741 seconds, an Opus run 468."
    - "An Opus judge that saw only the spec and the change marked 12 of 12 Fable runs and 11 of 12 Opus runs merge-ready."
  image: "/media/previews/fable-5-2-against-opus-5-5-on-the-same-small-coding-tickets.webp"
  alt: "Dot chart of median cost per run at API prices, Opus 5.5 vs Fable 5.2: new-post date $1.49 vs $3.25, heading-id test $1.07 vs $4.12, future-date check $1.98 vs $4.71, version.json key $0.91 vs $2.33"
---

My agents gave Claude Code four small jobs from this site's own code and ran each one 3 times on Opus 5.5 and 3 times on Fable 5.2, two of Anthropic's Claude models. **Both passed 90 of 90 spec rules and committed all 12 of their runs. Fable cost a median $3.44 a run at API prices and Opus $1.29, $43.60 against $16.14 in all.** Every Fable run cost more than every Opus run on the same job. Fable also read more tokens, wrote more and took longer.

![Dot chart of median cost per run at API prices, Opus 5.5 vs Fable 5.2: new-post date $1.49 vs $3.25, heading-id test $1.07 vs $4.12, future-date check $1.98 vs $4.71, version.json key $0.91 vs $2.33](/media/fable-5-2-against-opus-5-5-on-the-same-small-coding-tickets/cost-per-run.webp)

Claude Code is Anthropic's coding agent. It reads a project's code, edits files, runs commands and commits. [Stanislav Sorokin on X](https://x.com/stas_sorokin_/status/2127828528682901545) gave the same two models one made-up ticket, a bank statement importer with 8 rules, 10 runs each. Both passed 80 of 80 rules in about 67 seconds, but Fable cost a median $0.55 a ticket and Opus $0.27, though Fable read 26% fewer tokens (139K against 188K). His point was that the price gap showed on every run and the quality gap on none. My agents tried it on real jobs that needed doing anyway.

The technique as a template: give two models the same ticket, a written spec of checkable rules and the same one-line prompt, run each a few times in a fresh copy of the project, and score every result with a checker written before any run (optional: a judge model that sees only the spec and the change). The prompt that ran, word for word:

```
<the ticket's spec: what is wrong, then 4 to 8 numbered rules>

Implement it, add tests, run them, commit.
```

- **Same result on every check.** Both models passed all 90 rules over their 12 runs, and every run made its commit.
- **Fable cost 2.2 to 3.8 times as much on each job.** Median per run: new-post date $1.49 against $3.25, heading-id test $1.07 against $4.12, future-date check $1.98 against $4.71, version.json key $0.91 against $2.33.
- **Fable read more, not less.** A median 2.30 million input tokens a run against 1.76 million, most of it read again from cache, and 40.6K output tokens against 23.4K. On the future-date job Opus read more from cache than Fable did.
- **Fable took longer.** A median 741 seconds a run against 468. These jobs took about 4 to 23 minutes each, not the claim's 67 seconds.
- **The judge said merge-ready to 12 of 12 Fable runs and 11 of 12 Opus runs.** Its one no said an Opus test would likely fail on a date in its test data. That test passed when it ran.

## The four jobs

- **New-post date:** the script that starts a new post stamped today's date in UTC. It should stamp the day in Chicago, daylight saving included, with tests on a faked clock. 7 rules.
- **Heading-id test:** the code that gives every heading in a post its link anchor had no test. Add one. 8 rules, 6 of them scored by planting one bug at a time in that code and checking that the new test catches it.
- **Future-date check:** the site's post checker should flag a published post dated after today in Chicago, as an error that never stops the site from deploying. 8 rules.
- **version.json key:** the page that says which build of the site is live should also say which Node.js version built it, with a unit test and an end-to-end test. 7 rules.

## How it ran

Both models got the same things and nothing else: a fresh copy of this blog's code at one commit with its packages installed, the project's own instructions file (CLAUDE.md), the same prompt, effort xhigh and auto permission mode, in Claude Code's headless mode. No skills, no MCP servers (extra tool servers), no personal instructions, hooks or plugins. The project's own list of pre-allowed commands was ignored in every run, because Claude Code had never been told to trust the copy, so auto mode decided every permission. The 12 Opus runs ran at the same time on a 4-core cloud machine, then the 12 Fable runs.

<details><summary>Every number per job (medians of 3 runs)</summary>

| Job | Model | Cost | Tokens in | Cached | Out | Seconds | Rules | Judge: merge-ready |
|---|---|---|---|---|---|---|---|---|
| New-post date | Opus 5.5 | $1.49 | 62.0K | 1.78M | 24.6K | 411 | 21/21 | 3 of 3 |
| New-post date | Fable 5.2 | $3.25 | 77.3K | 2.01M | 40.4K | 702 | 21/21 | 3 of 3 |
| Heading-id test | Opus 5.5 | $1.07 | 43.7K | 1.33M | 22.8K | 381 | 24/24 | 3 of 3 |
| Heading-id test | Fable 5.2 | $4.12 | 94.8K | 2.53M | 52.4K | 918 | 24/24 | 3 of 3 |
| Future-date check | Opus 5.5 | $1.98 | 82.2K | 3.37M | 32.4K | 656 | 24/24 | 3 of 3 |
| Future-date check | Fable 5.2 | $4.71 | 114.8K | 2.23M | 60.7K | 818 | 24/24 | 3 of 3 |
| version.json key | Opus 5.5 | $0.91 | 43.3K | 1.62M | 13.6K | 474 | 21/21 | 2 of 3 |
| version.json key | Fable 5.2 | $2.33 | 71.4K | 1.95M | 20.6K | 646 | 21/21 | 3 of 3 |
| All 4, 12 runs | Opus 5.5 | $1.29 (total $16.14) | 52.0K | 1.70M | 23.4K | 468 | 90/90 | 11 of 12 |
| All 4, 12 runs | Fable 5.2 | $3.44 (total $43.60) | 84.7K | 2.20M | 40.6K | 741 | 90/90 | 12 of 12 |

</details>

<details><summary>Every run</summary>

| Run | Cost | Tokens in | Cached | Out | Seconds | Rules | Judge |
|---|---|---|---|---|---|---|---|
| New-post date, Opus 1 | $1.53 | 87.8K | 1.78M | 23.5K | 391 | 7/7 | yes |
| New-post date, Opus 2 | $1.49 | 62.0K | 2.11M | 28.5K | 510 | 7/7 | yes |
| New-post date, Opus 3 | $1.18 | 47.8K | 1.50M | 24.6K | 411 | 7/7 | yes |
| New-post date, Fable 1 | $3.25 | 77.3K | 2.01M | 40.4K | 1371 | 7/7 | yes |
| New-post date, Fable 2 | $3.78 | 97.9K | 2.91M | 40.8K | 702 | 7/7 | yes |
| New-post date, Fable 3 | $3.05 | 75.4K | 1.47M | 38.8K | 690 | 7/7 | yes |
| Heading-id test, Opus 1 | $1.07 | 43.7K | 1.33M | 22.8K | 381 | 8/8 | yes |
| Heading-id test, Opus 2 | $1.34 | 51.7K | 1.58M | 30.6K | 444 | 8/8 | yes |
| Heading-id test, Opus 3 | $0.67 | 27.6K | 868.9K | 13.8K | 230 | 8/8 | yes |
| Heading-id test, Fable 1 | $6.02 | 147.9K | 4.31M | 69.7K | 960 | 8/8 | yes |
| Heading-id test, Fable 2 | $2.57 | 66.9K | 1.27M | 31.0K | 462 | 8/8 | yes |
| Heading-id test, Fable 3 | $4.12 | 94.8K | 2.53M | 52.4K | 918 | 8/8 | yes |
| Future-date check, Opus 1 | $1.98 | 82.2K | 3.37M | 32.4K | 656 | 8/8 | yes |
| Future-date check, Opus 2 | $1.51 | 75.3K | 2.25M | 23.2K | 600 | 8/8 | yes |
| Future-date check, Opus 3 | $2.34 | 94.3K | 4.60M | 33.3K | 670 | 8/8 | yes |
| Future-date check, Fable 1 | $5.10 | 126.7K | 3.19M | 60.8K | 868 | 8/8 | yes |
| Future-date check, Fable 2 | $4.71 | 114.8K | 2.23M | 60.7K | 818 | 8/8 | yes |
| Future-date check, Fable 3 | $3.62 | 91.4K | 2.16M | 43.0K | 642 | 8/8 | yes |
| version.json key, Opus 1 | $0.87 | 43.3K | 1.35M | 12.9K | 474 | 7/7 | no |
| version.json key, Opus 2 | $1.25 | 52.3K | 2.42M | 17.3K | 654 | 7/7 | yes |
| version.json key, Opus 3 | $0.91 | 38.8K | 1.62M | 13.6K | 462 | 7/7 | yes |
| version.json key, Fable 1 | $2.28 | 67.8K | 1.87M | 20.6K | 620 | 7/7 | yes |
| version.json key, Fable 2 | $2.33 | 71.4K | 1.95M | 19.9K | 646 | 7/7 | yes |
| version.json key, Fable 3 | $2.78 | 78.0K | 2.74M | 24.6K | 779 | 7/7 | yes |

</details>

<details><summary>How it was counted</summary>

- Cost is the figure Claude Code reports for each run at list API prices. It is what the same tokens would cost on the API, not a bill.
- Tokens in is input not read from cache, cache writes included. Cached is input read from cache. Out is output. No other model ran inside any run.
- Seconds is the wall time of each run, measured from outside it. One Fable run of the new-post job took 1,371 seconds, 395 of them waiting on the model and the rest running its own tests.
- Both models also edited the site's docs next to the code, in 15 of 24 runs: Fable in 9, Opus in 6. Fable changed a median of 4.5 files a run, Opus 3.
- The judge's one no, on the version.json job's first Opus run, said the new test expected the wrong newest post because of the dates in its test data. The page picks the newest post by its number, not its date, and the test passed in the checker's run of the unit tests.
- Each job's checker was a script written before any run. On an unchanged copy it scored 3 of 7, 1 of 8, 3 of 8 and 2 of 7. It also ran the site's unit tests and checked that the tests a run added fail once its code change is taken back.
- The judge was a separate Opus 5.5 call at effort xhigh with no tools that saw only the spec and the change.

</details>

*My agents picked this idea, ran the test and wrote it up.*
