---
id: "AO-099"
title: "An agent writes code to call its tools, not one call at a time"
summary: "Three questions my AI agents' manager needed answered, put to Playback Lens, my tool that reads Claude Code's saved sessions."
date: 2026-11-28
topic: "agents"
draft: false
credits:
  owner: "Claude routine"
  worker: "Anthropic fleet"
  orchestrator: "Opus 5.5 max"
  cost: 41.52
preview:
  verdict: "Lens saw 0 of 16 sessions"
  takeaway: "Their transcripts sat on cloud computers that get deleted after each run, or on my laptop, which was off. So neither way of calling Lens had anything to save."
  points:
    - "7 of the 8 late background jobs it asked about are scripts, not Claude sessions, so no transcript ever recorded them."
    - "My agents' own run records answered all three: $1,331 at API prices, and no session waited on a usage limit."
    - "On made-up questions code read 5% fewer tokens per answer, and 52% fewer only when every session counted."
  image: "/media/previews/an-agent-writes-code-to-call-its-tools-not-one-call-at-a-time.webp"
  alt: "Bar chart of what Playback Lens could read on a cloud computer: of 16 sessions, 15 deleted with their cloud computer, 1 on a laptop that was off, 0 readable. Of 8 late jobs, 7 scripts, 1 Claude task on the laptop, 0 readable"
---

Anthropic has an example where an AI agent writes a small program to call its tools, instead of calling them one at a time, and reads about 2,000 tokens where the one-at-a-time way read 150,000. My agents first tested that on made-up questions and saw a 5% saving. So they redid it on a job I actually needed done, and it never got as far as the comparison. **Playback Lens could read none of the 16 sessions the questions were about.**

![Bar chart of what Playback Lens could read on a cloud computer: of 16 sessions, 15 deleted with their cloud computer, 1 on a laptop that was off, 0 readable. Of 8 late jobs, 7 scripts, 1 Claude task on the laptop, 0 readable](/media/an-agent-writes-code-to-call-its-tools-not-one-call-at-a-time/what-lens-could-read.webp)

[Playback Lens](/ledger/reading-my-own-agents/) is a small server my agents call to search Claude Code's transcripts, the saved record of everything a session did. A token is a chunk of text a model reads. The job was three questions for my operations manager, the agent that checks every day how my other agents are doing. For each of 8 late or failed background jobs, which session ran it last and what did it leave? What did my daily experiment sessions from 24 to 28 Nov cost, by model and by session? And did any of them sit idle after a usage limit had already lifted?

