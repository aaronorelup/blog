# Independent check of the held-out key `h2-rise` (*Rise*, Gareth Evans, D A D G B E + capo 4)

Checked 2026-12-08 by lane K's check agent (`k-check-steel`), which did not build the key. Nothing in
`/home/user/gtv/truth/h2-rise/` was changed. Key checked: `h2-rise.truth.json`, SHA-256 `aa6a689e80ab...` (640 notes,
131 taps). The per-note verdicts are in `/home/user/gtv/work/heldout-steel/check1.json` (per note: `index`, `verdict` =
the `conf` this check gives, `level`, `evidence`, and for 11 roll notes a `roll_move` with a proposed onset). Scripts,
logs, outputs and pictures: `/home/user/gtv/work/heldout-steel/check1/` (`bin/`, `logs/`, `out/`, `frames/`,
`PROGRESS.md`). Every number below comes from a file named next to it. The tab is sold, so this record gives counts and
places (note index, time, bar, string), not the notes.

**No note transcriber was run, in any step.** The evidence is my own: two onset detectors on the raw audio (librosa
SuperFlux and a high-frequency-content flux), a 2-10 kHz flux for pluck clicks, STFT energy at each note's own partials
around its onset, power added at its partials against its neighbour semitones in 186 ms windows, a 21-108 Hz band for
thumps, CQT pictures and my eyes. The builder's outputs (`key/`) were not used as inputs; its record was read. Round 1's
*Closer* check scripts were the model (`heldout-closer/check/bin/`, copied and changed, never edited in place).

**Verdict.** The pitches, the form, the tuning and the times of almost every note hold up: **603 of 640 notes are heard
here** (297 of them pitch-specifically), no note was shown to be a wrong pitch and **no missing note was found**. Three
things need fixing, the largest first:
- **8 roll notes sit 55-82 ms before they are struck** (3 more are doubtful): beyond the scorer's 50 ms;
- the key's `conf` disagrees with this check on 44 notes;
- one note runs past the next note on its string.

## Counts

| | |
|---|---|
| `gtr-eval check-truth` 0.12.1 | **6,639 checks, 0 mismatches** (`out/check_truth.json`) |
| my schema check (`bin/check_schema.py`, `out/schema.json`) | pitch = tuning + capo + fret for 640/640; 0 notes outside the audio (189.781 s); lengths 0.112-2.000 s; no duplicate (onset, pitch) or (onset, string); beats rise strictly, every 4th beat from the 2nd is a downbeat (bar 1 is a pickup); 104 chord segments cover 0-189.781 s with no gap; `notes.csv` (640 rows), `beats.txt` (321, 80 marked 1) and `chords.lab` (104) equal the JSON; **1 overlap on one string** (Problem 3) |
| this check's verdicts (`check1.json`) | **tab+audio 603, tab 37** (the key: 593 / 47) |
| by level | S (heard, pitch-specific) 529, of which 289 with the neighbour test measurable; L (hammer, pull or slide heard) 8; C (consistent with a pluck) 66; N (not confirmed) 37 = 29 at a slap or thump with nothing pitch-specific + 8 with no attack |
| against the key's `conf` | agree on 596 (576 tab+audio, 20 tab); key `tab`, heard here: **27**; key `tab+audio`, not confirmed here: **17** (Problem 2) |
| strict heard set (S with the neighbour test measured, + L) | 297 notes |
| onset groups vs my SuperFlux (`bin/timing.py`, `logs/timing.log`) | plucked groups **0.959 within 50 ms**, 0.935 within 30 ms, median 0 ms (465 groups); HFC 0.974 / 0.948, median -20 ms (its own lag); hammer/pull/slide 0.833 / 1.000 (12); taps 1.000 / 0.992 (131). The groups no detector finds are soft string-6 re-strikes |
| per-note pitch attack (`bin/tf_count.py`, `logs/tf_count.log`) | of the 551 notes whose own partials rise 3 dB, **516 (93.6 %)** have their pitch-flux peak within 30 ms of the onset (bias -4 ms removed); 18 at 30-50 ms; 17 beyond 50 ms: 8 are Problem 1's notes; the other 9 are bass or chord notes whose partials are shared with a later note of the same chord or roll and rise again with it (their nearest peak is at -10 to +6 ms for 6 of them, +44 to +48 ms for 3) |
| rolled chords (`bin/rollclicks.py`, `bin/rollsum.py`, `logs/rollsum.log`) | 27 rolls, 65 upper notes. The pluck clicks of a roll are evenly spaced in string order; on the bass, key minus click = **+17 ms** median. **All 65 upper notes sit within 20 ms of a click + 17 ms.** 18 are put on a lower string's attack; at 15 of those a later click is explained by no note (Problem 1) |
| tuning (`bin/tuning.py`, `out/tuning.json`) | **+2.6 cents** median over 333 S notes (IQR +0.5 to +4.7; partials 1-4 at or above 250 Hz, which run a little sharp); per string +0.9 to +3.6, string 6 +6.3; `librosa.estimate_tuning` -4; the key's 0 agrees |
| missing notes (`bin/missing.py`, gtr-run r1850; `bin/missing_classify.py`, `logs/missing_class.log`) | 526 times (474 onset groups and the 52 detector onsets more than 50 ms from every note and tap), 44 pitches each; 217 candidates, 40 strict; **none is a played note missing from the key** |
| X slaps (`bin/xslap.py`, `logs/xslap.log`) | the slapped open strings are not notes: at the 74 slaps on string 6 its open pitch rises 10.4 dB (median, the broadband hit) but stays only +1.0 dB and is +0.4 dB over its neighbour semitones; the key's plucked notes of that pitch: +15.1 and +14.6 dB. A sustained, pitch-specific test (rise ≥ 6, louder ≥ 3, stays ≥ 3, present ≥ 6 dB or not measurable) passes at 1 of 74 slaps on string 6 and 2 of 60 on string 5 (at two of the 74 X events) |

