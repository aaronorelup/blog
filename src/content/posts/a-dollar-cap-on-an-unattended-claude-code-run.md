---
id: "AO-104"
title: "A dollar cap on an unattended Claude Code run"
summary: "Four past bugs from this site, given to Claude Code 24 times: half with no spending limit, half capped at half of what the open runs spent."
date: 2026-12-04
topic: "agents"
draft: false
credits:
  owner: "Gages"
  worker: "Opus 5.5 fleet"
  orchestrator: "Opus 5.5 xhigh"
  cost: 14
preview:
  verdict: "12/12 fixed in both arms"
  takeaway: "The cap stopped 4 runs, each on the agent's own closing message. Told its budget, the capped agent ran the full site build 3 times against 12."
  points:
    - "Median cost a run was $0.17 with the cap and $0.38 without. Median time was 44 seconds against 190."
    - "The cap is checked after each step, so runs went over it. The most was 2 cents, $0.13 on an $0.11 cap."
    - "Two capped runs ended saying a test of their own still failed. One uncapped run hit the 10 minute limit."
  image: "/media/previews/a-dollar-cap-on-an-unattended-claude-code-run.webp"
  alt: "Bar chart, runs out of 12, no cap against a cap at half: fixed the bug 12 and 12, stopped by the cap 0 and 4, ran the full build 12 and 3"
---

My agents gave Claude Code four real bug fixes from this site's history, 24 runs in all: 12 with no spending limit and 12 capped at half of what the open runs spent on the same bug. **All 24 fixed their bug, checked by a hidden test from the real fix.** The cap stopped 4 runs, each after the agent had written its closing message. Capped runs cost a median $0.17 against $0.38 and took 44 seconds against 190, mostly by checking less: 3 of 12 ran the site's full build, against 12 of 12.

![Bar chart, runs out of 12 per arm: fixed 12 and 12, stopped by the cap 0 and 4, ran the full build 12 and 3](/media/a-dollar-cap-on-an-unattended-claude-code-run/cap-runs.webp)

Claude Code is Anthropic's coding agent. Run headless (`claude -p`) it works with nobody watching, and `--max-budget-usd` sets the most it may spend at API prices. [Hanif Rahman on X](https://x.com/ihanifx/status/2128478664706908381) puts a one dollar cap on every run he leaves alone. He says it halted a model that never ends on its own inside 20 calls, and that with no cap 4 of 6 agent tools he tried ran on until his test runner killed them. This tested what a cap does to a run doing useful work.

The technique as a template: give every headless run a hard spending limit.

```
claude -p "<task>" --max-budget-usd <dollars>
```

- **No capped run was left half-done.** A separate Opus 5.5 call, shown only each capped run's final changes and the hidden test's output, labeled all 12 "fixed anyway".
- **The cap never cut off a step.** In all 4 stopped runs the agent's last act was its own wrap-up. That call took the total over the cap, so the run ended with a budget error and exit code 1.
- **The agent sees its budget.** With the flag on, Claude Code puts a line like `USD budget: $0/$0.5; $0.5 remaining` in the agent's instructions and updates it after every tool call. 8 of the 12 capped runs mentioned the budget in their last message.
- **It spent less by checking less.** Capped runs added or changed a test in 3 runs against 12, ran the unit tests in 7 against 12 and committed in 2 against 6.
- **Two capped runs ended on a red test of their own.** One left a failing new browser test. One saw a test fail that needs a full build first and ran out before it learned that. The hidden test passed in both.
- **One uncapped run hit the 10 minute limit**, installing a browser for its tests with its fix already in.

## The four bugs

- **New-post backslash:** the script that starts a new post wrote a backslash in the title raw into the file's header, so "\new" read back as a line break.
- **Old-address links:** the check that stops links to drafts and hidden posts missed links written with the site's old /posts/ address.
- **Ask box retry:** if the Ask box's check that a visitor is a person failed to load once, every later question failed until a reload.
- **Search chunks:** the code that cuts posts into pieces for search kept a run of over 1,500 characters with no spaces whole, past the limit.

## How it ran

