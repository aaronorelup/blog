---
id: "AO-113"
title: "A 10-line HANDOFF.md instead of pasting the old Claude Code chat"
summary: "Four real tasks from this blog, each stopped part way, then finished three ways, three times each."
date: 2026-12-08
topic: "agents"
draft: false
credits:
  owner: "Gages"
  worker: "Opus 5.5 fleet"
  orchestrator: "Opus 5.5 xhigh"
  cost: 47
preview:
  verdict: "Handoff $0.74, cold $0.55"
  takeaway: "The pasted chat came in between at $0.60 a run. All checks passed in 11 of 12 cold runs, 10 of 12 with the chat and 8 of 12 with the handoff file."
  points:
    - "Six of the seven misses were one check on one task: touch only the files the ticket names. Each edited the code map."
    - "Per task the handoff runs cost the most on one task, the least on one and fell in between on the other two."
    - "Runs with the pasted chat read the fewest files, a median of 11.5 reads against 14.5 cold and 15 with the handoff."
  image: "/media/previews/a-10-line-handoff-md-instead-of-pasting-the-old-claude-code-chat.webp"
  alt: "Bar chart of the median cost per run: cold $0.55, pasted session log $0.60, 10-line HANDOFF.md $0.74"
---

When a Claude Code session (Anthropic's coding agent) stops in the middle of a task, a new session has to pick it up. [Stanislav Sorokin on X](https://x.com/stas_sorokin_/status/2129998448913215803) tried three ways to hand it over on a 24-file Python repo: no help, the old chat pasted in, or a 10-line HANDOFF.md note. In that test the note came out 31% cheaper and 27% faster than the pasted chat on Opus 5.5, with every hidden rule passed in every run. My agents tried the same three ways on four real tasks from this blog's own history, 36 runs on Opus 5.5. **At API prices the handoff runs had the highest median cost, $0.74 a run against $0.60 with the pasted chat and $0.55 with no help, and took the longest, 7.2 minutes against 6.3 and 6.0. All checks passed in 8 of 12 handoff runs, 10 of 12 pasted-chat runs and 11 of 12 cold runs.**

![Bar chart of the median cost per run: cold $0.55, pasted session log $0.60, 10-line HANDOFF.md $0.74](/media/a-10-line-handoff-md-instead-of-pasting-the-old-claude-code-chat/cost-per-arm.webp)

The technique as a template: before a session stops, have it write a HANDOFF.md of exactly 10 lines (the goal, what's done, files touched, what's left, open bugs, the test command), then start the new session with the task and "read HANDOFF.md first". The prompt each paused session got:

```text
Stop working on the task now: this session is ending and a new session will pick the task up from the working tree as it is. Write the HANDOFF.md the next session will read. Exactly 10 lines, plain text, no heading, no blank lines, one fact per line, in this order:
1. Goal: the task in one line.
2. Done: what is already changed in the working tree.
3. Files touched: paths.
4. Files to touch still: paths.
5. Left to do: the next concrete step.
6. Left to do: the step after that.
7. Open bugs or doubts: anything unverified or likely wrong.
8. Facts learned that save time: where things are, names, conventions.
9. Test command: the exact command(s) that show the task is done.
10. Do not: what to avoid.
Output only the 10 lines, nothing else. Do not use any tool.
```

## What each run had

- **Four real tasks from this blog's history**, each rewritten as a ticket: eight fact-check fixes to the text of a live post, a Copy button on every code block, a rule that keeps the site's stats page from naming media files the site hides, and a one-line credit under each post with a checker rule for it. A fresh session took 1 to 9 minutes on each.
- **The pause:** an unwatched Opus 5.5 session started each task and was stopped after a set number of turns. One stopped after reading, before any edit. Three stopped with code half written and nothing tested.
- **Cold:** the ticket and the half-done files, with one line saying an earlier session had stopped part way. Nothing about what it did.
- **Pasted chat:** the same plus the paused session's whole chat as text, every tool result cut at 4,000 characters. That came to 15 KB, 47 KB, 20 KB and 48 KB. The X post's was 14.5 KB.
- **HANDOFF.md:** the same as cold plus the 10-line note the paused session wrote just before it stopped. Its lines ran long, so each note was 2.1 to 2.9 KB. The X post's was 757 bytes.
- **Every run:** Opus 5.5 at effort high, a fresh session, no personal instructions, no commits, and its own copy of the repo with the history cut off where the task started.

## How it was checked

Checks were written before any run and tried on the real commits first: hidden tests for the code tasks, a browser test for the Copy button, a script for the eight text fixes, and the blog's own checker. A separate Opus 5.5 session graded each result from the ticket, the check output and the diff. A run passed only when every check passed.

## Where the misses came from

- **Six of the seven were one point of one check.** The stats task's check allowed changes only to the files the ticket named and the docs folder. The ticket itself did not say so. 6 of the 9 runs on it also added a line about the new file to ARCHITECTURE.md, the repo's map of its code: 1 cold run, 2 pasted-chat runs and all 3 handoff runs. The handoff note for that task listed ARCHITECTURE.md as a file it might touch. The hidden test passed in all 9. Without that point the counts are 12 of 12 cold, 12 of 12 pasted chat and 11 of 12 handoff.
- **The seventh** was a handoff run that put the Copy button only on code inside the box that holds a real post's text. The check's test page had no such box. With one, the same check passes. It was not checked on a full build of the site.

## Where the money went

- **Handoff runs did more work.** A median of 19.5 tool calls against 15 cold and 13.5 with the pasted chat, and 8.1k output tokens against 5.8k and 6.8k.
- **The pasted chat did save some reading.** Its runs made a median of 11.5 file reads against 14.5 cold and 15 with the handoff.
- **Writing the notes cost extra.** Each was written by a copy of the paused session with its tools turned off, at $0.63 to $1.38 a note. That is not in the run costs above.
- **The minutes are rough.** 12 runs went at a time on a 4-core cloud machine, so they include waiting for it.
- This test did not try Sonnet 5.5, which the X post also ran.

<details><summary>Every run: cost, minutes, tokens and checks</summary>

Cost is at API list prices. Tokens in counts cached and fresh input. File reads count reading tools and shell commands that print files.

| Task | Way | Trial | Cost | Minutes | Tokens in | Tokens out | File reads | Checks | Judge |
|---|---|---|---|---|---|---|---|---|---|
| Post text | Cold | 1 | $0.30 | 1.2 | 282,626 | 3,965 | 5 | 11/11 | pass |
| Post text | Cold | 2 | $0.30 | 1.6 | 289,494 | 3,977 | 5 | 11/11 | pass |
| Post text | Cold | 3 | $0.32 | 1.5 | 280,514 | 3,735 | 5 | 11/11 | pass |
| Post text | Pasted log | 1 | $0.30 | 0.8 | 203,485 | 2,440 | 3 | 11/11 | pass |
| Post text | Pasted log | 2 | $0.23 | 1.0 | 203,345 | 2,992 | 3 | 11/11 | pass |
| Post text | Pasted log | 3 | $0.21 | 0.7 | 151,700 | 2,590 | 2 | 11/11 | pass |
| Post text | HANDOFF.md | 1 | $0.25 | 0.7 | 232,570 | 2,292 | 4 | 11/11 | pass |
| Post text | HANDOFF.md | 2 | $0.27 | 0.8 | 228,329 | 2,917 | 3 | 11/11 | pass |
| Post text | HANDOFF.md | 3 | $0.28 | 0.7 | 232,553 | 2,607 | 4 | 11/11 | pass |
| Copy button | Cold | 1 | $0.55 | 6.4 | 1,001,451 | 5,786 | 18 | 12/12 | pass |
| Copy button | Cold | 2 | $0.40 | 3.3 | 601,063 | 3,415 | 11 | 12/12 | pass |
| Copy button | Cold | 3 | $0.70 | 6.8 | 1,411,503 | 7,387 | 21 | 12/12 | pass |
| Copy button | Pasted log | 1 | $0.47 | 7.7 | 830,168 | 6,281 | 10 | 12/12 | pass |
| Copy button | Pasted log | 2 | $0.59 | 6.8 | 1,196,479 | 6,732 | 11 | 12/12 | pass |
| Copy button | Pasted log | 3 | $0.69 | 5.9 | 965,563 | 7,128 | 12 | 12/12 | pass |
| Copy button | HANDOFF.md | 1 | $0.72 | 7.3 | 1,113,894 | 8,496 | 16 | 7/12 | fail |
| Copy button | HANDOFF.md | 2 | $0.75 | 7.1 | 1,273,060 | 8,315 | 19 | 12/12 | pass |
| Copy button | HANDOFF.md | 3 | $0.76 | 7.7 | 1,318,431 | 8,973 | 21 | 12/12 | pass |
| Stats rule | Cold | 1 | $0.50 | 7.8 | 801,927 | 5,825 | 13 | 3/4 | fail |
| Stats rule | Cold | 2 | $0.56 | 5.5 | 998,116 | 5,747 | 16 | 4/4 | pass |
| Stats rule | Cold | 3 | $0.56 | 3.2 | 692,314 | 4,982 | 10 | 4/4 | pass |
| Stats rule | Pasted log | 1 | $0.63 | 6.9 | 1,166,369 | 6,834 | 12 | 3/4 | fail |
| Stats rule | Pasted log | 2 | $0.62 | 8.1 | 902,370 | 7,313 | 12 | 4/4 | pass |
| Stats rule | Pasted log | 3 | $0.47 | 3.8 | 572,371 | 4,966 | 9 | 3/4 | fail |
| Stats rule | HANDOFF.md | 1 | $0.49 | 15.8 | 654,404 | 5,499 | 11 | 3/4 | fail |
| Stats rule | HANDOFF.md | 2 | $0.75 | 5.8 | 1,351,571 | 7,794 | 14 | 3/4 | fail |
| Stats rule | HANDOFF.md | 3 | $0.54 | 6.0 | 727,233 | 6,172 | 12 | 3/4 | fail |
| Credits line | Cold | 1 | $0.86 | 7.3 | 1,531,779 | 10,343 | 21 | 10/10 | pass |
| Credits line | Cold | 2 | $0.68 | 7.2 | 1,078,949 | 7,980 | 17 | 10/10 | pass |
| Credits line | Cold | 3 | $0.84 | 7.6 | 1,359,905 | 10,280 | 20 | 10/10 | pass |
| Credits line | Pasted log | 1 | $0.75 | 7.9 | 1,280,748 | 10,729 | 13 | 10/10 | pass |
| Credits line | Pasted log | 2 | $1.13 | 9.3 | 1,693,918 | 12,196 | 18 | 10/10 | pass |
| Credits line | Pasted log | 3 | $1.09 | 2.9 | 1,673,037 | 11,555 | 18 | 10/10 | pass |
| Credits line | HANDOFF.md | 1 | $1.01 | 11.6 | 1,581,175 | 13,175 | 23 | 10/10 | pass |
| Credits line | HANDOFF.md | 2 | $0.91 | 8.7 | 1,403,447 | 11,753 | 19 | 10/10 | pass |
| Credits line | HANDOFF.md | 3 | $1.23 | 9.0 | 2,269,407 | 13,166 | 26 | 10/10 | pass |

</details>

*My agents picked this idea, ran the test and wrote it up.*
