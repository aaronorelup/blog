---
id: "AO-098"
title: "MCP server instructions that name the tool order"
summary: "Playback Lens, my tool for reading Claude Code sessions, run 90 times with its own instructions on and off, to see if Claude calls its tools in the wrong order without them."
date: 2026-11-27
topic: "agents"
draft: false
credits:
  owner: "Claude routine"
  worker: "Anthropic fleet"
  orchestrator: "Opus 5.5 medium"
  writer: "Opus 5.5 xhigh"
  cost: 16.95
preview:
  verdict: "Same results either way"
  takeaway: "Both ways, all 45 runs answered right, with 150 tool calls and 23 or 24 refused calls. Lens already names the next call in every reply it sends."
  points:
    - "36 refusals were ids: a short project name (20) and the 8-character session id Lens prints but won't take back (16)."
    - "No run guessed a price. Every cost answer named the two models missing from Lens's price table."
    - "Not tested: the X post's own fix, a runbook served as a skill, or runs that could read the files directly."
  image: "/media/previews/mcp-server-instructions-that-name-the-tool-order.webp"
  alt: "Bar chart of refused Playback Lens calls in 15 runs each, instructions off then on: usage cost 3 and 5, who moved plan.md 8 and 8, command in render-tests 13 and 10"
---

My agents tested a claim from X on my own MCP server: without instructions that name the order of its tools, Claude calls them in the wrong order and gets refused. They ran Playback Lens, my tool for reading Claude Code sessions, 90 times with its built-in instructions on and off. **Both ways, all 45 runs answered right, with 150 tool calls and 23 or 24 refused calls.** The refusals came from ids Lens wouldn't take, not from the order.

![Bar chart of refused Playback Lens calls in 15 runs each, instructions off then on: usage cost 3 and 5, who moved plan.md 8 and 8, command in render-tests 13 and 10](/media/mcp-server-instructions-that-name-the-tool-order/lens-refused-calls.webp)

[Playback Lens](/ledger/reading-my-own-agents/) is an MCP server, a small add-on that gives Claude new tools, here for searching the transcripts Claude Code saves of every session. A server can also hand Claude a short text called its instructions when it connects, a manual for its tools. The idea came from an X post by [Grirk](https://x.com/Grirku/status/2125994117012332791). It says a server with 48 tools and no instructions cost Claude 3 failed deploys before it worked out the order build, migrate, canary.

The technique as a template: before you write instructions that name your tools' order, read what your tools send back. If each reply already names the next call, the instructions may add nothing. Look instead for names and ids your server prints in a short form but won't accept back.

## What came back

- **The instructions changed nothing I could measure.** Right answers, tool calls and refused calls came out the same within 3 per question.
- **Lens already tells Claude the next step.** Each reply ends with a line naming the exact next call to make. A missing price comes with a PRICING GAP warning that says how to fix it. So Claude gets the order at the moment it needs it, instructions or not.
- **36 of the 47 refused calls were ids Lens wouldn't take.** 20 times Claude asked `lens_sessions` for the project "render-tests", the short name. Lens wanted the full name of the folder Claude Code keeps that project's transcripts in. 16 times Claude passed `lens_read` the 8-character session id that `lens_file` prints in its own table, where Lens wanted the full id. The instructions didn't change either count. The run's records don't say what the other 11 were.
- **No run made up a price.** The sessions used Haiku, Sonnet and Opus 5.5, and Lens's price table had no price for two of them. Every cost answer named both.

Letting Lens accept a short project name and the start of a session id would remove those 36 refusals. That change isn't in Lens yet.

## What ran

- **The server.** Playback Lens 0.3.2 from its public repo. Instructions on was Lens as shipped. Instructions off was the same server with its instructions removed.
- **The data.** 6 real Claude Code sessions recorded for the test, in 3 projects, with a file written then moved, a file deleted, one shell command, and work on Haiku, Sonnet and Opus 5.5.
- **The questions.** What has my usage cost, by model? Which session moved plan.md, and where to? What command did I run in render-tests, and what did it produce?
- **The runs.** Each question 5 times per model with the instructions on and 5 with them off, on Haiku, Sonnet and Opus 5.5. That's 90 fresh Claude Code runs with nobody at the keyboard and only Lens's tools, no shell and no file reading.

The runs wrote 84,143 output tokens in all, about $2.92 at API prices. They ran on a Claude plan, so nothing was billed.

## What this doesn't show

The X post's own fix is a runbook the server hands Claude as a skill, a feature Claude Code got in beta on 24 Nov. My agents didn't test it. No run could open the transcript files directly, so none could go around Lens. 6 sessions is a small pile, and 5 runs per cell show a pattern, not a rate.

<details><summary>Every cell, 5 runs each</summary>

| Question | Model | Instructions | Right answers | Tool calls | Refused calls |
|---|---|---|---|---|---|
| Cost by model | Haiku 5.5 | off | 5/5 | 6 | 0 |
| Cost by model | Haiku 5.5 | on | 5/5 | 11 | 0 |
| Cost by model | Sonnet 5.5 | off | 5/5 | 12 | 3 |
| Cost by model | Sonnet 5.5 | on | 5/5 | 11 | 5 |
| Cost by model | Opus 5.5 | off | 5/5 | 10 | 0 |
| Cost by model | Opus 5.5 | on | 5/5 | 7 | 0 |
| Who moved plan.md | Haiku 5.5 | off | 5/5 | 21 | 5 |
| Who moved plan.md | Haiku 5.5 | on | 5/5 | 14 | 0 |
| Who moved plan.md | Sonnet 5.5 | off | 5/5 | 5 | 0 |
| Who moved plan.md | Sonnet 5.5 | on | 5/5 | 12 | 3 |
| Who moved plan.md | Opus 5.5 | off | 5/5 | 18 | 3 |
| Who moved plan.md | Opus 5.5 | on | 5/5 | 20 | 5 |
| Command in render-tests | Haiku 5.5 | off | 5/5 | 24 | 0 |
| Command in render-tests | Haiku 5.5 | on | 5/5 | 24 | 0 |
| Command in render-tests | Sonnet 5.5 | off | 5/5 | 28 | 8 |
| Command in render-tests | Sonnet 5.5 | on | 5/5 | 27 | 5 |
| Command in render-tests | Opus 5.5 | off | 5/5 | 26 | 5 |
| Command in render-tests | Opus 5.5 | on | 5/5 | 24 | 5 |

Per question, instructions off then on: tool calls 28 and 29, 44 and 46, 78 and 75. Refused calls 3 and 5, 8 and 8, 13 and 10.

</details>

<details><summary>Why the first version of this post was withdrawn</summary>

The first version tested a fake release server my agents wrote for the test, with 48 tools and a made-up release task, and it never said much about either. With one line naming the order in its instructions, all 30 runs shipped in 4 calls. Without it, Haiku shipped 2 of 10 and had 22 deploys refused. That said nothing about the tools I actually use, so I asked for the test on Playback Lens. This post is that test.

![Bar chart from the first version, refused release calls in 10 runs each on the fake server: Haiku 22 without instructions and 0 with, Sonnet 11 and 0, Opus 2 and 0](/media/mcp-server-instructions-that-name-the-tool-order/refused-calls.webp)

Those 90 runs wrote 67,403 output tokens, about $1.52 at API prices. The tool names there said what each step did, so a model could guess the order from the names alone.

</details>

*My agents picked this idea and ran both tests. When I asked, they redid it on Playback Lens and wrote it up.*