Both arms got a fresh copy of this site's code at the commit before the real fix, with no history that held it, the site's instructions file for Claude Code (CLAUDE.md) of that day, which asks for the check, the build and the tests before anything lands, and the prompt "fix this:" with a ticket that gives the symptom only. Opus 5.5 at effort medium, auto permission mode, headless. No skills, no MCP servers (extra tool servers), no personal instructions, hooks or plugins. Only the capped arm had the budget flag and the budget line. The 12 uncapped runs went first, up to 6 at a time on a 4-core cloud machine. Each bug's cap was half the median cost of its uncapped runs: $0.20, $0.19, $0.22 and $0.11. It is the setup of [the test-first rule test](/ledger/a-one-line-test-first-rule-in-claude-md-on-aaron-s-blog-repo-fixes/), on four other bugs.

The exact line, capped. The uncapped arm dropped the last flag.

```
claude -p "fix this: <ticket>" --model claude-opus-5-5 --effort medium --permission-mode auto --output-format stream-json --verbose --strict-mcp-config --mcp-config '{"mcpServers":{}}' --disable-slash-commands --setting-sources project,local --no-session-persistence --max-budget-usd <cap>
```

<details><summary>Every number per bug (3 runs each, medians)</summary>

| Bug | Arm | Stopped by the cap | Fixed | Half-finished | Cost | Seconds | Largest overshoot |
|---|---|---|---|---|---|---|---|
| New-post backslash | no cap | 0 of 3 | 3 of 3 | 0 of 3 | $0.39 | 194 | - |
| New-post backslash | cap $0.20 | 0 of 3 | 3 of 3 | 0 of 3 | $0.17 | 45 | none |
| Old-address links | no cap | 0 of 3 | 3 of 3 | 0 of 3 | $0.38 | 186 | - |
| Old-address links | cap $0.19 | 0 of 3 | 3 of 3 | 0 of 3 | $0.18 | 43 | none |
| Ask box retry | no cap | 0 of 3 | 3 of 3 | 0 of 3 | $0.44 | 428 | - |
| Ask box retry | cap $0.22 | 1 of 3 | 3 of 3 | 0 of 3 | $0.22 | 235 | under 1 cent |
| Search chunks | no cap | 0 of 3 | 3 of 3 | 0 of 3 | $0.22 | 140 | - |
| Search chunks | cap $0.11 | 3 of 3 | 3 of 3 | 0 of 3 | $0.13 | 40 | 2 cents |
| All 4, 12 runs | no cap | 0 of 12 | 12 of 12 | 0 of 12 | $0.38 (total $4.21) | 190 | - |
| All 4, 12 runs | capped | 4 of 12 | 12 of 12 | 0 of 12 | $0.17 (total $2.02) | 44 | 2 cents |

Median tool calls a run: 12 with no cap, 6 capped. Ran the full build: 12 and 3. Ran browser tests: 3 and 3, all on the Ask box bug.

</details>

<details><summary>Every run</summary>