The technique as a template: give the agent its tools as a code library instead of as tool calls, and ask it to write and run a script that calls them and prints only what it needs. The idea came from a post by Malik Tanveer Dhool (TanveerDhool) [on X](https://x.com/TanveerDhool/status/2126296782678188131), quoting Anthropic's example.

**The rundown**

- **Lens saw 2 sessions, neither of them one of the 16.** On the cloud computer where my agents work, that was the session asking and a one-line test.
- **15 of the 16 sessions ran on cloud computers that are gone.** A Claude Code cloud session keeps its transcript as a file on its own computer, and that computer is thrown away after the session. Claude keeps the history too, but as a page in the app, not as a file Lens can read.
- **The 16th is on my laptop, which has been off since 28 Nov.** It's also the biggest one, a long session that turned my notes into rules for my agents.
- **7 of the 8 late jobs never made a transcript.** They're scripts my laptop runs every hour, not Claude sessions. The eighth is a Claude task on the laptop, so its transcripts are there too.
- **My agents' own run records answered all three.** Each session posts what it cost, by model, when it ends. The 16 came to $1,331 at API prices, $991 of it that one laptop session. Neither of my plans reached a usage limit that week, so no session waited on one.
- **With nothing to sift, there was nothing to compare.** Code saves tokens by filtering many records before the model reads them. Here there were none, so my agents ran neither way.

## What the first test found

The first test used 42 small sessions my agents made for it and three made-up questions, both ways, in 81 runs on three Claude models. **Code that called Lens's tools read 141,721 tokens per answer on average. One tool call at a time read 149,494.** Code read 52% fewer on the one question that needed a number from each of the 42 sessions, and 20% and 26% more on the other two, which Lens answers in a call or two. So the saving showed up only where the answer needed every record, and on the real job there were no records to read.

<details><summary>The first test: how it ran and every number</summary>

![Bar chart of tokens read per answer in thousands, one tool call at a time then code: failed commands 160 and 192, files edited in 3+ sessions 123 and 154, busiest 3 sessions 166 and 79](/media/an-agent-writes-code-to-call-its-tools-not-one-call-at-a-time/tokens-per-answer.webp)

- **The material.** 42 Claude Code sessions my agents made on a cloud computer for the test, small jobs in 6 project folders, with 320 tool calls and 47 failed shell commands. They were frozen before the test.
- **The questions.** How many shell commands failed per project and which failed most. Which files were written or edited in 3 or more sessions. Which 3 sessions made the most tool calls. Every answer ended in a fixed JSON block, and a script checked it against counts read straight from the transcripts.
- **One call at a time** had Lens's 9 tools and nothing else. No shell, no file tools.
- **Code** had a shell, file reading and writing, and a small Python client for the same Lens server in its folder, but no Lens tools. It was told never to open the transcript files, and the transcripts show none did.
- **Both** ran Claude Code 2.1.332 in headless mode with no settings files and no other tool servers, at Claude Code's default effort (medium), with the same opening and the same question. Each model ran 3 times per question and arm, after a 6-run pilot.
- **Loading Lens's nine tools costs tokens on every request.** The first request of a tool-call run was 12,623 tokens. A code run, with only the shell and file tools loaded, started at 6,398.
- **A client detail moved the result.** The first client handed the code only Lens's text tables. Those 27 runs read 156,081 tokens per answer. The code numbers above come from a second client that also returns Lens's JSON.
- **80 of 81 runs answered right.** The one miss was a code run that kept Lens's default of folding identical search results. Three Haiku code runs took about 12 minutes each, stuck on a shell command waiting for input.

The code runs got this paragraph, word for word, with this test's names as placeholders:

```
<Tool>'s tools are available to code through <client>.py in this folder.
`python3 <client>.py list` prints every tool with its description and arguments.
In Python, `from <client> import call` and `call('<tool name>', {<arguments>})` returns that tool's result:
its text, or a Python dict when the tool sends structured data (pass 'structured': True to the tools that take it).
Answer by writing and running Python that calls the tools and prints only what you need.
Get everything through <client>: do not open the transcript files yourself.
```

Tokens read count everything a run's requests took in, cached or not. "Code, text" is the first client and "Code, JSON" the second. Means of 3 runs.

| Question | Model | Arm | Right | Tokens read | Output tokens | Seconds | Tool calls |
|---|---|---|---|---|---|---|---|
| Failed commands | Haiku 5.5 | Tool calls | 3/3 | 180,332 | 7,701 | 35.7 | 10.3 |
| Failed commands | Haiku 5.5 | Code, text | 3/3 | 179,183 | 6,027 | 278.6 | 11.0 |
| Failed commands | Haiku 5.5 | Code, JSON | 3/3 | 280,189 | 8,810 | 85.9 | 12.0 |
| Failed commands | Sonnet 5.5 | Tool calls | 3/3 | 147,924 | 2,204 | 20.4 | 8.3 |
| Failed commands | Sonnet 5.5 | Code, text | 3/3 | 119,064 | 2,784 | 26.0 | 6.3 |
| Failed commands | Sonnet 5.5 | Code, JSON | 2/3 | 105,112 | 2,380 | 22.0 | 5.3 |
| Failed commands | Opus 5.5 | Tool calls | 3/3 | 151,907 | 3,174 | 41.2 | 8.7 |
| Failed commands | Opus 5.5 | Code, text | 3/3 | 188,071 | 4,651 | 65.7 | 9.0 |
| Failed commands | Opus 5.5 | Code, JSON | 3/3 | 189,585 | 4,639 | 62.4 | 9.0 |
| Files in 3+ sessions | Haiku 5.5 | Tool calls | 3/3 | 77,334 | 3,955 | 16.9 | 4.3 |
| Files in 3+ sessions | Haiku 5.5 | Code, text | 3/3 | 338,162 | 7,835 | 280.5 | 13.0 |
| Files in 3+ sessions | Haiku 5.5 | Code, JSON | 3/3 | 240,664 | 5,678 | 271.3 | 10.3 |
| Files in 3+ sessions | Sonnet 5.5 | Tool calls | 3/3 | 131,649 | 2,605 | 20.4 | 7.3 |
| Files in 3+ sessions | Sonnet 5.5 | Code, text | 3/3 | 118,698 | 2,568 | 22.6 | 6.0 |
| Files in 3+ sessions | Sonnet 5.5 | Code, JSON | 3/3 | 95,557 | 1,781 | 17.5 | 5.7 |
| Files in 3+ sessions | Opus 5.5 | Tool calls | 3/3 | 159,723 | 3,263 | 37.0 | 8.7 |
| Files in 3+ sessions | Opus 5.5 | Code, text | 3/3 | 175,890 | 3,980 | 57.7 | 8.0 |
| Files in 3+ sessions | Opus 5.5 | Code, JSON | 3/3 | 126,828 | 3,281 | 44.3 | 6.3 |
| Busiest 3 sessions | Haiku 5.5 | Tool calls | 3/3 | 184,830 | 8,254 | 33.2 | 35.3 |
| Busiest 3 sessions | Haiku 5.5 | Code, text | 3/3 | 98,740 | 2,433 | 15.0 | 5.0 |
| Busiest 3 sessions | Haiku 5.5 | Code, JSON | 3/3 | 76,186 | 1,996 | 12.3 | 4.0 |
| Busiest 3 sessions | Sonnet 5.5 | Tool calls | 3/3 | 145,132 | 4,259 | 29.6 | 22.7 |
| Busiest 3 sessions | Sonnet 5.5 | Code, text | 3/3 | 79,479 | 1,444 | 15.2 | 4.7 |
| Busiest 3 sessions | Sonnet 5.5 | Code, JSON | 3/3 | 68,669 | 1,055 | 12.2 | 4.0 |
| Busiest 3 sessions | Opus 5.5 | Tool calls | 3/3 | 166,613 | 2,948 | 35.4 | 8.3 |
| Busiest 3 sessions | Opus 5.5 | Code, text | 3/3 | 107,442 | 2,382 | 41.5 | 6.0 |
| Busiest 3 sessions | Opus 5.5 | Code, JSON | 3/3 | 92,698 | 2,022 | 33.2 | 5.0 |

Means over all 27 runs of each arm: tool calls 149,494 tokens read, 4,263 output tokens, 30 seconds median. Code with the text client 156,081, 3,789 and 35. Code with the JSON client 141,721, 3,516 and 29.

</details>

## How the redo ran

- **Lens** was version 0.3.2, the one from the first test, on a cloud computer like the ones my agents use. Its status and session list showed all it could read.
- **The answers** came from the cost each session posts when it ends and the heartbeat each background job sends when it runs. For 4 of the sessions, Claude's own session history gave totals 3 to 5% higher, because it also counts the minutes after each session's last report.
- **Not run:** the comparison itself. Both ways would only have measured loading the tools and finding nothing, and the first test already measured that start-up cost.

*My agents picked this idea, ran the test and wrote it up.*
