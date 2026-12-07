# FINAL CHECK: post lens (AO-111, guitar-notes-played, film j4)

Checker `final-check-post`, 2026-12-07, about 22:40-23:10 UTC. Review only: nothing under `production/notes-film/` or
`/home/user/land` was changed except this report. Post read: `/home/user/land/src/content/posts/guitar-notes-played.md`
(identical to `film/j4/post-for-review.md`, `diff`; its `<ao-shots>` block identical to `film/j4/ao-shots.html`).
Film: `film/j4/film.mp4` = `/home/user/gtv/render/guitar-notes-played.mp4` (`cmp`), 957.701 s. Work folder:
`/home/user/gtv/work/notes-film-final-post/` (`frames/` film frames at every still time, `webp/` the web pictures as PNG,
`costsplit.now.out`, `uncounted-sessions.txt`, `settle.py`, `markcheck.py`). gtr-run (lane notes/film-final, 2 cores
each): r1718 (frames), r1720 (still settle test), r1725 (ch05 frames after still 06), r1729 (stills and poster against
j3 and j4).

**Verdict: FAIL on one BLOCKING sentence in the post, plus one BLOCKING flaw in the cost script that the planned
re-measure would publish.** Both are one-line fixes. Every number in the summary, card, opening, bullets, both tables,
the details blocks and the cost arithmetic matches its record. The fixed nylon sentence and the new hand-position
sentence are right. Post and film agree. All 11 `data-t` and labels match `chapters.vtt`. All links resolve.
`npm run check` shows only the two expected R2 errors. `scan.sh` is clean. 15 NITs.

## BLOCKING

**B1 · post l.178-179 (details "How it was run") · "They stay off the site because most of the tabs are sold."** The
records show that only one of the three tabs is sold. Closer's is sold today: PaidTabs $7.99 and MyMusicSheet
(`notes/heldout/closer.md`, Rights note), and its key was read off the video's own tab strip. September's tab is a free
PDF in Intellimusica's "Free TABs" (`heldout/september.md` l.26-28). Three Little Boats' is "the lesson's own sheet, a
free PDF" (`heldout/boats.md` l.30). The film says "the key's tab is sold" only about Closer (14:44), which is right.
Smallest fix: "They stay off the site because the tabs are the arrangers' own work, and one of them is sold."

**B2 · cost method, before the re-measure · `film/costsplit.py` `FILM_WF`.** A workflow missing from `FILM_WF` is counted
as research. The final-check workflow `wf_38c4953c-b28` (`final-check-post`, `final-check-film`, started 22:37:56Z) is
film work, and it is already counted under research. Re-running the script now (`costsplit.now.out`) gives research
"transcripts 145", up from 143, and $554.08, up from $550.83. The research row would then say "144 and the directing
agent" for a research part that used 142 agents. Any later film workflow (fixes, the publish) would go the same way.
Smallest fix: before re-measuring, add `wf_38c4953c-b28` (and any later film workflow) to `FILM_WF`. A safer rule lists
the research workflows instead (`wf_046a9e05-dec`, `wf_899edb11-c27`, `wf_8ce83282-775`, `wf_b68182bd-1ab`,
`wf_c2e67ee4-2b0`, `wf_6f7841fb-683`, `wf_14f3f6aa-336`, plus the direct e3-dummy subagent) and counts everything else
as film.

## NITs (smallest fix each)

1. **"the last post" (l.44, 61, 92, 123, 136, 199).** Since AO-110 went live today it is the last post. It used the same
   six recordings, and this post now links it too. Only the first mention is linked to AO-082. "The biggest gain was a
   checkpoint the last post never tried", "best tool in the last post" and "the same as in the last post" can now be
   read as AO-110. Both posts were researched in parallel after AO-082, so a reader coming from the ledger could be
   misled. Fix: link it as "[my tools post](/ledger/guitar-tab-tools/)" and say "the tools post" after that. The film's
   two "the last post" cues (2:34, 3:28) can stay, since the post's wording ties them to AO-082.
2. **Opus bullet (l.83-86) leaves out where Claude Opus picked.** The seven attempts ran only on each song's 8
   most-disputed 4-second stretches (`results/e3-blind.md`, The task). "Better, by up to 5.8 points" and "differed by
   4.1" are scores on those stretches, not on whole songs. The film says so ("each song's eight most disputed stretches",
   11:03). Fix: "...it picked one list for each of the 8 stretches of 4 seconds per song where the lists disagreed
   most...".
3. **"the guitar filters" means two filters, not three (table rows l.120 and l.138, bullet l.76).** The frozen "+filters"
   are range and strings only. LOOP's hand filter is "not applied ... the post says so" (`frozen-rules.json`, methods
   "+filters"), but the post never says so. The bullet names all three, and the new sentence credits the hand positions.
   The hand filter also removed none of the vote's invented notes (`e5-filters.md`), so no number changes. Fix: "the
   range and string filters" in the two rows, or one sentence in the bullet: "The hand filter wasn't used on the new
   songs, because no hand positions existed for them when the rules were frozen." AO-110 reports hand reach helping
   (+8 in 100 placing notes on strings), so a clause like "there it helped place notes on strings, here it found no wrong
   note" would also keep the link from reading as a contradiction.
