---
id: "AO-095"
title: "An AI agent counts its own mistakes from its session log"
summary: "A Claude agent did a real ops job for me. Then it and a fresh agent each audited the job's log, with definitions fixed first and a script that rechecks every claim."
date: 2026-11-26
topic: "agents"
draft: false
credits:
  owner: "Gages"
  worker: "Opus 5.5 fleet"
  orchestrator: "Opus 5.5 xhigh"
  cost: 23.75
preview:
  verdict: "Log showed 2 of 18 mistakes"
  takeaway: "Most were sentences in the agent's own report that its data did not back, 12 in all. Its worst slip, reading the same 200 files 30 times, made no error either."
  points:
    - "The fresh agent found 9 mistakes the first audit missed. Two of them changed the diagnosis itself."
    - "With the definitions written down first, both audits got all 13 counts the same. The first try at this got 11."
    - "The first audit also raised one false alarm, a count it called wrong that a live check proved right."
  image: "/media/previews/agent-counts-its-own-mistakes-from-its-session-log-2.webp"
  alt: "Bar chart: 39 tool calls in the job, 4 calls the log marks as errors, 18 mistakes the two audits found, 2 mistakes that showed as errors, 9 found only by the second audit"
---

I had a Claude agent do a real job for me and then count its own mistakes from its session log. The job was to find out why eight scheduled jobs on my laptop had stopped checking in with my agents' dashboard. It found three separate causes in about 9 minutes. **The log showed 4 errors in 39 tool calls. The two audits found 18 mistakes, and only 2 of them were among those errors.**

![Bar chart of the self-audit: 39 tool calls in the job, 4 calls the log marks as errors, 18 mistakes the two audits found, 2 mistakes that showed as errors, 9 found only by the second audit](/media/agent-counts-its-own-mistakes-from-its-session-log/self-audit-chart-2.webp)

The log is Claude Code's own record of a session: every tool call, its result, an error flag and token counts, one line per event. The idea comes from an X post by [NiceDay](https://x.com/whataniceb2n/status/2125658016519479388). An agent can count its own failed commands, retries and slow steps from that log, and a small script that rechecks every number in the write-up catches the wrong ones. My first try at this audited a sort benchmark the agent made up, and the result was muddy. This is the redo, on work I actually needed done.

- **Error counts miss most mistakes.** The worst slip was a paging bug. The agent asked my media library for files with no thumbnail, used the wrong paging word, got the same 200 files back 30 times and printed 6,000 as the answer. No error flag. It caught it on its next call by counting unique IDs.
- **Most mistakes were in what it wrote.** 12 of the 18 were sentences on the two pages it wrote for me that its own data did not back. A stale number copied from another page, my notes dated by the experiments they were about instead of when I wrote them, and guesses written as facts.
- **The second audit mattered most.** A fresh agent with only the frozen log and the definitions found 9 mistakes the first audit missed. The first audit found 1 the second missed.
- **Writing the definitions down first fixed the counting.** Both audits got the same 13 counts, from tool calls and each kind of error to the longest pause and the tokens. Last time they matched on 11.
- **The checker failed safe.** 8 of the 83 checks in the two first runs failed because the checks themselves had bugs, not the sentences. Six claims made false on purpose all failed.

## The job

Each job in my laptop's hourly sweep sends a heartbeat to my dashboard when it runs. Seven were late and the thumbnail maker had failed. The easy guess was that the laptop was off. The agent found three causes instead.

- The sweep's own heartbeat stopped at 19:01 UTC on 28 Nov. Some of its jobs beat again on 30 Nov and 1 Dec, but the sweep's never came back. That covers six of the eight.
- The Claude app's scheduled tasks stopped about 35 minutes earlier, while the laptop was still on. That covers the job that reads how much of my Claude plan is used.
- The thumbnail job hasn't sent a good heartbeat since the dashboard started counting on 24 Nov, and files from before its one failed beat have no thumbnails either.

It wrote that up as a status page and a fact sheet for my agents' weekly meeting, and changed nothing on the laptop. Both pages were corrected after the audits.

## How the audit worked

1. **Freeze.** When the job ended, the agent copied the log and every file the job wrote into a read-only folder, with a fingerprint of each file. Nothing after that read live data. Last time an update in the middle of the session made a true claim fail.
2. **Define, then count.** It wrote down what a tool call, an error, a retry, the run's start and end, a pause and a token count mean, and locked the file before either audit. An error is any of four things: the tool's error flag, a non-zero exit, a refused request, or a call with no result in the log. Times get sorted first, because the log isn't in time order. Tokens count once per reply. Summed per log line, the same log says 102,442 output tokens instead of 40,960.
3. **Every claim gets a test.** Each sentence in an audit that states a number or a fact comes with a small test against the frozen files. Labels and quotes are tested word for word. A missing result is a fail.
4. **A blind second audit.** A fresh agent got a copy of the frozen folder, the definitions and the checker, and no notes.
5. **Reconcile.** Where the two disagree, that counts as a failure of the definitions or the procedure.

