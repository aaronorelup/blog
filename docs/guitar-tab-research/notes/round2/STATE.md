# NOTES round 2: state log

Plan: `PLAN.md`. Newest entry last.

## 2026-12-08 05:15-05:50 UTC: start

- Aaron's direction in this session's chat (quoted in PLAN.md): clean the audio of slaps and ringing, Opus with the
  pitfalls told in advance, the haze worked on properly (annealed, a length per note), aim for 95 to 98 on average,
  another post and film.
- The box restarted overnight; every working folder survived (/home/user/notes, /home/user/gtv, /home/user/gtr).
  Superseded film joins and render backups deleted (3.5 GB); 16 GB free.
- Claude weekly window 44 % used at 05:16 UTC; resets 2026-12-09 11:00 UTC. Experiments first, the film after the reset.
- **AO-112 claimed** on main as a text-only draft (6b148fba, `src/content/posts/guitar-notes-round-two.md`), so the id
  cannot collide as AO-110 did.
- Projects page: work "Getting every note, round two" (take #627), step "Notes round two: toward 95 to 98".
- Workflow `notes2-heldout-keys` (wf_4c36ad4e-da3): lane K, three new songs (slots steel / nylon / other, slugs h2-*).
- Workflow `notes2-design` (wf_09d874dc-dff): designs for lanes C, H, J, O with pilots, then BUILD.md and a critic.

## 2026-12-08 06:55-07:10 UTC: designs in, build launched

- Design workflow done (6 agents, 1.9 M subagent tokens, 90 min): `design-{C,H,J,O}.md`, `BUILD.md` (synthesis),
  `CRITIC.md` (32 changes applied, 10 open items). Pilot folders under `/home/user/notes/runs/round2/design-*/`.
- Pilot headlines: C: cleaned audio helps gaps-paper inside the vote (+0.005 to +0.022 on three slap-dense crops) and
  hurts fl; time-gated slap removal fails even with the key's taps. H: the annealed schedule spreads the decisions as
  Aaron asked but needs a real end-of-note rule; the fixed decay rings 1.24-1.48x too loud on standard. J: a per-note
  judge trained across songs does not beat the vote yet (+0.0006); its use is the doubt list. O: Opus must be right on
  more than 64 % of band notes to gain; round 1's comparable edits were right on 32 %.
- The lead's decisions on the critic's ten items are in `BUILD.md` (section before "Briefing a builder").
- Weekly window 48 % at 06:35 UTC. Build T0 about 07:10 UTC; due times in `BUILD.md` from T0.
- 07:00 UTC build launched (T0), six workflows, each unit a builder plus an independent checker; shared brief
  `/home/user/notes/runs/round2/BRIEF.md`, hand-off markers in `/home/user/notes/runs/round2/markers/`:
  `notes2-s0` wf_72884d67-3ff, `notes2-c` (C-A, C-C) wf_7177aa9b-580, `notes2-cb` wf_4cb8efc1-34f,
  `notes2-h` (H-A, H-B) wf_de670ad6-fe3, `notes2-j` (J-A, J-B, J-C) wf_5894719c-78d, `notes2-o` (O-A, O-K, O-B, O-C)
  wf_10867698-070. X (the pick and the freeze draft) is launched by the directing session once P2-P6 are in.