### How a note is judged (`bin/notecheck.py`, `bin/notecheck2.py`, `bin/verdict.py`, `bin/make_check1_rise.py`)

Round 1's measures and rules, unchanged except for the tap rule below. A note's own partials leave out any partial
within 40 cents of a partial of another note that starts within 40 ms or rings into the attack.
- **attack:** the dB rise of its own partials for an attack anywhere within ±50 ms of the onset (median over partials
  1-6, 23/46 ms window, or the power sum of partials 1-8);
- **louder:** comb power in 186 ms after the attack over 186 ms before;
- **added:** power added at its partials against the louder neighbour semitone that is not itself sounding (partials
  280-5,000 Hz, none shared with another sounding note); **present:** the same on the power after the attack.

Levels: **S** = attack ≥ 3 dB, louder ≥ 1 dB, added ≥ 0 dB (or not measurable). **C** = attack ≥ 3 dB and present
≥ 3 dB (or not measurable). **L** = a hammer, pull or slide target whose (target − origin) salience rises ≥ 3 dB
within ±50 ms. Null sets (`out/notefeat2.json`, `logs/rules.log`, `bin/nullx.py`, `bin/nullx2.py`):

| rule | key notes | null A: a ringing key pitch at another event's attack (341) | null B: a ringing pitch at a quiet time (1,744) | at slaps: a ringing pitch the X event does not strike (69) | at thumps (55) |
|---|---|---|---|---|---|
| S | 83.6 % | 15.8 % | 2.1 % | 10.1 % | 16.4 % |
| S with the neighbour test measured | 45.3 % | 4.4 % | 1.0 % | | |
| S or C (round 1, any tap accepted) | 96.3 % | 60.7 % | 8.5 % | 81.2 % | 72.7 % |

- **Change from round 1:** at a slap or thump within 30 ms, round 1 accepted any attack as C. The tap nulls show that
  passes 73-81 % of ringing pitches nobody struck, so here C at a tap needs a measured presence ≥ 3 dB; otherwise the
  note is **N-tap** (not confirmed).