4. **Cost: sessions outside the transcript folder.** `costsplit.py` reads only this session's folder. The N-E3 attempts
   ran as fresh `claude -p` sessions: 7 attempts and 2 dummy runs, all Opus 5.5, about $4.3
   (`/root/.claude/projects/-home-user-e3-*`, `uncounted-sessions.txt`). The "192 agents" leaves out the seven attempts
   the post itself describes. Three tiny Haiku 5.5 harness probes (`...scratchpad-iso`, $0.12) are also not counted. Fix:
   add the 9 e3 transcripts to research at the re-measure. The probes can stay out (harness tests).
5. **Credits have no `cost`, although it was measured.** WRITING "Credits" asks for `cost` "only if it was measured", and
   it was. AO-110 leaves it out too, so this may be a deliberate pair. Fix: `cost: <re-measured total>`, now about 936.
6. **Takeaway is 165 characters, aim under 160** (WRITING; the checker did not flag it). Fix: "Averaging the guitar
   models' output scored 93.4." (drop "three ": 159).
7. **Main read is 1,372 words, over the deep-dive tier of about 1,200.** Sections: opening 243, What came out 522,
   Diffusion both ways 210. Fix: fold "Diffusion, both ways" into a `<details>`.
8. **"under 3 minutes a song each" (l.174).** Transkun on Closer took 196.9 s on 2 cores (gtr-run r1573). Every other
   tool run was under 170 s. Fix: "at most about 3 minutes a song each".
9. **Still 01 alt "under the question".** The picture has the hands above the question. Fix: "above the question".
10. **Still 06 is taken while the rows are still filling in** (ch05 +13.4 s, film 514.7). The Basic Pitch row and the vote
    row are empty, but the alt says "five note finders' rows and their vote". At film 525.0 (ch05 +23.7) every row and
    the vote are drawn (`frames/ch05_sheet.png`). Fix: move the pick to about +23.5 s, or alt "...rows filling in,
    before the vote".
11. **Terms a newcomer won't know.** "capo" (l.45, 93) and "tabs" (l.43) are never explained in the post. The film and
    AO-110 explain both. "CPU" appears in card point 1 and l.65, where the film says "plain processor". Fix: "a capo (a
    clamp across the strings that raises every note)", "tabs (guitar music written as fret numbers)", "a plain
    processor".
12. **Card point 2 "from the same researchers".** The card never names any researchers. Fix: "from the makers of the
    best guitar models".
13. **"a diffusion method like the ones in my three AI experiments" (l.46).** Only one of AO-087's three starts from
    noise (the training run you can hear). Fix: "like the one in".
14. **"I didn't pay that. It ran on my Claude subscription." (l.192)** reads as the two-sentence flip WRITING bans. Fix:
    "...that comes to about $900, all on my Claude subscription. The film was about $350 of it."
15. **The cost numbers have no public record.** Round-2 NIT 3 is half done. `costsplit.out` exists but sits in
    production, not in the research folder the credit line points to. Fix: commit the re-measured table (no session
    ids) to `docs/guitar-tab-research/notes/` with the rest.

## What was checked and holds

- **Numbers against the records** (`e7-heldout.md`, `frozen-rules.json`, `e0`-`e6`, `riley-rolls.md`, `e3-blind.md`):
  - **Held-out table:** all 22 values (vote 89.2/96.3/93.7/93.1, averaged 88.9/97.1/94.2/93.4, checkpoint
    88.1/96.3/94.2/92.9, guitar-fl 86.0/95.9/89.7/90.5, per-bar 89.6/97.6/92.8/93.3, union 94.7/98.8/98.3).
  - **Development table:** all 21 values. The anchors 0.919906/0.829856/0.89172 match, and Noise2Fret's best is
    60.1/38.3/39.4.
  - **Text:** takeaway and opening 93.1/92.9/93.4. Vote +1.2 (0.9024-0.8903) and +0.2. Checkpoint 95.4 vs 92.0, and its
    gain is mostly precision (42 vs 102 invented). Noise2Fret 5-27 s, 38-60 vs 80-95, and as a voter -0.005 on steel and
    +0.005 on nylon. Haze 25,000-38,000 candidates (24,622-38,006), 85/65/74, refiner +0.000/+0.002/-0.006, about a
    minute a song from four tools' onsets plus flux. Opus up to 5.8 (0.856-0.798), runs 4.1 apart (0.856-0.815), 1-3
    minutes. Per-bar 93.3, found 95-99. Timing shifts at most +0.0084 (`e0` section 3). 0.05 on Three Little Boats.
- **The fixed nylon sentence** (l.127-128): "changed nothing on September (+0.0001) and lost half a point on Three Little
  Boats (-0.0046)". This is `e7-heldout.md` "What it says" and the film's 14:54-15:01, word for word in meaning.