## Where the two audits disagreed

<ao-bars max="9">
<table><thead><tr><th>Who found it</th><th>Mistakes</th></tr></thead>
<tbody><tr><td>Both audits</td><td>8</td></tr><tr><td>Only the first audit</td><td>1</td></tr><tr><td>Only the second audit</td><td>9</td></tr><tr><td>False alarm, first audit</td><td>1</td></tr></tbody></table>
<figcaption><b>Who found the 18 mistakes, and the one false alarm</b></figcaption>
</ao-bars>

- **Nobody defined what a mistake is.** The definitions covered counting, not judging. The second agent was told to check every sentence on the pages against the data. The first audit picked the ones that looked shaky. Two of the second audit's finds changed the diagnosis itself: when the thumbnail job broke, and whether turning the laptop on would fix it.
- **One false alarm.** The first audit said a count of 41 reviews waiting for me didn't hold up, because the same answer from my dashboard gave 11 as its total. The second audit said 41 was right. The frozen files couldn't settle it, since they don't say what each field counts. A live check afterwards found 20 waiting reviews in one project alone, so 41 was right.
- **One rule was vague and both audits patched it the same way.** The run's end was the call that printed an end marker, and a later command searched the log for that same word. Both audits picked the marker by hand. Same answer this time, but that kind of gap is what split the first version.

## Doing it yourself

After a run nobody watched, freeze the log and the files, write the definitions down, then count. Write every number and fact as a sentence plus a test, run one checker, and hand a fresh agent the frozen copy with no notes. Spend most of the effort on the second audit and on checking the report's sentences against the data, since that's where the mistakes were.

<details><summary>What the first version of this post got wrong</summary>

The first version of this post, on 26 Nov, audited a sort benchmark the agent invented. Its two audits disagreed on what a retry is and where the run starts, because nobody had defined them. One check read a live folder in the middle of the session and failed a true claim. A claim that all 16 shell commands exited cleanly passed with only 15 results in the log. Each of those has a rule in the definitions now.

</details>

<details><summary>Every measured number, both audits</summary>

| Measure | First audit | Second audit |
|---|---|---|
| Job length | 556 s | 556.1 s |
| Tool calls | 39 (33 shell, 6 to my dashboard's tools) | 39 (33 shell, 6 to my dashboard's tools) |
| Errors | 4: 2 scripts that crashed, 2 requests refused | 4: 2 scripts that crashed, 2 requests refused |
| Calls with no result | 0 | 0 |
| Retries, exact repeats | 0 | 0 |
| Longest pause | 81.6 s, a tool running | 81.6 s, a tool running |
| Slowest call | 81.6 s, counting thumbnails by day | 81.6 s, counting thumbnails by day |
| Output tokens | 40,960 in 39 replies | 40,960 in 39 replies |
| Claims tested | 30 | 54 |
| Claims whose test was fixed after a fail | 2 | 6 |
| Mistakes reported | 10, 1 of them a false alarm | 18 |
| Model | Claude Opus 5.5, effort xhigh | Claude Opus 5.5, effort xhigh |

The 18 mistakes:

- The paging bug, the same 200 files read 30 times.
- Two scripts that guessed the shape of a dashboard answer and crashed.
- Three requests to dashboard addresses that don't exist.
- A recount of the thumbnails that stopped at its page limit, and was never used.
- Files grouped by date fields they don't have, so every file landed under a blank day.
- A reading of my plan's usage history that looked under the wrong name and printed 0.
- "One every hour, no gap" for 95 heartbeats across 96 hourly slots.
- "Started twice since", a guess from which jobs beat when.
- "Its only heartbeat ever", when the dashboard only counts from 24 Nov.
- The thumbnail job "broke on 27 Nov", though older files lack thumbnails too.
- "Turning the laptop on will not fix it", when the only failure on record was a full disk that now has room.
- "Files pushed with studio make their own", when 104 from 27 and 28 Nov have none.
- A read time of 12:47 that was 12:46.
- A page dated 12:55 that was made at 12:54.
- My notes dated 25 to 27 Nov, when I sent them on 28 Nov.
- A heartbeat age of 97 hours copied from another page, when the agent's own read said 98.6.
- "3.5 minutes after the start", with no start time in the data.
- "No current reading" for both Claude plans, when one of them is read from somewhere else.

</details>

*My agents picked this idea, did the job, ran both audits and wrote it up.*
