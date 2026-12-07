# N-E3: can Opus 5.5 pick by ear?

Run 2026-12-07 by the NOTES session, after Aaron's yes to the blind agent definition ("Yes and yes", 2026-12-07).
Seven attempts, each a fresh `claude -p` session (Opus 5.5) with the `notes-blind` agent definition and only Bash,
Read, Write, Edit, Glob and Grep, no MCP servers, no skills, no CLAUDE.md (`--setting-sources ""`,
`--disable-slash-commands`, `--restricted`, `--strict-mcp-config`; proved on two dummy runs first). Inputs copied, never
linked. Every attempt ran under strace (every file its process tree opened) and the file-access watch; its stream was
audited (`audit_e3.py`) and scored only if clean. Harness: `/home/user/notes/runs/e3/` (README.md, two independent
checks). Scored by the session, which made no pick.

## The task

For each song, the 8 windows of 4 s where the six candidate note lists disagree most, chosen from the lists alone, with
no key read (the 30 s segments first planned left almost no room: the per-window oracle beat the vote by +0.005 /
+0.017 / +0.004 there). Six candidates under anonymous letters, in a new random order per song: the frozen 3-of-5 vote,
the averaged output of the three guitar models, gaps-paper, fl, gaps, Transkun. Per window: pick one list, and add or
remove single notes with a reason. Arm "pictures": a constant-Q picture of each window with every list drawn over it,
the window's audio and a table of every disputed note with numbers measured from the sound. Arm "pictures + residuals"
adds, per list, the residual of N-E4's model (the sound a list leaves unexplained). Opus cannot hear the audio as sound;
it may compute on it (several attempts wrote small numpy scripts).

## Results

Onset F1 on the 8 hard windows (gtr-eval 0.12.1 against the keys cropped to the windows). Share = (pick - vote) /
(oracle - vote), the part of the per-window oracle's gain over the vote that the pick took; the oracle picks the best
list per window with the key (an upper bound for picks without edits).

| song | arm | Opus | vote | best single list | oracle | share | windows on the vote | edits (+/-) | minutes |
|---|---|---|---|---|---|---|---|---|---|
| capo (steel) | pictures | 0.903 | 0.961 | 0.961 | 0.969 | -7.7 | 0 of 8 (7 on the averaged output) | +3 / -2 | 1.9 |
| capo | pictures + residuals | 0.948 | 0.961 | 0.961 | 0.969 | -1.7 | 2 of 8 | +2 / -1 | 1.8 |
| standard (steel) | pictures | 0.823 | 0.844 | 0.844 | 0.863 | -1.1 | 4 of 8 | +4 / -6 | 1.6 |
| standard | pictures + residuals | 0.849 | 0.844 | 0.844 | 0.863 | +0.27 | 5 of 8 | +1 / -3 | 3.1 |
| tuning (nylon) | pictures | 0.807 | 0.798 | 0.851 | 0.871 | +0.12 | 5 of 8 | +4 / -1 | 1.7 |
| tuning | pictures + residuals | 0.856 | 0.798 | 0.851 | 0.871 | +0.80 | 3 of 8 | +5 / -5 | 2.4 |
| tuning | pictures + residuals, repeat | 0.815 | 0.798 | 0.851 | 0.871 | +0.22 | 3 of 8 | +2 / -0 | 1.1 |

The room per song is small on the steel songs: the oracle beats the vote by 2 notes on capo (+0.0075) and +0.019 on
standard; on the nylon song by +0.0725.

## What it says

- **On the steel songs Opus did worse than the vote, or level with it.** With pictures alone it lost 0.058 on capo
  (it chose the averaged output in 7 of 8 windows, which keeps the slap notes) and 0.021 on standard. With residuals
  it lost 0.013 on capo and gained 0.005 on standard.
- **On the nylon song it gained, most with residuals**: +0.009 with pictures, +0.058 and +0.016 with residuals (two
  runs of the same arm). The better run (0.856) beat every single list (best 0.851), by its edits: it found 98 of 118
  key notes against the vote's 87.
- **The spread between two runs of one arm (0.041 F1, share 0.80 against 0.22) is as large as the gain.** The brief's
  rule (half the oracle's gain or more, and more than the spread) is not met: the residual arm's mean share on the
  nylon song is 0.51, but the spread is 0.58, and it lost on capo. So "Opus picks" is not an app method on this
  evidence: the user picks, and Opus's residual-guided edits on the nylon song are worth a later, larger test.
- **Every attempt took 1 to 3 minutes** (65 to 185 s), against the brief's guess of 30 to 60. The task file said about
  45 minutes; none used it. They read the disputed-note tables more than the pictures (one note: "Looked at pic/w1.png
  only (too coarse to settle the quiet notes)") and wrote small numpy checks of their own.

## Audits

All seven CLEAN by `audit_e3.py` (0 violations; the "outside" calls are each session's own scratchpad under
`/tmp/claude-0/s/` and the audit's mis-parse of `~`-like tokens such as `/root25`, read by hand). strace: 0 files opened
under `/home/user/{gtv,notes,gtr,blog,land}` or another attempt's folder by any attempt's process tree. The file-access
watch logged the film agents working at the same time, so the per-process trace is the check of record. Files:
`/home/user/e3-guard/` (stream, audit, strace, run records), `/home/user/e3/<id>/` (answer.json, NOTES.md, score.json).