- **The hand-position sentence** (l.78-79): LOOP published the hand windows `e5-filters.md` used (section "What was
  run", commit db507bf2 on `research/guitar-tab-loop`). STATE.md shows LOOP running alongside NOTES on 2026-11-27.
  `/ledger/guitar-tab-hand-reach/` is AO-110 on `origin/main` (f23eb79e), `draft: false`, not unlisted. It is live (200)
  and in the live `previews.json`.
- **Post against film** (`j4/captions.vtt`, frames). They share the same results, names (guitar-fl, guitar-gaps, the
  untried checkpoint, Transkun, Basic Pitch, Noise2Fret, the vote, the averaged output) and story, with nothing
  contradicting. The film says "the last post" for AO-082 twice (see NIT 1). Captions are identical to j3's, and no cue
  holds an AO number other than "AO-087".
- **Film block.** Every `data-t` equals its `chapters.vtt` start to 0.01 s, and every label equals the chapter title (11
  of 11). The figcaption "15:57" is the floor of 957.70 s. The aria-label is the film's title.
- **Pictures.** All 11 stills are 320x180 (2.9-9.5 KB) and the poster is 1280x720 (53.5 KB). The card still is 640x360
  (30.4 KB) and the loop 640x360, 3.04 s, 73 KB. Each still equals the j4 frame at its pick time and is a shade closer to
  j4 than to j3 (r1729). The poster is clearly j4 and shows "AO-111" (as does the card), with no "AO-110" anywhere.
  - **Settled:** the frame-to-frame change at ±0.5 s is under 1 grey level for every still but 01, 09 and the poster,
    where only the playing guitar footage moves (r1720). Still 06 is the exception for content (NIT 10).
  - **Alts:** 02-05 and 07-11 describe exactly what is shown, numbers included (5,271 candidates on still 05, 159 = 49 +
    51 + 1 + 58 on still 08, the three songs on still 09, the three app cards on still 10, the credits line on still 11).
    The card alt matches the loop (5,271 to 2,467 within round 1). The loop's first frame equals the card still.
  - **Never shown:** no tab strip, no key, nothing of AO-078 and none of Aaron's recordings in any still, the poster or
    the card. Closer appears as hands only.
- **Cost** against `costsplit.py`/`.out` (earlier run): the post's research row is the script's research part exactly
  (6,810,141 / 1,328,159,769 / 27,810,370 and 1,236,345 = $550.83). Its film row ($347.47, recomputed from the post's own
  figures with input 20,235 - 13,014) is the earlier run of the same script.
  - **Method:** workflow-to-part split, main transcript cut at 2026-12-07T15:47:01.924Z (Aaron's "okay, you have my
    permission to continue and push it live when done"), and dedupe by message id. Cache writes are split by
    `ephemeral_1h_input_tokens`.
  - **Prices:** $4 / $20 / $0.20 / $5 / $8 are Opus 5.5's list prices (claude-api reference) and AO-082's table.
  - **Agent counts:** 142 = 137 research agents on 2026-11-27 + 4 in the two e3 workflows + the e3-dummy subagent. The
    film's current 54 is the 8 FILM_WF workflows. 192 = 142 + 49 + 1.
  - **Totals:** 10.5 M output, 2.3 B cache reads, $898. Every counted transcript is claude-opus-5-5. The orchestrator ran
    at effort xhigh.
  - **How the text describes it:** honest. The directing agent's N-E3 orchestration after the cut (about $6) falls in
    the film share, as the stated rule says.
  - **ElevenLabs** 5,894 = 5,079 (other chapters) + 815 (ch06), the account counter before and after the voicing
    (`voice.json` credits). No later TTS request exists.
- **WRITING / PREVIEWS.** No em or en dashes, semicolons, exclamation marks, curly quotes or banned phrases. There are
  two colons in prose. First person is Aaron, and the bold leads carry the points. Title 54, summary 175, verdict 24,
  points 115 / 106 / 115 characters. Credits name owner Aaron, worker "Opus 5.5 fleet" and orchestrator "Opus 5.5 xhigh".
  The italic credit line is last. Three Little Boats' "CC BY 3.0" is the footage's required attribution, and GuitarSet
  carries no licence label.
- **Links.** `/ledger/guitar-tab-tools/`, `/ledger/three-ai-experiments/` and `/ledger/guitar-tab-hand-reach/` are
  listed on origin/main, live (200) and in the live `previews.json`. archive.org, intellimusica.com and the research
  folder answer 200. `git ls-tree origin/research/guitar-notes docs/guitar-tab-research/notes/` holds STATE.md,
  frozen-rules.json, results/ (10 records incl. e3-blind.md, e7-heldout.md), heldout/ (records only), and film/. The
  repo is public (`private: false`).
- **Checks.** `npm run check -- src/content/posts/guitar-notes-played.md` shows 2 errors, both "not in R2" (the card
  loop l.21 and the film l.26), and 0 warnings. `scan.sh` on the post shows 0 never-publish hits and is clean. It is
  also clean on `captions.vtt`, `chapters.vtt` and `picks.json`.
