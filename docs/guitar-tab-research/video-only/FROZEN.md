# Frozen methods for the held-out run

Frozen 2026-12-08 about 23:00 UTC, on the six development songs only. Nothing below changes after the held-out songs
(h2-rise, h2-footprints, h2-hurt) arrive; they are run once with exactly this.

| Method | Rung | Exactly what runs |
|---|---|---|
| B, pitch-only layout | L5 | `layout.layout(P1 notes, tuning, capo, lam=0.5, open_bonus=0.0, low_pref=0.03)`. Chosen on the dev songs from a 27-setting grid (lam 0.5/1/2, open bonus 0/0.3/0.6, low-fret preference 0/0.03/0.1); every setting scored 0.843 to 0.846 mean string accuracy given the right pitch, so the baseline is not sensitive to them |
| F, video fusion | L5 | `fusion.run(...)` with `W_H=1.0, SIG_S=1.0` and the other weights at their defaults (`W_NOTE=0.6, W_OPEN=0.4, mu=1.0, OFF=0.35, CAP=4.0`, fingertips median over -60..+20 ms, layout defaults lam=1.0, open bonus 0.3, low-fret preference 0.03). Chosen from 25 settings in two rounds; all scored 0.874 to 0.901 |
| CV onsets | L0 | `cv_onsets.onsets(song, k=1.0, lag=0.06, sig="diff")`: peaks of frame-difference energy in the picking-hand box (MediaPipe), z-score over a 2 s median/MAD, +60 ms |
| CV doubt | L6 | rank P1 notes by `-support + 0.1 * pz` (support = how many of the five single audio tools have the same pitch within 50 ms; pz = peak picking-hand motion z-score in -120..+10 ms). Reported as AUC against the audio-only ranking `-support` |
| CV legato, CV percussive events | L6 | `cv_l6.flags` thresholds `Z_LEG=1.0, Z_FRET=1.5, Z_EV=3.0` |
| V, vision agent | L0-L6 | the same brief and the same rung messages (`scripts/vbrief.txt`, the rung texts in RESULTS.md), one Opus 5.5 agent per song, 20 s window chosen from a frame grid before scoring |

Geometry (L2) and hand landmarks are produced by the same scripts as on the dev songs (`cv/geom` method in GEOMETRY.md,
`scripts/hands.py`).

## Changes after scoring started

- 2026-12-08 about 23:10 UTC: the geometry agent's final report added an exact mapping per frame (`Hp` and a per-shot
  string-fan constant `phi`: x, yt from `Hp`, then y = yt / (1 + phi x)), because one homography cannot follow strings
  that fan out along the neck. `cv_map.py` now uses it wherever it exists. capo and tuning were re-tracked and
  september's frames where the nut end lagged were set not ok. The fusion weights stay as frozen above; with the new
  mapping they score 0.8985 mean string accuracy given the right pitch on the dev songs (0.8982 before), and a re-run of
  8 settings on the new mapping ranged 0.893 to 0.899, so nothing was re-chosen.

## The held-out run (rules fixed before the songs arrive)

- Sanitize: the same frame-grid and scene-cut check; mask any tab, note name or caption found, and record it.
- Hands: `scripts/hands.py` on every frame. Geometry: one geometry agent with the same brief as on the dev songs and the
  same scripts (`cv/geom/scripts`, copied to `scripts/geom/`), output in the same format with `Hp` and `phi`.
- B, F, CV onsets, CV L6: exactly as above, whole songs.
- V ladder: one Opus 5.5 agent per song, L0 to L6, same brief and rung messages, on the window
  [0.3 D, 0.3 D + 20 s] (D = video length), moved later in 5 s steps only if the frame grid shows the camera is off
  the guitar there.
- V5d: one fresh agent per window, same brief, on [0.1 D, 0.1 D + 20] and [0.7 D, 0.7 D + 20].
- Scored once with `scripts/score.py`; checked by two independent checkers per domain, as on the dev songs.
- 2026-12-08 about 23:40 UTC, before any held-out song was scored: the scorer was corrected to the written definitions
  after the independent check (CHECKS.md). The methods did not change; all dev numbers were rescored.
- 2026-12-09 about 00:02 UTC, held-out run, before any held-out score: the h2-rise vision agent reported at L2 that the
  supplied grid's string lines sit one string too high; a check of the geometry QA frames confirmed it for the whole
  video (fret lines correct; h2-footprints and h2-hurt not affected). The geometry agent also had to add an
  optical-flow tracker for h2-hurt's handheld shots. F is reported twice on h2-rise: as delivered (primary, the frozen
  run) and with the string coordinate moved by one string (secondary, "stringfix").
  The L3 message to the h2-rise agent added one sentence confirming its own L2 finding ("its string lines sit one
  string too high on this video; keep your own string numbering"); no other rung message differed.
- 2026-12-09 about 00:07 UTC: the held-out folder names carry the song titles (h2-rise, h2-footprints, h2-hurt), and so
  do three dev ids (closer, september, boats). The h2-hurt ladder agent wrote that knowing the id "Hurt" biased its L0
  chord reading; no other agent's notes mention a song identity. From its L1 message on, the h2-hurt agent was asked
  to read only what the video shows. The held-out L5 window agents for h2-footprints and h2-hurt get neutral folder
  names and song ids (ho-B, ho-C); the two h2-rise window agents had already started under "h2-rise".

Note added 2026-12-09 00:55 UTC: the clock times on the lines above were first written as estimates, and four of
them were wrong (some read later than the events they come before). They are corrected here from the session log and
the commit times; the order of events did not change. Every held-out deviation was recorded in a commit (ba16434 at
00:02:58, ca7049d at 00:08:42) before the first held-out score (00:11).
