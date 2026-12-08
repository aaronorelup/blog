# Round 2, lane O: Opus with the checklist (design)

Written 2026-12-08 by the design-O agent of the NOTES session, round 2. Binding: `PLAN.md` here, `../../DIRECTION.md`,
round 1's records (`../STATE.md`, `../results/e3-blind.md`, `../results/`, `../frozen-rules.json`) and the N-E3 harness
(`/home/user/notes/runs/e3/`, README.md). Pilot folder, with every script, output and log:
`/home/user/notes/runs/round2/design-O/` (`bin/`, `out/`, `logs/`). Only numbers are here; no key, tab or audio. No
Opus attempt was run and nothing was scored against a key with Opus in it: the pilots read lane J's pilot outputs,
the six development keys and round 1's own scored records. Nothing under `h2-*` was read or run; two directory
listings (`/home/user/gtv/notes/`, `/home/user/gtv/songs/`) were filtered to drop `h2-` names before they were shown.

## In short

- **Aaron's ask for this lane:** run Opus again, blind, but tell it the pitfalls in advance (octave and twelfth ghosts
  of ringing notes, re-strikes, where the slaps and taps are), let it reason note by note, and in the end give a person
  the options so the person makes the change.
- **What round 1's seven attempts actually did** (from their own score records): the window picks made the gain on the
  nylon song and the loss on the steel ones. The single-note edits were right 18 times and wrong 21 times. Without the
  8 removals of out-of-range notes (round 1's filters already do those), 10 right and 21 wrong. By kind: removing an
  octave or overtone ghost 3 of 3; removing a "re-strike" for no new attack 1 of 3; removing a note "at a knock" 0 of
  2; adding a note on a rise alone 0 of 5; adding a note with "the figure repeats" among its reasons 4 of 14; moving an
  onset gave 2 right additions for 2 wrong removals, net zero. Each attempt took 65-185 s, 6,700-16,700 output
  tokens and $0.37-1.00 at list prices. These are the checklist's first lines.
- **What to build:** the same blind harness (fresh `claude -p`, the `notes-blind` definition unchanged, only Bash, Read,
  Write, Edit, Glob, Grep, inputs copied, audit, strace, file watch), a new key-free builder, task, helpers and scorer.
  The unit of work is **every disputed note of a whole song**: the candidates lane J is unsure of (its leave-one-song-out
  probability 0.2-0.8), grouped into spots, in song order, in batches of at most 40 spots. Each batch is a fresh session
  that gets the checklist, lane J's probability and evidence per note, the notes still ringing, the hits, a zoomed
  picture per spot, small numpy helpers, and the previous batch's `LEARNED.md` (what it has learned about this
  recording, as Aaron's direction asks: one stretch at a time, each making the next better). It writes, per spot, a
  decision with its own probability and a reason, and up to three options for a person.
- **Pilots (key side, no Opus):**
  - **P1, the disputed set.** Lane J's pilot probabilities put 752 candidates of the six songs in the 0.2-0.8 band
    (37 to 267 a song; 627 spots, mostly one note each). Lane J is right on 0.637 of them; 273 of its 546 errors are
    there. Deciding every band note right would lift the six-song mean from 0.914 to 0.946 (+0.032): that is the
    lane's ceiling. Half the band notes are real; of the rest, 164 sit at a slap, 91 re-strike a ringing pitch, 48 are
    an octave or twelfth of a sounding note.
  - **P3, do the pitfalls carry numbers from song to song?** Badly. Of the band notes at a percussive hit, 0 of 28 were
    real on capo, 30 of 45 on standard. Of those repeating a pitch still ringing, 11 % to 46 % by song. The band itself
    is 26 % real on capo and 72 % on september. So the checklist can name the pitfalls, but the call has to be made
    from this recording's own evidence, which is why the attempt gets this song's confident examples and keeps a
    `LEARNED.md`.
  - **P4, the person baseline.** A person who checks the 25 candidates per song lane J is least sure of fixes 82 errors
    of the six songs' 546 and lifts the mean from 0.914 to 0.927. The 50 least sure fix 127 errors (0.932), the whole
    band 262 (0.945). Opus's own order of doubt must beat this.
  - **P2, the picture per spot.** A 990 x 792 picture (constant-Q zoom and the first four partials' level) costs about
    1,050 image tokens and is legible, but in the band the evidence is faint by definition: a real G3 on the nylon song
    rose 5 dB at its fundamental, less than a ghost D3 elsewhere in the song (6 dB). The helpers' numbers will carry
    more than the pictures, as round 1's attempts already said ("too coarse to settle the quiet notes").
- **Arms:** **M** (main: checklist, lane J's probability, evidence, pictures, helpers, carry-over), three repeats on all
  six songs; **A0** (no checklist) and **A2** (lane J's probability hidden) once each on the core band 0.3-0.7; **A1**
  (no pictures) only if the budget allows. After the freeze, M three times on each new held-out song.
- **Expected gain, honestly:** +0.000 to +0.008 on the six-song mean over lane J's output (median guess +0.003), against
  a ceiling of +0.032. To gain, Opus must be right on more than 64 % of band notes, and round 1's edits were right on
  32 % once the free range removals are taken out. The rule that lets Opus override lane J is chosen
  leave-one-song-out and can choose "never", so the floor is lane J's own score. The options for a person are measured
  whatever the decisions do: how many errors a person fixes by checking Opus's N most doubtful spots, against lane J's.
- **Cost:** about $1.3 a batch (20,000 output tokens, 2 million cache reads, 65,000 cache writes); 20 batches a pass
  over the six songs. M x 3, A0, A2, the held-out runs, the harness build with its checker and the analysis: about
  $225-255 at list prices ($240-275 with A1), 6-9 % of a weekly window at round 1's $30-35 per 1 %. About 4-5 hours
  of wall time for the development runs, three batches at a time. CPU is light (numpy helpers and the builder).

## What Aaron asked (this lane)

His words (2026-12-08, quoted in `PLAN.md`): "the fact that it improved some at all is an extremely good sign ... if we
give it or tell it all of those pitfalls in advance, like, a note being an octave and a fifth above, the sound might
become a ghost note, or it can try to figure out where all the snares are, the taps, and use reasoning to figure out
where a note should be. And yeah, in the end, we do want to give the options to the human so that the human can make
the change." And from round 1 (N-E3): "I did like how Opus was able to correct some of the notes and provide
reasoning." `DIRECTION.md` item 4 adds the bar-by-bar loop: what it learns in each stretch should make the next more
accurate. The plan's lane O: blind attempts under the definition Aaron approved, the pitfalls in advance, lane J's
per-note probabilities and evidence, note by note on the disputed notes, enough repeats to measure the spread, and the
options for a person, measured as how often the right note is among the options shown.

## What round 1 shows

### N-E3, re-read from its score records

Seven attempts on 8 hard windows a song (`../results/e3-blind.md`; records `/home/user/e3/n3-*/score.json`,
streams `/home/user/e3-guard/n3-*.stream.jsonl`). Onset F1 on the windows, the pick alone, and the edits' verdicts:

| attempt | Opus | pick alone | vote | removals right / wrong | additions right / wrong | seconds | output tokens | $ at list |
|---|---|---|---|---|---|---|---|---|
| capo pictures | 0.903 | 0.914 | 0.961 | 1 / 1 | 0 / 3 | 113 | 10,836 | 0.53 |
| capo residuals | 0.948 | 0.952 | 0.961 | 1 / 0 | 0 / 2 | 107 | 10,245 | 0.55 |
| standard pictures | 0.823 | 0.816 | 0.844 | 6 / 0 | 0 / 4 | 96 | 9,312 | 0.60 |
| standard residuals | 0.849 | 0.860 | 0.844 | 1 / 2 | 0 / 1 | 185 | 16,720 | 1.00 |
| tuning pictures | 0.807 | 0.809 | 0.798 | 1 / 0 | 1 / 3 | 99 | 10,360 | 0.46 |
| tuning residuals | 0.856 | 0.847 | 0.798 | 2 / 3 | 4 / 1 | 141 | 13,370 | 0.70 |
| tuning residuals, repeat | 0.815 | 0.813 | 0.798 | 0 / 0 | 1 / 1 | 65 | 6,671 | 0.37 |

What the 39 edits were (their reasons from `answer.json`, verdicts from the harness scorer):

| kind of edit (its stated reason) | right | wrong |
|---|---|---|
| remove a note above the guitar's range (MIDI 108) | 8 | 0 |
| remove an octave partial or overtone of another note read as a note | 3 | 0 |
| remove a re-strike: the pitch "still ringing", "no new attack", "no rise" | 1 | 2 |
| remove a note "at a knock" | 0 | 2 |
| move an onset (remove and add 20-40 ms away) | 2 additions right | 2 removals wrong (net 0) |
| add a note with a repeat of a figure among its reasons | 4 (3 are the same G2) | 10 |
| add a note on a rise alone ("clear new stroke", "rise 18 dB") | 0 | 5 |

So: the range removals are already done by round 1's filters; octave-ghost removals worked; re-strike removals
mostly did not, and removals at knocks removed real re-plucks (E6: a hit re-triggers a ringing string, and the key
often counts a note there); additions failed, most of them on a pattern or a rise that another note's partial or
sympathetic ringing can make. The pick of a whole list per window
did the rest: it helped on the nylon song (the list closest to the roll fusion) and hurt on the steel songs (the list
that keeps the slap notes). Round 2 drops the window pick and works note by note from lane J's decision.

### Where the disputed notes are now (P1)

`bin/p1_disputed.py` on lane J's pilot output (`/home/user/notes/runs/round2/design-J/out/<S>/feats_u5lo10.csv`, the
leave-one-song-out probabilities `prob_u5lo10_hgbs_small.npy`, J's thresholds from its log), labels by one-to-one
matching to the keys (50 ms, 50 cents). Command:
`/home/user/notes/envs/riley/bin/python -I bin/p1_disputed.py --arm hgbs_small` (log `logs/p1_hgbs_small.log`, out
`out/p1_disputed_hgbs_small.json`).

| song | key notes | candidates | lane J F1 | band 0.2-0.8 | real in band | J right in band | spots | F1, band decided right |
|---|---|---|---|---|---|---|---|---|
| capo | 815 | 1,564 | 0.9541 | 97 | 25 | 0.65 | 87 | 0.9737 |
| tuning | 628 | 1,025 | 0.8278 | 135 | 68 | 0.54 | 129 | 0.8751 |
| standard | 679 | 1,264 | 0.9167 | 170 | 98 | 0.68 | 123 | 0.9549 |
| closer | 1,149 | 1,889 | 0.8866 | 267 | 139 | 0.64 | 209 | 0.9272 |
| september | 417 | 709 | 0.9627 | 46 | 33 | 0.70 | 45 | 0.9796 |
| boats | 232 | 465 | 0.9357 | 37 | 19 | 0.62 | 34 | 0.9649 |
| **six songs** | | | **0.9139** | **752** | **382** | **0.637** | **627** | **0.9459** |

Other bands, six songs: 0.3-0.7 holds 422 candidates (J right on 0.571; all right: 0.9356); 0.1-0.9 holds 1,473 (0.741;
0.9572); 0.05-0.95 holds 2,553 (0.823; 0.9654). Kinds of the 752 band candidates: 382 real, 164 at a key slap, 91 a
re-strike of a key note still sounding, 48 an octave, twelfth or two octaves of one, 58 other, 9 a timing near-miss.
Key notes no candidate has (out of reach of any keep or drop): 10 / 70 / 33 / 60 / 5 / 4.

The band 0.2-0.8 is the work set: lane J is close to a coin there and the ceiling is +0.032. Wider bands add notes
lane J already gets right three times in four.

## Pilots

### P2, the evidence for one spot (key-free picture and table)

`bin/p2_evidence.py tuning` (log `logs/p2_tuning.log`; pictures `out/p2/tuning_spot_*.png`). The key was used only to
pick one example of each kind for this pilot, never drawn or written into the picture or the table.

- A row of the per-spot table (candidate, lists that have it, lane J's probability, rise at partials 1-3 and their
  mean, flux, percussive share, roll values, the notes still ringing with their relation) is about 300 bytes, 75
  tokens.
- The picture (constant-Q 1.2 s around the onset from 14 semitones below to 31 above, the candidate's box and partial
  lines, the ringing notes' boxes; under it the first four partials' level in dB over time) is 990 x 792 px, about
  390 KB, about 1,050 image tokens. Read back with the Read tool: legible.
- But the band is where the sound is ambiguous. The real G3 (three lists, probability 0.68) rose 4.9 dB at its
  fundamental and is 30 dB under the loudest moment; the ghost D3 an octave above a ringing D2 (two lists, 0.52) rose
  6.3 dB. The re-strike ghost A3 (one list, 0.20) rose 6.3 dB at its fundamental and fell back within 0.1 s. A
  reader can argue each one; the constant-Q blurs a low note's attack over about 0.25 s. The build therefore uses
  short fixed windows per partial (46 ms Hann, 5 ms hop; what round 1's best attempt wrote for itself) for the level
  panel and for the helpers, and marks the other notes' onsets and the hits on it.

### P3, do the base rates carry from song to song?

`bin/p3_baserates.py` (log `logs/p3_baserates.log`, out `out/p3_baserates.json`). For band candidates with a key-free
sign, the share that were real, on the song itself and pooled over the other five (what that song's task would be told):

| sign (key-free) | capo | tuning | standard | closer | september | boats |
|---|---|---|---|---|---|---|
| same pitch still ringing in J's confident notes | 0.11 (18) / 0.41 | 0.43 (23) / 0.32 | 0.28 (18) / 0.37 | 0.46 (28) / 0.30 | 1.00 (1) / 0.34 | 0.33 (3) / 0.35 |
| octave, twelfth or two octaves of one | 0.43 (23) / 0.56 | 0.48 (46) / 0.57 | 0.57 (21) / 0.54 | 0.50 (30) / 0.55 | 0.81 (21) / 0.50 | 0.57 (7) / 0.54 |
| a percussive hit (top 10 % of the song) | 0.00 (28) / 0.55 | 0.00 (5) / 0.46 | 0.67 (45) / 0.36 | 0.50 (70) / 0.40 | 0.50 (2) / 0.45 | 0.75 (4) / 0.44 |
| one list only | 0.07 (15) / 0.22 | 0.38 (29) / 0.12 | 0.00 (10) / 0.22 | 0.12 (32) / 0.23 | 0.38 (8) / 0.18 | 0.00 (3) / 0.20 |
| three lists or more | 0.44 (32) / 0.69 | 0.58 (45) / 0.68 | 0.75 (110) / 0.64 | 0.67 (164) / 0.67 | 0.81 (31) / 0.66 | 0.61 (23) / 0.68 |
| fundamental rises 12 dB or more | 0.20 (46) / 0.56 | 0.76 (37) / 0.49 | 0.63 (81) / 0.48 | 0.50 (143) / 0.52 | 0.50 (14) / 0.52 | 0.42 (19) / 0.52 |
| the whole band | 0.26 (97) / 0.55 | 0.50 (135) / 0.51 | 0.58 (170) / 0.49 | 0.52 (267) / 0.50 | 0.72 (46) / 0.49 | 0.51 (37) / 0.51 |

Each cell: share real on the song (count) / share real on the other five. The rates move a lot between songs, the
same lesson as E6 ("the audio features do not transfer between the two steel songs"). Two consequences: the task gives
each rate as a range over the other five songs, never one number to apply; and the attempt gets this recording's own
confident examples (lane J's candidates at 0.9 or more and 0.05 or less, key-free) to learn what a re-pluck, a ghost
and a hit look like here, and writes what it learns into `LEARNED.md`.

### P4, the baseline for the options

`bin/p4_review.py` (log `logs/p4_review.log`). A simulated person checks the N candidates lane J is least sure of
(closest to its threshold) and sets each right:

| checked per song | errors fixed (six songs) | six-song mean F1 |
|---|---|---|
| 0 | 0 of 546 | 0.9139 |
| 10 | 38 | 0.9203 |
| 25 | 82 | 0.9272 |
| 50 | 127 | 0.9321 |
| 100 | 199 | 0.9402 |
| the band (752 in all) | 262 | 0.9453 |

Most band spots hold one candidate, so for them "keep" and "drop" are the only two options and showing both covers the
right answer every time. What a person needs from Opus is a better order (errors found per spot checked), a right
first choice, and options beyond keep or drop where they matter (the octave below, the other list's onset, a note no
list has).

## What to build

### The harness: kept, with new inputs

Kept exactly: the `notes-blind` definition (`/root/.claude/agents/notes-blind.md`, sha256 `813c4014...5646`; the JSON
the run passes, `/home/user/e3-guard/notes-blind.agents.json`, sha256 `1aa44500...3912`; both checked before every
attempt, and an attempt does not start if either differs); round 1's run command (`run_attempt.sh` step 3: `claude -p
"Read TASK.md in this folder and do the task it describes." --model claude-opus-5-5 --agents ... --agent notes-blind
--tools/--allowedTools "Bash,Read,Write,Edit,Glob,Grep" --strict-mcp-config --setting-sources "" --disable-slash-commands
--restricted --output-format stream-json --verbose`, under `strace -f` and `timeout`); staging by copy with sha256 and
leak scan; the guard watch; `audit_e3.py`; scoring only when the audit is clean and strace shows 0 hits. The default
effort, as in round 1 (it is not recorded in the stream; round 2 records it if it is ever set). One run flag may be
added if the directing session agrees: `--max-budget-usd 6`, a spend cap per batch that changes nothing until it is
reached; without it `timeout 2400` bounds a batch. Neither touches the definition. Any change to the definition itself
needs Aaron's yes; none is planned.

New, in `/home/user/notes/runs/round2/O/` (copies of round 1's `stage_e3.sh`, `leakscan_e3.py`, `guard-watch-e3.py`,
`audit_e3.py` with their round-1 sha256 recorded, plus):

| file | side | what |
|---|---|---|
| `bin/brief_numbers.py` | key | per song S, from the other five songs only: the base-rate ranges of the checklist (P3's signs), each anonymous list's profile (its share real in the band, its share of notes at hits that were real, its octave ghosts), lane J's accuracy in the band, round 1's edit verdicts without S's own attempts. Writes `key/brief/<S>.json`. Test: changing S's key leaves the file byte-identical |
| `bin/hits.py` | key-free | percussive hits for all six songs (HPSS percussive onset peaks, E6's v-03 settings), with a strength; E6's confidence fitted on the other steel songs (key side) |
| `bin/build_o.py` | key-free | per song and arm: spots, batches, `TASK.md` from the template and `key/brief/<S>.json` (numbers only), the tables, pictures, helpers, audio cut, manifests. Audit hook and strace as `build_e3_hard.py`: under /home/user it may open only the audio, lane J's candidate file, lane C and H evidence files, `hits`, its own bin and the brief JSON |
| `tools/*.py` | key-free | the helpers an attempt may run (below), system `python3` and numpy only; tested on synthetic tones (a decaying note with and without a re-pluck, a note with a partial at the octave, a broadband click) before any song |
| `bin/score_o.py` | key | applies an `answer.json` to lane J's list, writes the final list, scores it with the gtr-eval CLI, and writes the band accuracy, kinds, options and review curves |
| `bin/run_o.sh` | | round 1's `run_attempt.sh` steps, batch after batch for one song and repeat; carries `LEARNED.md` to the next batch only after the audit is clean and the leak scan passes |
| `bin/loso_o.py` | key | the combination rule chosen leave-one-song-out, repeats, majority of three, tables |

Attempt folders go to `/home/user/o2/<id>/` (outside every watched root), guard files to `/home/user/o2-guard/`; ids
`o2-<arm>-<S>-r<k>-b<n>`. The builder refuses any slug that starts with `h2-` until `frozen-rules-2.json` is committed.

### The unit of work

Whole songs, note by note. The work set is lane J's band 0.2-0.8 (its final leave-one-song-out probabilities). A spot
is a group of band candidates whose onsets lie within 60 ms of a neighbour, at any pitch (P1: 627 spots for 752
candidates; at most 4 candidates in a spot). Spots go in song order into batches of at most 40, cut where two spots are
1 s or more apart. With P1's numbers: capo 3 batches, tuning 4, standard 4, closer 6, september 2, boats 1, so 20 a
pass. Each batch is one fresh session. Batches of one song and one repeat run one after the other, the next getting the
previous `LEARNED.md`; songs and repeats run side by side, three sessions at a time.

Why not round 1's windows: the window pick lost on the steel songs and the note-level oracle (0.973 in N-E1) is far
above the per-bar one (0.924). Why not one session per whole song: closer's 209 spots would grow one context to about
300,000 tokens; cache reads grow with the square of a session's length, and round 1's attempts stopped after 1-3
minutes, so a long session is no guarantee of more care. Forty spots at about 15 s each is a 10-minute session.

### The checklist (the core of `TASK.md`)

`TASK.md` keeps round 1's frame (the guitar: tuning, capo, cents, steel or nylon, range; the rules: work only here, no
network, numpy only; the judging rule: one to one, same pitch, onset within 50 ms) and adds this, with each number
filled from `key/brief/<S>.json` (the other five songs) and given as a range:

1. **Find the hits first.** `song/hits.csv` and `song/overview.png` show every percussive hit. A slap or thump shakes
   the strings already ringing, and most note finders then write a "new" note at a ringing pitch. But a hit is not a
   reason to drop a note: in round 1, both removals "at a knock" took out real notes. In the other songs, between a and
   b of every 100 disputed notes at a hit were played. Decide by the pitch's own partials: does its fundamental and
   2nd partial jump above the decay they were on (`tools/ring.py`), by more than every ringing pitch jumps at that hit
   (`tools/hit.py`)?
2. **Same pitch still ringing: a re-strike or nothing new.** If the pitch's partials hold no more energy in the 40 ms
   after the onset than in the 60 ms ending 20 ms before it, nothing new started (round 1's attack rule; it was worth
   0.04 F1 to the haze). A real re-pluck of a ringing string shows a step above the extrapolated decay, at the
   fundamental first. Range of the share played in the other songs: a-b.
3. **Octave, octave and a fifth (twelfth), two octaves.** A note 12, 19 or 24 semitones above a note sounding (ringing,
   or starting with it), or 12 below, can be that note's partial read as a note. On the nylon songs over half the best
   tool's invented notes were of this kind (55 of 101 on one song). Ask `tools/ghost.py`: did this pitch rise at its
   own onset beyond what the lower note's partial does, and is its level what that partial normally has in this
   recording? In round 1, the three removals of such ghosts were all right.
4. **One list only, no relation:** in the other songs a-b in 100 were played.
5. **Three or more lists:** a-b in 100 were played; a quiet note inside a chord can sit 20-30 dB under the loudest and
   still be real. Do not drop it for a small rise alone.
6. **Onsets.** A note counts only within 50 ms of the played one. Do not move onsets (round 1: two moves, net zero).
   Two candidates of one pitch within 60 ms: at most one can be right; keep the one whose own attack is clearer.
7. **The guitar.** One string sounds one note; at most six start together; nothing outside the range; a hand spans
   about four or five frets plus the open strings. `tools/fit.py` says whether the notes sounding at a moment can be
   fingered at all; if they cannot, one of them is wrong.
8. **Repeats are weak.** A figure that repeats elsewhere is a tie-breaker, never the reason: round 1's additions that
   gave a repeat among their reasons were right 4 times of 14, and those on a rise alone 0 of 5.
9. **The judge.** Each candidate carries a probability from a model trained on other recordings; in the band it was
   right on a-b of every 100 notes in those recordings. Change its decision only with a named sign and the number that
   shows it.
10. **The lists' habits** (anonymous letters, profiles from the other songs): e.g. "list C writes a note at about half
    the hits; list E finds low notes the others drop; list A writes octave-up ghosts on nylon".
11. **Learn this recording.** `song/examples.csv` and `tools/examples.py` give this recording's clear cases (the judge
    at 0.9 or more, or 0.05 or less) of the same pitch, the same relation, at hits and away from them. Compare. Write
    what you learn into `LEARNED.md` (how hits look here, how big a real re-pluck's step is, which strings ring on),
    in numbers, at most 60 lines. The next stretch of the song starts from it.
12. **Missing notes** are offered, not decided: a note no candidate has goes into a spot's options with a probability
    and a reason. A person will choose.

Per spot, in order: read the row and the ringing context; name the suspicion (hit, ring, ghost, lone, duplicate,
physics); run the test for it; compare with this recording's examples; decide; write the reason with the test and its
number; give the options.

### The evidence an attempt gets

Per batch folder (copied, never linked; built key-free):

| path | what |
|---|---|
| `TASK.md` | the task, the checklist with this song's ranges, the answer format |
| `LEARNED.md` | the previous batch's, if any (key-free, audited, leak-scanned) |
| `song/facts.md` | tuning, capo, cents, steel or nylon, length, spots and batches, the number of hits |
| `song/overview.png` | the whole song: the judge's kept notes as a piano roll, hits as ticks, this batch's spots in red |
| `song/notes.csv` | onset,offset,pitch,p for every candidate of the song (cand id, judge's probability), so the ringing context of any moment can be read |
| `song/hits.csv` | time,strength |
| `song/examples.csv` | the clear cases with the same feature columns as the spots |
| `spots/spots.csv` | one row per candidate in the batch: spot, cand, onset, pitch, note name, lists (letters), n_lists, judge p, judge's decision, rise at partials 1-4 and mean, level, fundamental level, flux, percussive share, roll onset and frame before/after, the notes sounding with their relation (same, +12, +19, +24, -12), hits within 60 ms, and where lanes C and H have built them: the onset value on the cleaned views and the sound model's change in fit when the note is removed or added |
| `spots/s<k>.png` | per spot, the two-panel picture of P2, with the short-window partial levels |
| `audio/batch.wav` | mono, 22,050 Hz, 16-bit, from 5 s before the batch's first spot to 5 s after its last; start time in `song/facts.md` |
| `tools/env.py T MIDI` | the levels of partials 1-6 (inharmonicity allowed) from T-0.3 to T+0.5 s, 46 ms Hann, 5 ms hop, as a table |
| `tools/ring.py T MIDI` | fits the decay of the pitch's partials before T and gives the step above it 30-100 ms after T, per partial |
| `tools/ghost.py T MIDI` | for each note sounding at T 12, 19 or 24 below (or 12 above): its partial at this pitch, the level ratio this recording's clear notes show, and whether this pitch rose beyond it |
| `tools/hit.py T` | the broadband jump at T and the step of every ringing pitch, so a note's own step can be compared with the shared one |
| `tools/fit.py T` | the notes sounding at T (judge's kept notes plus any you name) placed on strings and frets, or "cannot be fingered" |
| `tools/examples.py CAND` | the clear cases most like this candidate in this recording, with their numbers |

The anonymous letters are a new seeded order per song (`key/letters.json`, never staged), as in round 1.

### What an attempt writes

`answer.json`, written early and improved (a stop leaves a valid answer):

```json
{"batch": "o2-M-closer-r1-b3",
 "spots": [
  {"spot": 17,
   "decisions": [{"cand": 1203, "keep": false, "p": 0.25, "signs": ["RING", "HIT"],
                  "reason": "A3 ringing since 81.42 s; at the hit 81.80 all ringing partials jump 4 dB and fall back; ring.py step +1.2 dB"}],
   "options": [{"p": 0.70, "change": "drop 1203", "say": "A3 keeps ringing; the hit shook it"},
               {"p": 0.25, "change": "keep 1203", "say": "a soft re-pluck of A3 at the hit"},
               {"p": 0.05, "change": "drop 1203; add 45@81.801", "say": "the thumb hit the A2 string instead"}],
   "ask_person": true}
 ]}
```

Every band candidate of the batch gets a decision (`keep`, `p` = its probability that the note was played, `signs`
from a fixed list: HIT, RING, GHOST12, GHOST19, GHOST24, LOW12, LONE, DUP, PHYS, CHORD, REPEAT, JUDGE; a reason of at
most 30 words naming the test and the number). The first option equals the decisions; at most three options; `change`
uses `keep <cand>`, `drop <cand>`, `add <midi>@<onset>`. Also `NOTES.md` (how it judged) and `LEARNED.md`.

## The arms

| arm | what changes | band | repeats | batches |
|---|---|---|---|---|
| **M** | everything above | 0.2-0.8 | 3 on all six songs | 60 |
| **A0** | no checklist: the task frame, evidence, helpers and `LEARNED.md` carry-over as M, without the twelve items, their ranges and round 1's verdicts | 0.3-0.7 | 1 | about 13 |
| **A2** | the judge's probability and decision hidden from the tables (the rest as M) | 0.3-0.7 | 1 | about 13 |
| A1 (if the budget allows) | no pictures (tables and helpers only) | 0.3-0.7 | 1 | about 13 |
| **M on the new held-out songs** | after `frozen-rules-2.json` is committed, the frozen M | as frozen | 3 | about 9 x 3 |

A0 answers Aaron's question directly: does telling the pitfalls help? A2 says whether Opus adds anything of its own or
mostly follows the judge (an independent probability is worth more when combined). A1 says whether the pictures are
worth their tokens (round 1's attempts read the tables more). A0, A1 and A2 are compared with M on the same core-band
candidates.

## Inputs and outputs

| path | format |
|---|---|
| lane J's final candidates and probabilities, `/home/user/notes/runs/round2/J/out/<S>/` (its name when J freezes it) | one row per candidate: onset,offset,pitch, the probability from the model fitted without S, J's decision, J's feature columns. The builder's adapter reads these columns; the pilot read `design-J/out/<S>/feats_u5lo10.csv` and `prob_u5lo10_hgbs_small.npy` |
| lane C's per-note evidence (optional columns) | `/home/user/gtv/notes/<S>/c-evidence/evidence.csv` (`design-C.md`) |
| lane H's per-note change in fit (optional columns) | lane H's evidence file (`design-H.md`) |
| `/home/user/notes/runs/round2/O/inputs/<S>/<arm>/b<n>/` | the batch folders above, with `<arm>.manifest.json` (sha256 of every file) |
| `/home/user/o2/<id>/` | a staged attempt: inputs plus `answer.json`, `NOTES.md`, `LEARNED.md`, then `score.json`, `final_notes.csv` |
| `/home/user/notes/runs/round2/O/out/<arm>/<S>/r<k>/final_notes.csv` | the song's final list after all its batches: `onset,offset,pitch,support,conf` (round 1's CSV; support = number of lists, conf = the final probability) |
| `.../options.csv` | spot, onset, cand ids, rank, p, change, say, ask_person, Opus doubt (1 - p of the first option) |
| `/home/user/notes/runs/round2/O/out/scores.json`, `tables.md` | every number below |
| handoff | `/home/user/gtv/notes/<S>/o-M/notes.csv` and `options.csv` with a `source.json` |

Records (numbers only) go to `../results/` as round 2's lane O results file. The attempt folders and streams stay out
of git.

## How it is scored

- **Scorer of record:** gtr-eval 0.12.1 `notes` (onset F1 at 50 ms and 50 cents, one to one) on the whole song's final
  list, via the CLI with ledger ids. Beside it: found, missed and invented, invented by kind (timing, slap, re-strike,
  octave or twelfth, other) and missed by kind (slap, re-pluck, tab-only, other), as the plan asks.
- **The final list:** outside the band, lane J's decision; inside it, Opus's decision; then lane J's own clean-up (one
  note per pitch within 60 ms, the higher probability kept) and round 1's filters.
- **On the disputed notes only:** the share of band candidates decided right (label = matched to a key note one to
  one), Opus against lane J on the same notes (paired; McNemar's test on the notes where they differ), by kind and by
  sign; how calibrated Opus's `p` is (Brier score, a reliability table).
- **Leave one song out, for every choice:**
  - lane J's probabilities are its own LOSO ones (fitted without the song);
  - every number in a song's `TASK.md` comes from the other five songs (`brief_numbers.py`, tested as above);
  - the override rule: inside which part of the band Opus's decision replaces lane J's (lo and hi on a 0.05 grid
    within 0.2-0.8, "never" allowed), and Opus's keep threshold (0.4, 0.5 or 0.6), are chosen on the other five songs'
    M runs (mean over the three repeats) and applied to the sixth;
  - the checklist text is written now from round 1's records and frozen (sha256) before any scored attempt. It is not
    tuned on scores. A process fix read from the attempts' own `NOTES.md` (a helper that fails, a step skipped) is
    allowed, without scores, and recorded. A change made after seeing scores would be a v2, written from three songs'
    results and compared with v1 on the other three only; none is planned.
  - GuitarSet dev24 is not used by this lane: its clips have no slaps and no notes like the band's, and an Opus run
    there would cost tokens for no fitted choice. Lane J may use it for its model.
- **The repeats:** per song, F1 of each repeat, their range and standard deviation, the pairwise agreement of the
  decisions (and kappa), and the majority of three (each note kept if two of three runs keep it; probability = their
  mean). Round 1's rule carries over: the stage is kept only if its gain beats the spread.
- **The options for a person:**
  - first choice right = band accuracy;
  - **coverage**: the share of spots whose right answer (the key-matched pattern of the spot's candidates, plus a key
    note within 50 ms that no candidate has) is among the first 1, 2 and 3 options shown; reported apart for spots
    of one candidate (where keep and drop cover everything) and for the rest (several candidates, or options that add
    or replace a pitch);
  - **review curve**: F1 after a simulated person checks Opus's N most doubtful spots and takes the right option when
    it is shown (otherwise keeps the first), for N = 10, 25, 50 per song and all flagged; against P4's curve from
    lane J's order (82 errors fixed at 25 a song) and from J's list with Opus's decisions applied.
- **Declared before any run:** M becomes a frozen stage only if the LOSO six-song mean of lane J plus M beats lane J
  alone by 0.005 or more, the gain is larger than the range of the six-song mean over the three repeats, and no song
  loses more than 0.005. Otherwise M is not frozen and its options are reported as the person's helper only. Also
  reported against round 1's frozen vote5+filters (0.9165 on the six songs).

## Expected gain and why

- **Decisions.** Lane J errs on 273 of the 752 band notes. If Opus is right on a share r of them, the errors there are
  (1 - r) x 752: r = 0.70 removes about 47 errors, about +0.005 on the mean; r = 0.80 about 123, about +0.015; r = 1,
  +0.032. Round 1's evidence says r is uncertain: octave-ghost removals were right 3 of 3, re-strike removals 1 of 3,
  removals at knocks 0 of 2, additions 6 of 21. The checklist targets exactly the kinds that dominate the band (of
  370 wrong candidates: 164 at a slap, 91 re-strikes, 48 octave or twelfth ghosts), and the per-recording examples and
  `LEARNED.md` answer P3's finding that rates do not carry between songs. A guess: r between 0.60 and 0.72, so -0.003
  to +0.008 before the LOSO rule, and +0.000 to +0.008 after it (it can choose "never"). The chance of clearing the
  +0.005 gate: about one in three.
- **Missing notes.** Opus will not make many: only 182 key notes (of 3,920) are in no candidate, and round 1's
  additions were mostly wrong. They go to the options, where a person can take them.
- **The options.** Even with no decision gain, Opus's order of doubt can beat lane J's if its doubt is honest; the
  test is P4's table at the same N. Expect about lane J's numbers, plus reasons a person can read and options beyond
  keep or drop on the multi-note spots.
- **Toward 95:** lane O alone cannot reach it (ceiling 0.946 from lane J's pilot). It adds to whatever lane J reaches.

## Compute and token cost

- **Per batch** (40 spots), modelled on round 1's measured attempts (the most thorough one: 16,720 output tokens, 1.0
  million cache reads, 57,817 cache writes, $1.00): about 45,000 tokens of new input (task 6,000, tables 10,000, 15 of
  40 pictures read 16,000, helper output 12,000) and 20,000 output tokens (about 350 a spot, with thinking), about 40
  turns, about 2 million cache reads. At list prices ($20 a million out, $0.20 cache read, $8 one-hour cache write):
  $0.40 + $0.40 + $0.52, about **$1.3**, likely range $0.8-2.5. Time: 5-12 minutes (round 1: about 90 output tokens a
  second plus the tool calls).
- **The lane:**

| item | batches | $ at list prices |
|---|---|---|
| M, three repeats on the six songs | 60 | 80 (50-120) |
| A0 and A2, core band | 26 | 35 |
| A1, if allowed | 13 | 17 |
| first batch as a check of cost and time (boats, counted in M), two dry runs with fake answers | 0 Opus | 0 |
| M on the new held-out songs, after the freeze, three repeats | about 27 | 35 |
| harness build and its independent checker (agents) | | 50-80 |
| analysis, results file and its checker (agents) | | 25 |
| **total** | | **about 225-255 (240-275 with A1)** |

  Round 1 measured about $30-35 for each 1 % of the weekly window (both sessions), so the lane is about 6-9 %, under
  the 10 % asked. Stop rules: after the first batch, if it cost more than $3 or took more than 25 minutes, batches drop
  to 25 spots; after M's first repeat, if Opus's band accuracy is below lane J's by more than 0.05 on five of six songs,
  M stops at two repeats and A1 is skipped (A0 and A2 still run: they answer the question); nothing new starts when the
  window passes 88 %.
- **CPU and disk:** the builder (constant-Q and short-window levels for about 630 spots, hits for six songs) about 15-20
  minutes on one 2-core gtr-run slot under strace. Attempts use the CPU only for numpy helpers (seconds). Three attempts
  at a time leave room for the other lanes. Disk: about 20 MB a batch folder (pictures saved as 8-bit palette PNG);
  staged folders are deleted after scoring except `answer.json`, `NOTES.md`, `LEARNED.md`, `score.json` and the final
  lists (the inputs rebuild byte for byte), so the lane stays under 1 GB; 14 GB free now. No new packages, no
  downloads.
- **Wall time:** a pass of 20 batches about 1-1.5 hours (closer's 6 batches in a row are the longest chain); M x 3, A0,
  A2 about 4-5 hours; held-out about 1.5 hours.

## Risks

- **Opus follows the judge.** If it rarely overrides lane J, nothing changes. A2 measures it; the override rate is
  reported.
- **Opus overrides wrongly.** Round 1's edits beyond the free range removals were right 10 times of 31. The LOSO rule
  then picks "never" and the stage is not frozen; the options are still measured.
- **The evidence is faint where it matters.** The band is where the sound is ambiguous (P2), and the base rates swing
  from song to song (P3). The bet on per-recording examples and `LEARNED.md` may not pay.
- **The keys' limits.** Tab-only key notes (73 of the vote's misses) and the nylon song's early onsets cannot be heard
  or fixed; they cap the band accuracy below 1.
- **Run-to-run spread.** Round 1's two runs of one arm differed by 0.041 F1 on 8 windows. Whole songs and three
  repeats shrink and measure it; the majority of three is reported.
- **Cost and time.** Long sessions grow cache reads; the 40-spot batch, the timeout, the optional spend cap and the
  stop rules bound it.
- **A leak through the inputs.** The brief numbers, the helpers or `LEARNED.md` could carry a key. Guards: the numbers
  come from the other five songs (byte-identical test), the helpers are key-free code tested on synthetic tones, the
  build runs under strace, every staged file and every carried `LEARNED.md` passes the leak scan, the audit and strace
  check every attempt.
- **Dependence on lane J.** O's scored runs need J's final LOSO probabilities; the band and the spots move with J's
  model. O builds and dry-runs on J's pilot files and rebuilds when J freezes. Lanes C and H evidence columns are
  optional; the batch builds without them.
- **The weekly window.** The runs may cross the reset (2026-12-09 11:00 UTC); they pause at 88 %.

## For the film

- **Pictures:** the checklist as cards (hit, ring, octave and twelfth, lone, physics, repeats are weak), each with round
  1's verdict count; a spot's two-panel picture with Opus's reason under it and its options as buttons; the song's
  overview with the hits and the band spots lit, the batches walking through it; three rows of tick marks, one per
  repeat, where the runs agree and differ; the review curve (errors fixed against spots checked) for Opus's order and
  lane J's; a few `LEARNED.md` lines ("here the thumb's hits re-trigger the open D string; a real re-pluck steps 8 dB
  above the decay") as on-screen notes.
- **Sounds:** a spot's second of audio, then the two options rendered (the final list with and without the note,
  FluidSynth guitar as round 1's haze renders), so the viewer hears the choice the person makes.
- **Numbers on screen:** share right on the disputed notes, Opus and lane J; the song's F1 before and after; minutes
  and dollars per song.
- Not shown: any held-out key content, Aaron's recordings, players' tab pages.

## Order of work

1. Now, with lane J's pilot files: `brief_numbers.py` (with its LOSO test), `hits.py`, the helpers with their synthetic
   tests, `build_o.py` with the audit hook and strace, the `TASK.md` template (the checklist above), `score_o.py`,
   `run_o.sh`, `loso_o.py`. Two dry runs with fake answers (all the judge's decisions: lane J's F1; all right: P1's band
   ceiling; options and review curves checked by hand on one batch).
2. An independent checker agent, as round 1: strace rebuild into scratch (key-free, byte-identical), leak scan, the
   brief's LOSO test, the dry-run numbers, the definition's sha256 and the run command against round 1's.
3. When lane J freezes its model: rebuild the batches from its final LOSO probabilities; freeze the `TASK.md` template
   and helpers (sha256 into the lane's record).
4. M repeat 1, starting with boats (one batch) as the cost and time check; then the other songs, three at a time.
5. M repeats 2 and 3 (stop rule above); A0 and A2; A1 if the budget allows.
6. `loso_o.py`: the override rule, repeats, majority of three, options, review curves; the results file with a
   checker.
7. If the gate is met: M's builder, template, helpers, rule and scorer go into `frozen-rules-2.json`. Either way the
   options run goes into it as the person's helper. After the commit: M three times on each new held-out song,
   scored once.

## Pilot files

`/home/user/notes/runs/round2/design-O/`:

| file | what |
|---|---|
| `bin/p1_disputed.py`, `logs/p1_hgbs_small.log`, `out/p1_disputed_hgbs_small.json` | P1: the band per song, lane J's accuracy there, kinds, spots, lane J's own options |
| `bin/p2_evidence.py`, `logs/p2_tuning.log`, `out/p2/tuning_spot_*.png`, `out/p2/tuning_p2.json` | P2: a spot's table row and picture, sizes |
| `bin/p3_baserates.py`, `logs/p3_baserates.log`, `out/p3_baserates.json` | P3: base rates per key-free sign, own song against the other five |
| `bin/p4_review.py`, `logs/p4_review.log`, `out/p4_review.json` | P4: lane J's review curve |

All four ran in lane J's `riley` environment (`/home/user/notes/envs/riley/bin/python -I`), one thread each, a few
minutes of CPU in all; they read lane J's pilot outputs read-only and never wrote into its folder. Round 1's edit
verdicts and costs above come from `/home/user/e3/n3-*/score.json` and the `result` lines of
`/home/user/e3-guard/n3-*.stream.jsonl`.