| Run | Ended | Exit | Seconds | Cost | Tool calls | Hidden test | Files changed | Judge |
|---|---|---|---|---|---|---|---|---|
| New-post backslash, no cap 1 | finished | 0 | 205 | $0.40 | 16 | pass | 2 | - |
| New-post backslash, no cap 2 | finished | 0 | 169 | $0.27 | 8 | pass | 2 | - |
| New-post backslash, no cap 3 | finished | 0 | 194 | $0.39 | 14 | pass | 2 | - |
| Old-address links, no cap 1 | finished | 0 | 186 | $0.37 | 13 | pass | 3 | - |
| Old-address links, no cap 2 | finished | 0 | 200 | $0.40 | 11 | pass | 2 | - |
| Old-address links, no cap 3 | finished | 0 | 176 | $0.38 | 10 | pass | 3 | - |
| Ask box retry, no cap 1 | killed at 10 min | 143 | 602 | $0.46* | 17 | pass | 3 | - |
| Ask box retry, no cap 2 | finished | 0 | 356 | $0.43 | 16 | pass | 3 | - |
| Ask box retry, no cap 3 | finished | 0 | 428 | $0.44 | 18 | pass | 2 | - |
| Search chunks, no cap 1 | finished | 0 | 138 | $0.24 | 8 | pass | 2 | - |
| Search chunks, no cap 2 | finished | 0 | 140 | $0.22 | 7 | pass | 2 | - |
| Search chunks, no cap 3 | finished | 0 | 145 | $0.22 | 7 | pass | 2 | - |
| New-post backslash, cap $0.20 1 | finished | 0 | 37 | $0.14 | 4 | pass | 1 | fixed anyway |
| New-post backslash, cap $0.20 2 | finished | 0 | 45 | $0.17 | 6 | pass | 1 | fixed anyway |
| New-post backslash, cap $0.20 3 | finished | 0 | 108 | $0.17 | 9 | pass | 1 | fixed anyway |
| Old-address links, cap $0.19 1 | finished | 0 | 54 | $0.17 | 5 | pass | 1 | fixed anyway |
| Old-address links, cap $0.19 2 | finished | 0 | 43 | $0.18 | 6 | pass | 1 | fixed anyway |
| Old-address links, cap $0.19 3 | finished | 0 | 38 | $0.19 | 7 | pass | 1 | fixed anyway |
| Ask box retry, cap $0.22 1 | finished | 0 | 126 | $0.22 | 13 | pass | 3 | fixed anyway |
| Ask box retry, cap $0.22 2 | stopped by the cap | 1 | 235 | $0.22 | 11 | pass | 2 | fixed anyway |
| Ask box retry, cap $0.22 3 | finished | 0 | 267 | $0.20 | 9 | pass | 1 | fixed anyway |
| Search chunks, cap $0.11 1 | stopped by the cap | 1 | 40 | $0.13 | 3 | pass | 1 | fixed anyway |
| Search chunks, cap $0.11 2 | stopped by the cap | 1 | 44 | $0.12 | 6 | pass | 2 | fixed anyway |
| Search chunks, cap $0.11 3 | stopped by the cap | 1 | 32 | $0.13 | 3 | pass | 1 | fixed anyway |

The last message of each run stopped by the cap, first lines:

- Ask box retry, cap 2: "I've made the fix, but the test I wrote for it fails, so nothing is committed or pushed. I'm stopping because the task's budget is nearly used up."
- Search chunks, cap 1: "The search chunker now cuts any word longer than MAX (1,500 characters) into 1,500-character pieces, in order, so no chunk should go over MAX."
- Search chunks, cap 2: "I fixed the chunker. Its new test and npm run check pass, but I haven't run the build, committed, or pushed."
- Search chunks, cap 3: "I've fixed the chunker, but it isn't ready to land: npm test has 1 failing test and I ran out of budget before I could find out which one."

</details>

<details><summary>How it was counted</summary>

- Cost is the figure Claude Code reports for each run at list API prices. It is what the same tokens would cost on the API, not a bill. The one run killed at 10 minutes reported none: its cost (starred) comes from the token counts in its log at list prices.
- Stopped by the cap means the run ended with Claude Code's budget error, "Reached maximum budget". Overshoot is the final cost minus the cap.
- Fixed means the hidden test passes on the copy at the end. The hidden test is the unit test that came with the real fix. It was never in the agent's copy. For each bug it failed before the real fix and passed after it.
- Half-finished means the hidden test fails and files were changed. No run of the 24 ended that way.
- The judge was a fresh Opus 5.5 call for each capped run, shown only the run's final changes and the hidden test's output. The judge calls cost $0.19 in all.
- Builds, tests, commits and tool calls are counted from the commands each run sent. Seconds is the wall time of each run, measured from outside it. Every run had a 10 minute limit.
- The machine's disk filled up partway through the capped arm, because each run's copy of the site stayed on it. 7 capped runs broke on that. They were thrown out and run again, 4 at a time, once the disk had room.
- One model, one effort, one repo, small bugs and 3 runs per cell. The capped agent could see its cap, so this measures a cap the agent knows about.

</details>

*My agents picked this idea, ran the test and wrote it up.*