- **Eye overrides** (10 notes, `out/eye_overrides.json`, each with its reason in `check1.json`):
  - 4 string-6 bass notes in bars 19, 20 and 51 (#125, 131, 136, 387): N-absent → C. Their neighbour test used two
    partials, one of them hit by the leakage of a ringing note's 2nd partial. Their own comb is the loudest of ±2
    semitones and their partials 3, 4, 6 and 8 lead by 2-33 dB, 13 of the 16 by 14 dB or more (`bin/nbr.py`,
    `logs/nbr.log`).
  - #159 (bar 22) and #337 (bar 46): → C, the same comb test.
  - #581 (bar 73, inside an X chord): → C. It is +21.7 dB louder after than before and +20.9 dB over its neighbours.
  - #63 (bar 13): → C. Its comb rises 14.8 dB at the onset (`frames/look_N1.png`, `look_N2.png`).
  - #31 (bar 9 pull-off) and #425 (bar 54 slide): → L by eye (`frames/legato_a.png`).
- **Looked at by eye:** 20 random notes (seed 8; `frames/random20_a.png`, `random20_b.png`): 13 show their pitch
  starting at the key line (one of them as a pull-off step). The other 7 are re-strikes of a ringing pitch or notes
  struck with a slap or thump: the pitch is there, but no clear start shows.
  Also every N note, every legato target (`frames/legato_a.png`, `legato_b.png`), the rolls of bars 9, 11, 29 and 45,
  the chorus string-5 notes (`frames/oct_s5.png`) and the strict missing-note candidates (`frames/miss_a.png`,
  `miss_b.png`, `miss_c.png`).

## Problems (largest first)

### 1. Eight roll notes sit 55-82 ms before they are struck; three more are doubtful

- **Where** (`out/roll_moves.json`, `logs/roll_moves.log`; `check1.json` evidence `roll_move`):

  | # | bar | string | key onset s | struck at s | key early by | own pitch flux after the key time | SuperFlux from the new time (in brackets: none within 10 ms) |
  |---|---|---|---|---|---|---|---|
  | 207 | 29 | 5 | 64.058 | 64.113 | 55 ms | +44 ms | 0 ms |
  | 216 | 30 | 5 | 66.508 | 66.573 | 65 ms | +52 ms | (-68) |
  | 268 | 37 | 5 | 82.855 | 82.937 | 82 ms | +72 ms | +5 ms |
  | 277 | 38 | 5 | 85.287 | 85.358 | 71 ms | +60 ms | +1 ms |
  | 323 | 45 | 4 | 101.796 | 101.858 | 62 ms | +54 ms | +2 ms |
  | 324 | 45 | 3 | 101.860 | 101.938 | 78 ms | +74 ms | +3 ms |
  | 544 | 69 | 5 | 158.163 | 158.224 | 61 ms | +52 ms | (-67) |
  | 553 | 70 | 5 | 160.560 | 160.642 | 82 ms | +78 ms | +2 ms |
  | doubt: 28 | 9 | 3 | 17.154 | 17.229 | 75 ms | +14 ms | (-43) |
  | doubt: 46 | 11 | 3 | 21.867 | 21.996 | 129 ms | +48 ms | (-68) |
  | doubt: 482 | 62 | 5 | 141.723 | 141.795 | 72 ms | -14 ms | (+64) |

- **What.** All 11 are upper notes of rolled chords. 10 of them the key puts on the attack of a lower string of the
  same roll; the 11th (#324) sits on the next lower string's pluck. All are an octave or two octaves above the bass,
  so their pitch rises with the bass, and the builder's rule fell back to the bass attack for them (its record calls
  roll timing "the least sure part of the key").
- **The evidence for the later times:**
  - The clicks of a roll come evenly spaced in string order. In the 7 chorus rolls the clicks sit at about -17,
    +38..+65 and +109..+164 ms of the bass: three plucks for three strings (`logs/rollclicks.log`). In bar 45 they
    sit at -25, +45 and +125 ms: the key's string 3 time is the string 4 pluck.
  - Each moved time is a click + 17 ms, the offset measured on the bass notes. My HFC detector puts an onset within
    3 ms of each one, and SuperFlux puts one within 5 ms of 6 of them.
  - **For the 8, the note's own partials have their largest flux 44-78 ms after the key time**, 4-13 ms before the
    proposed one (`check1.json` evidence `roll_move.pitch_flux_peak_ms_from_key`, searched within ±120 ms).
  - The thump is not the extra click: the 21-108 Hz band rises at the bass only (`logs/lowband_chorus.log`).
  - Against them: in the chorus bars the string-5 note already rings from the previous bar's X chord, and no new
    blob is seen at its pitch at the later click (`frames/oct_s5.png`). A test of the octave partials did not show
    extra energy there either (`logs/octave_s5.log`).
  - For the 3 doubts, only the clicks and HFC point to the later time; the pitch flux does not.
- **The other 47 upper notes** are on their own times, each within 20 ms of a click (in bar 45 the click the key
  uses for string 3 is string 4's, as above). Four more of the 18 shared ones (bars 47, 53, 75 and 77) may be struck
  14-46 ms after the lower string, which is inside 50 ms.
- **Effect.** A note finder that hears one of these at its attack is charged with one miss and one invented note: up
  to 8-11 notes, 1.3-1.7 % of the key. Rolls are where the AO-082 "early" fault returns.
- **Fix.**
  - Move the 8 to `roll_move.proposed_onset` in `check1.json` (click + 17 ms; 10 ms earlier is as good, given the
    pitch flux).
  - Then recompute the let-ring offset of the note before each on its string: #211, 272, 321, 549 end 10 ms before
    the old onset now. Then run `check-truth`.
  - The 3 doubts are for the audit to settle, with `bin/rollpic.py` and `bin/ppic.py` at those times. Until then,
    score with and without them.

### 2. The key's `conf` disagrees with this check on 44 notes

- **27 notes the key calls `tab` are heard here:**
  - **21 at level S:**
    - 11 are string-6 bass re-strikes. They include 6 of the 8 chorus bass notes at beat 4 (bars 29, 30, 37, 38, 69
      and 70; the key already counts bars 61 and 62 as heard). Those are soft thumb strokes with no click, but their
      fundamental rises 20-31 dB in the 46 ms measure (+4 to +10 dB in a 23 ms window) at the key time
      (`frames/pp_284.png`, `pp_489.png`).
    - 6 are fretted notes inside X chords, 3 are roll notes and 1 is another note.
  - 5 at level C, and 1 by eye (L, the bar 9 pull-off).
- **17 notes the key calls `tab+audio` are not confirmed here:**
  - 13 N-tap: fretted notes struck with a slap (8) or a thump (5), where only the broadband hit rises and the pitch
    test cannot be made.
  - 4 with no attack at their own partials:
    - re-struck ringing notes in bars 16 (35.074 s) and 21 (47.055 s);
    - one note inside the bar 18 X chord;
    - the top note of the bar 38 roll (85.420 s). Nothing of its own rises at the key time, but its click (+126 ms of
      the bass) matches the key time.
- **Effect.** The heard-only recall is computed on a set that holds 17 notes not confirmed and leaves out 27 that are
  heard. The main score (all notes) is not affected.
- **Fix:** take `conf` from `check1.json`'s `verdict` (S, L, C = `tab+audio`; N = `tab`), or from S with the neighbour
  test measured + L for a strict heard set (297 notes). Then run `check-truth`. If the builder disagrees on a note,
  look at it with `bin/look.py` (CQT with the key's notes drawn on) and `bin/ppic.py` (per-partial traces).

### 3. One note runs past the next note on its string

- **Where:** #579 (bar 73 downbeat, the unison note that stands for strings 2 and 3) ends at 169.799 s, the 2 s cap.
  But #580 on the same string starts at 168.710 s (`out/schema.json`, `overlap_same_string`).
- **Why:** the offset follows the plucked string 3, which rings on. The note is filed under string 2, whose next note
  comes 0.91 s later.
- **Effect:** onset scores none; onset+offset and frame-level string scoring see string 2 sounding twice.
- **Fix:** set its offset to 168.700 s (the next string-2 onset − 10 ms). Or keep it and say in `derivation.unison`
  that a unison note's offset follows the string that rings longer.

### Small timing notes, inside 50 ms (no fix needed)

- The bar 9 pull-off target (#31, 17.450 s): its pitch takes over 0-40 ms before the key time.
- The bar 54 slide target (#425, 124.825 s): it arrives about 0-25 ms after the key time, with the slap at +29 ms.
- The unison downbeats (bars 33, 65 and 73): the pull-off step and the pluck land 13-18 ms before the key time
  (`frames/legato_b.png`).

## Doubts (none changes a fact the scoring relies on)

- **X slaps and the open strings** (`logs/xslap.log`, `frames/x_b56.png`):
  - At 73 of 74 slaps on string 6 and 58 of 60 on string 5, the open strings show the broadband hit but no sustained,
    pitch-specific note. This agrees with the builder's "rises ≥ 6 dB" figures: a rise, not a note.
  - In the X-only bars 24 and 56, the slapped strings rise 6-35 dB and stay 5-20 dB up at 11 of 20 string-slaps, but
    they are only -6 to +8 dB over their neighbour semitones. At one of those slaps both slapped strings ring with
    their pitch (+6 to +9 dB over their neighbours) to the end of the bar.
  - Kept as taps here, as in round 1. A note finder that writes them is "at a slap" in PLAN.md's kinds of invented
    notes.
- **Missing-note candidates** (`logs/missing_class.log`). The 40 strict ones are:
  - 9 high pitches with no line of their own;
  - 7 early rises of a key note of that pitch 70-170 ms later (roll tops and slide targets);
  - 5 smears next to a low note at its attack (a semitone from it or its octave);
  - 3 strings set ringing where no note is written on them (bars 23, 51, 55);
  - 1 partial of a sounding note;
  - 15 others, each looked at (`frames/miss_a.png` to `miss_c.png`):
    - attack smears;
    - a note ringing beyond its estimated offset (5.178 s);
    - leakage next to a ringing note (101.361 s);
    - a small event 76 ms before the bar 48 pos 2 attack (110.068 s) with no line of its own.
  - None shows a separate sustained note.
- **Unexplained detector onsets:** 52 SuperFlux onsets lie more than 50 ms from every note and tap. All are weak: at
  most 0.10 of the maximum, against a median of 0.16 at the key's onsets. They are the builder's squeaks and blips,
  touch clicks, and the later roll clicks of Problem 1 (64.113, 82.942, 85.359, 101.941 and 160.644 s).
- **Touch clicks after the chorus beat-4 bass notes:** in bars 30, 38 and 62 a click follows 38-64 ms after the soft
  bass stroke. In bars 38 and 62 the upper partials drop there (`frames/pp_284.png`, `pp_489.png`): a hand touching
  the strings, not a note.
- **C level (66 notes) is not pitch-specific** (null A passes S or C 61 % of the time). 240 of the 529 S notes had no
  measurable neighbour test (mostly low notes whose partials coincide with ringing ones). Use the strict set (297)
  where specificity matters.
- **Roll basses** sit on the pitch rise. Their click comes 17 ms before it (nail noise), and the waveform changes 0-12 ms
  before it (`frames/wave_bass.png`). Inside any tolerance.
- **Not re-checked here:** the tab readings themselves (the two readers agree on every note head), beats, downbeats,
  chords and the key's tempo. No beat tracker was run.

## Runs and files

- `gtr-run` r1830: per-note per-partial evidence and null sets, 2 cores, 46 s, after a 229 s wait for a slot.
- `gtr-run` r1850: missing-note scan, 2 cores, 82 s, after an 864 s wait.
- Everything else ran in a few seconds.
- Python: `/home/user/gtv/tools/venv-bp/bin/python -I` (librosa 0.11; numpy 1.26 as in round 1's check).
- The never-publish scan of this record is in the work folder's `PROGRESS.md`. Nothing was committed.
