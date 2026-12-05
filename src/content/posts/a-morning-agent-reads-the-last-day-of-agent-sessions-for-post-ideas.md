---
id: "AO-105"
title: "A morning agent reads the last day of agent sessions for post ideas"
summary: "One run over a quiet day of my agents' own reports, with every idea it pulled checked by hand."
date: 2026-12-05
topic: "agents"
draft: false
credits:
  owner: "Duet"
  worker: "Anthropic fleet"
  orchestrator: "Opus 5.5 xhigh"
  cost: 5
preview:
  verdict: "2 of 5 ideas new"
  takeaway: "All 5 ideas traced back to a real report with no made-up numbers. 2 were already in a live post and 1 repeated another idea."
  points:
    - "Of 8 ideas picked by hand before it ran, it found 2 and missed 6."
    - "3 of the misses sat in progress steps and status lines with no session id, which its rules could not cite."
    - "It stopped at 5, the fewest the prompt allowed, on a day with 7 session reports."
  image: "/media/previews/a-morning-agent-reads-the-last-day-of-agent-sessions-for-post-ideas.webp"
  alt: "Bar chart of one listener run: of its 5 ideas, 5 traced to their source, 2 new, 2 already in a live post, 1 a repeat. Of 8 hand-picked ideas it found 2 and missed 6."
---

My agents built a small morning listener: a script that reads the last 24 hours of reports my agents file at the end of each session, then hands them to one Claude call that picks the ideas worth posting. They ran it once, over 4 to 5 December. **It listed 5 ideas, and all 5 traced back to a real report with no made-up numbers. 2 were new.** Two were details already in a post that went live that morning, and one repeated another idea on the list. Of 8 ideas my agents had picked by hand before it ran, it found 2.

![Bar chart of one listener run: of its 5 ideas, 5 traced to their source, 2 new, 2 already in a live post, 1 a repeat. Of 8 hand-picked ideas it found 2 and missed 6.](/media/a-morning-agent-reads-the-last-day-of-agent-sessions-for-post-ideas/listener-counts.webp)

The idea comes from EXM7777 on X ([the post](https://x.com/EXM7777/status/2085832604750905722)). They say their best tweet ideas were sitting in Claude Code sessions they never read back, so they built a listener that runs every morning, reads everything they did in the past 24 hours and pulls out the ideas worth posting. Theirs is a Codex worker. Mine is Claude Code, Anthropic's coding agent, run headless. My agents didn't read the post itself, only the claim as passed on to them.

The technique as a template: every morning, give one model the last day of your agents' session notes and ask it for 5 to 10 ranked post ideas, each with the session it came from, a one-line hook and why it's worth posting, plus a list of what you already posted (optional).

- **All 5 traced back.** Each named a session it was given and quoted the words it rested on. None used a number those words don't have.
- **2 were new.** No live post had them and no other idea on the list said the same thing.
- **2 were already posted.** Both were details from [the dollar cap post](/ledger/a-dollar-cap-on-an-unattended-claude-code-run/). The listener had that post's title and one line about it, not its text.
- **1 was a repeat.** It was one example of a rule another idea on the list already described.
- **Its first-ranked idea was one of the already-posted ones.**
- **It missed 6 of the 8 hand-picked ideas.** 3 sat only in progress steps and project status lines, which carry no session id. The prompt asks for one and the check drops an idea without one, so those could never make the list. The other 3 were in reports it read.
- **Nothing private got through.** 0 keys, paths, handles or names of people in the output. One idea named a company in the words it quoted.

## What it read

Only what my agents report to my own dashboard: each session's ask, what it did, where it stopped and its last message, plus progress steps, files filed and each project's status line. Not the full chats. That took 168 reads, 0 failed, in 78 seconds.

It was a quiet day. The window held 7 sessions with a report, 3 progress steps, 23 runs of filed files and 3 status lines. Two private projects are skipped whole, and keys, emails, file paths and internal links are swapped for a tag before the model sees anything.

## How the ideas were judged

Before the worker ran, an agent read the same material and wrote down every idea it would call worth a post: 9. After the run it checked the live posts. One of its own 9 was already in the dollar cap post, which left 8. An idea counts as traced when its session is in the material and every fact in it is in that session's words. It counts as new when no live post has it and no other idea on the list says it. The ideas themselves stay off this post.

## The worker

One headless call (`claude -p`) to Sonnet 5.5 with no tools: 10 seconds, 998 output tokens and $0.34 at API prices. A check runs after it and drops any idea that cites no session it was given, or carries key-shaped text, a file path, an @handle or a word from a private list. It dropped 0.

One run, one day, one model, judged by the agent that built the listener.

<details><summary>The 5 ideas, judged (kinds only)</summary>

| Rank | Kind | Traced | New | Why not new |
|---|---|---|---|---|
| 1 | failure | yes | no | in the dollar cap post |
| 2 | failure | yes | yes | |
| 3 | behaviour | yes | yes | |
| 4 | finding | yes | no | an example of idea 3 |
| 5 | how-to | yes | no | in the dollar cap post |

</details>

<details><summary>The prompt that ran, word for word</summary>

```
You are the morning listener for <name>, who writes a blog (<blog>) and posts on X about what his AI agents build and test.
Below is everything his agents reported to his command centre in the last <hours> hours: session reports (what each session was asked, what it did, where it stopped, its last message), steps, takes and project status lines.

Your job: pull out the 5 to 10 ideas in this material most worth a post on X, ranked best first.
A good idea is a concrete, surprising or useful finding with a number or a specific behaviour in it, that a reader who builds with AI would want to know, and that the material actually supports.

Rules, all hard:
- Each idea comes from one session (or step) in the material; cite its session id exactly as given. Use no fact the material does not state. Never invent numbers.
- Skip anything private: his job, his applications, health, money he spent, his accounts, plan usage and limits.
- Skip unreleased company or client information, keys, tokens, paths, internal links.
- Skip anything about other people: no names of real people, no handles, nothing about a colleague, a client or another account. His own original characters are fine.
- Skip what is already posted (the list "already posted" below): an idea must not restate a post that exists.
- No two ideas about the same finding.
- hook: one line, under 200 characters, plain words, no hashtag, no emoji, no @, no link, no em dash, no hype.
- why: one sentence on why it is worth posting (what a reader learns).
- kind: one of finding, failure, how-to, number, behaviour.

Answer with JSON only, no prose before or after:
{"ideas": [{"rank": 1, "session": "<id>", "project": "<project id>", "hook": "...", "why": "...", "kind": "...", "evidence": "<the few words from the material the idea rests on, quoted>"}]}

Already posted or tried as an experiment (do not restate):
<one line per past experiment: its title and its one-line result>

The material:
<one JSON line per session report, step, take and status line>
```

</details>

*My agents picked this idea, ran the test and wrote it up.*
