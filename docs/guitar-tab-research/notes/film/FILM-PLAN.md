# The NOTES film: plan

The film at the top of AO-111 ("Getting the notes played in a fingerstyle guitar video"; written as AO-110, renumbered when the hand-position post took AO-110 first). Planned 2026-12-07 by the
NOTES session. Built with AO-082's kit (`/home/user/gtv/production/kit/`) by `../../video/PRODUCTION.md` sections 2
(the bench look), 5 (the voice), 6 (build plan) and 6.10 (film-wide rules), delivered by `../../video/EMBED.md`. Same
narrator: ElevenLabs "Mike" (`USXpAZuBZ22GqtSpuKoQ`), eleven_multilingual_v2, speed 0.92, the settings in
PRODUCTION.md 5. A neutral documentary narrator: never "I", never speaks for Aaron, except to quote his question.
Production folder (outside git): `/home/user/gtv/production/notes-film/` (one folder per chapter, `chNN-slug/`, laid
out as PRODUCTION.md 6.2). AO-082's chapters in `/home/user/gtv/production/chapters/` are not touched.

Target 13 to 15 minutes. Every note list heard as AO-082 did: the recording, then the key, then the method, the same
bars, through FluidSynth (program 25 steel, 24 nylon), at least 4 s each alone. Verdict colours as AO-082: sky blue
solid = found, lamp gold dashed = missed, terracotta hatched = made up. Scores are said as "out of 100" (onset F1 x 100,
one decimal), the way the post says them. Every number on screen names its source record.

| # | chapter | length | what it shows | data (records in `docs/guitar-tab-research/notes/`) |
|---|---|---|---|---|
| 0 | Opening | 1:00 | Aaron's question in his words, "Can we do a diffusion method like AO-087?" (DIRECTION.md); the job: which notes were played in a solo fingerstyle video, capo and tuning given; the title card with the one-sentence finding | DIRECTION.md, results/e7-heldout.md |
| 1 | Six recordings, six keys | 1:30 | footage of the three songs to build on and the three held back (closer, september, boats); a key is the player's tab timed to the recording; how a note is scored (pianoroll, found / missed / made up, 50 ms) | heldout/*.md, video/SONGS.md |
| 2 | Where the notes go wrong | 1:45 | the guitar models on one bar of each song, heard; errors: slaps on the steel songs, octaves of ringing notes on the nylon one; the untried checkpoint (95.4 on capo, up from 92.0) | results/e0-rescore.md, riley-rolls.md, e1-votes.md (step 0) |
| 3 | Diffusion, taken literally | 1:30 | Noise2Fret's denoising: the noisy state opens as every note and thins, but that wall is noise; what the model believes is sparse from step 1; 38 to 60 against about 90; the piano models the permission system blocked | results/e2-noise2fret.md; `/home/user/notes/runs/<S>/n2f-traj-*` |
| 4 | Every note, then fewer | 2:30 | the haze, drawn and played: round 0 (5,271 candidates over the capo segment), round by round to 201 standing, 104 strong; each round rendered, each candidate as loud as its weight; 85 / 65 / 74; as a refiner it changed the vote by less than a point | results/e4-haze.md; `/home/user/notes/runs/<S>/haze/` |
| 5 | Five tools vote | 1:30 | per-bar stacked rows (five tools, the vote, the averaged output) against the key; the vote's gain (1.2 points); the per-bar pick with the answer (a ceiling); at least one tool found 95 to 99 of 100 notes | results/e1-votes.md, e7-heldout.md |
| 6 | Opus picks blind | 1:30 | N-E3: Opus 5.5 picks per 4 s window from anonymous candidates, with pictures, then pictures and residuals; its score against the vote and the per-window ceiling | results/e3-blind.md (to come) |
| 7 | What a guitar can't play | 1:00 | range, strings and hand-window filters: never a real note removed, almost no wrong one caught; slap notes are real strings re-struck, three to five tools report them | results/e5-filters.md, e6-slaps.md |
| 8 | Three new songs | 1:45 | footage of closer, september, boats; the rules committed before any score; the table; the vote +0.2, the averaged output +0.6 over the best single tool; one bar heard | results/e7-heldout.md, frozen-rules.json |
| 9 | What the app should run | 0:45 | run the vote (or the averaged output), show where tools disagree, let the user fix single notes; diffusion: not today | all |
| 10 | Credits | 0:30 | the six recordings and players (credit lines from the records), the tools and models, alphaTab if a tab strip appears | heldout/*.md, video/SONGS.md |

Kit needs: per-bar stacked rows (`tabstack` or `pianoroll` with several rows), a round-by-round haze view
(`pianoroll` with an alpha per note from `rounds.npz`, over the recording's picture), a two-row trajectory view for
Noise2Fret (p_xt and p_x0), a results table (`grid`), bar charts (`barchart`).
