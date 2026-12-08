# NOTES round 2: toward 95 to 98

Started 2026-12-08 by the NOTES session, the day after AO-111 went live. Binding for every agent of this round, with
`../../DIRECTION.md` and the round-1 records in `../` (STATE.md, results/, frozen-rules.json). Tracker: `STATE.md` here.

## What Aaron asked (his words, 2026-12-08, in this session's chat)

- "I do like all of your takeaways. Those are my takeaways as well."
- Clean the audio first: "if we know that the issue is that there's slaps and it screws up the guitar models, then
  perhaps there's a way that we clean up the audio to not have any of those slaps. Or we also know that the ringing can
  cause issues. If we can remove the ringings in some way to improve the performance of the model, then that's what we
  should do."
- Opus with the pitfalls told in advance: "the fact that it improved some at all is an extremely good sign ... if we give
  it or tell it all of those pitfalls in advance, like, a note being an octave and a fifth above, the sound might become a
  ghost note, or it can try to figure out where all the snares are, the taps, and use reasoning to figure out where a
  note should be. And yeah, in the end, we do want to give the options to the human so that the human can make the
  change."
- The haze, worked on properly: "you set it at the starting point to play all notes. In the very next training step, all
  of those notes went away ... if in one step it does like 90% of the choosing, that's probably why it didn't work so
  well. You should, experiment around. And also, you didn't give the model any way to control the length of the note
  being played ... If we keep on working at it ... perhaps it can become a useful step to be used along with the real
  models." And: "the idea of like playing the actual notes and then viewing the recording and see how the recording of
  the notes that you picked match up to the notes that were actually played. That was the idea."
- The goal: "Let's see if we can't get it up to a 95 or a 98 on average." "I want to make sure that we don't have any
  missing notes at all, and we get rid of as many of the wrong notes as possible."
- Later, not now: "eventually we'll also have to work on making it work when the audio is worse as well."
- Deliverables: "another round of experiments and another film to go with it with the blog."

## The score and the target

- The score is round 1's: onset F1 x 100, one-to-one, onset within 50 ms, pitch within 50 cents, gtr-eval 0.12.1
  (`/home/user/gtr/bin/gtr-eval notes`). Missed and invented notes are always reported beside it, and invented notes are
  split by kind (a re-strike or ghost of a note still ringing, an octave or twelfth of a sounding note, at a slap, other).
- Target: mean score on the NEW held-out songs of 95 or more (stretch 98), with recall (notes found) as close to 100 as
  the candidates allow. Round 1's best on its held-out songs: 93.4 (averaged output), 93.1 (the vote, picked in advance).

## The songs

- **Development: all six round-1 songs** (capo = Steal My Girl, tuning = A soft collision of breath, standard = Imagine,
  closer, september, boats). Their keys: `/home/user/gtv/truth/<S>/<S>.truth.json`. Every fitted choice (threshold,
  weight, model, prompt) is chosen leave-one-song-out over the six, and may use GuitarSet dev24. Never fit on the song
  being scored.
- **New held-out songs (lane K): three new recordings** with keys built the round-1 way: from the arrangers' tabs, timed to
  the recording, checked, repaired and audited, by agents that never run a note finder, keys off git under
  `/home/user/gtv/truth/<slug>/`, records in `../heldout/`. Until the rules are frozen and committed, no experiment agent
  reads the new songs' audio, video, tabs or keys, or runs anything on them. Lane K agents never see the experiments.
- **Freeze:** `frozen-rules-2.json` here lists every method, setting and code file by SHA-256 and is committed before the
  first score on the new songs. Each method is run once on them. The method picked in advance is named in it.

## The lanes

- **C, clean the audio.** Remove or weaken what fools the note finders before they run: slaps and body knocks
  (percussive separation, transient suppression, a slap detector driving a gate, a source-separation model), and the
  ringing of notes already sounding (subtracting the decaying partials of notes already found, iteratively, or a
  learned per-pitch template model). Re-run the three guitar models, Transkun and Basic Pitch on each cleaned version.
  Measured as: score change per tool and for the vote and averaged output, and how many invented notes of each kind go.
- **H, the haze, version 2** (the "every note, then fewer" method). Round 1's weaknesses, as Aaron saw them: the first
  round does almost all the choosing, and a note has no length. Build an annealed schedule (the threshold and sparsity
  rising over many steps, decisions spread out), a length per note (offset or decay fitted), analysis by synthesis
  with templates learned from the recording itself, warm starts from the guitar models' frame and onset rolls, and the
  add step for missed notes. Use it three ways: alone, as a refiner of the best list, and as evidence per note for lane J.
  Keep every round's state for the film.
- **J, judge every note.** Round 1's lesson: some tool finds 95 to 99 of every 100 real notes, so the gain is in
  deciding note by note. Gather candidates with high recall (the union of the tools, lower thresholds, haze adds), give
  each candidate features (which tools have it, roll values, onset strength at its partials, whether it is an octave or
  twelfth of a note still ringing, a slap nearby, haze weight, cleaned-audio evidence), and learn keep or drop
  leave-one-song-out. Also report the ceiling: the best possible choice from the candidates.
- **O, Opus with the checklist.** Blind attempts under the `notes-blind` agent definition Aaron approved for round 1
  (fresh `claude -p`, only Bash, Read, Write, Edit, Glob, Grep, inputs copied, audited, strace). This time it gets the
  pitfalls in advance (octave and twelfth ghosts of ringing notes, re-strikes, slap and tap times, the fretboard and
  hand limits, what each tool tends to get wrong), lane J's per-note probabilities and evidence, and works note by note
  on the disputed notes, with reasons. Enough repeats to measure how much runs vary. It also writes what it would show
  a person: for each doubtful spot, its first choice and the alternatives; measured as how often the right note is
  among the options shown.
- **K, three new held-out songs** (above). Prefer one steel-string song with slaps (Gareth Evans), one nylon (Evan
  Handyside) and one more player or source, each with a tab that can be had legally without an account.
- **R, worse recordings (a probe, not a target).** After the freeze: the frozen pipeline on degraded copies of the new
  songs (low-bitrate MP3, phone-band audio, room reverb, background noise), reported as how much the score drops.

## Rules carried over from round 1

- No note transcriber's output is used to build, time or check a held-out key.
- Every Opus run scored against a key is a blind attempt under the approved harness (`/home/user/notes/runs/e3/`).
- Never shown on the site or in the film: Aaron's own recordings, AO-078, players' tab pages, held-out key contents of
  sold tabs (counts only), private links or hosts, keys, licence notes about models or tools.
- Public repo: records only (markdown, small json, csv); never audio, video, keys of sold tabs, signed links, private
  host names. Run `/home/user/notes/tools/scan.sh` before every commit.
- CPU: 4 cores. Heavy jobs through `/home/user/gtr/bin/gtr-run --lane notes2/<lane> --tool <name> --label "<what>" --`.
  Keep 3 GB free on /.
- Claude usage: the weekly window was 44 % used at 05:16 UTC on 2026-12-08 and resets 2026-12-09 11:00 UTC. Stop
  starting big workflows at about 88 %.

## Deliverables

- A post, AO-112 (claimed on main as a draft at the start, so the id cannot collide again), and a film of about 15
  minutes in the AO-111 style, made after the reset. The post stays `draft: true` until Aaron says to publish it.
- Records in this folder: one results file per lane, `frozen-rules-2.json`, the held-out results, `STATE.md`, costs.
