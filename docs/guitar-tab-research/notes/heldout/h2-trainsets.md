# Training-set check for the held-out songs (round 2, decision A7)

Lane K of NOTES round 2, agent `k-a7-trainsets`, 2026-12-08 (10:40-11:00 UTC), before the freeze. The question: is any of
the three new held-out recordings (`h2-rise`, `h2-footprints`, `h2-hurt`), or its composition, in the training data of a
note finder round 2 will score? If a model trained on one of these recordings, its score there is not a held-out score.
The same check for round 1's held-out song `closer` was still owed (`../STATE.md`, lane H); `closer` is a development song
in round 2, so it is done here too.

How: each tool's training sets were taken from the round-1 records and the tools' own papers, model cards and packages.
Each set's track list was fetched from a public source (no account, nothing bought) and searched for the four recordings'
platform ids, the performers and their channels, the titles and the composers or original artists. Work folder (not in
git): `/home/user/gtv/work/heldout-a7/` (`SOURCES.tsv` = every list, its URL and what it is; `SHA256SUMS.txt` = SHA-256 of
every file fetched; `fetched/` = the lists; `bin/terms.py`, `bin/search.py`, `bin/slakh_titles.py`,
`bin/fetch_slakh_meta.sh`; `logs/search_*.txt` = every hit with its line; `results.json` = hit counts per list). No audio,
tab or key of any song was opened for this check, and no note finder was run.

## Verdicts

| song | recording | verdict |
|---|---|---|
| `h2-rise` | *Rise* (Katy Perry), Gareth Evans, YouTube `LREp7OrLsw0` (2016-08-25), archive.org mirror | **clean** |
| `h2-footprints` | *Footprints*, an original by Evan Handyside, Vimeo `1253121246` (posted 2026-12-06) | **clean** |
| `h2-hurt` | *Hurt* (Trent Reznor, Nine Inch Nails), AcousticTrench, YouTube `8LU-kq19V3Y` (2017-02-27), archive.org mirror | **clean** |
| `closer` (round-2 development song) | *Closer* (The Chainsmokers), Gareth Evans, YouTube `pU-Xcvnn2w8` (2016-11-17), archive.org mirror | **clean** |

"Clean" means: in every public track list of every training set named below, no hit on the recording (platform id,
performer, channel), none on the composition (title, composer or original artist), and nothing else from the same
channel or source. The few things no public list can show are under [What this check cannot see](#what-this-check-cannot-see);
none of them can hold one of these four recordings.

## The tools and their training sets

The tools are the ones `../round2/PLAN.md` names (lane C re-runs "the three guitar models, Transkun and Basic Pitch"; lane J
gathers candidates from the tools; lane H's haze; lane O's Opus), plus every other tool that entered a round-1 vote or a
round-1 stage (`../results/e1-votes.md`, "Candidates": YourMT3+ and the separation-first run; `../results/e6-slaps.md`:
Demucs `htdemucs_6s`; `../results/e2-noise2fret.md`: Noise2Fret).

| tool | in round 2 | trained on | where that is stated | released |
|---|---|---|---|---|
| **fl** (`guitar-fl.pth`, Riley, Edwards, Dixon, ICASSP 2024) | yes (guitar model) | Kong et al.'s high-resolution piano CRNN (trained on **MAESTRO** v2.0.0), fine-tuned on the **François Leduc set** (79 commercial solo jazz-guitar recordings, 33 guitarists, scores by François Leduc). The paper also trained a variant with **GuitarSet**'s training split added; which variant was uploaded is not stated | paper (arXiv 2402.15258, section 2.2), the package's `instruments.json` ("trained on Francois Leduc dataset"), `/home/user/notes/methods/riley/README.md` | HF `xavriley/midi-transcription-models`, 2025-09-18 |
| **gaps** (`guitar-gaps.pth`, 5,000 iterations) | yes | **GAPS** (classical guitar, about 14 h, over 200 performers, YouTube audio aligned to ClassClef scores), fine-tuned from a MAESTRO piano model; possibly also **GuitarSet**'s training split (the GAPS paper trained both) | paper (arXiv 2408.08653, sections 3 and 4), `instruments.json` ("trained on GAPS"), the Riley README | same repo, 2025-09-18 |
| **gaps-paper** (`guitar-gaps-paper-version-12200_iterations.pth`) | yes | the GAPS paper's version: **GAPS**, possibly with **GuitarSet**'s training split; MAESTRO piano model underneath | the GAPS paper; `/home/user/notes/methods/riley/checker/README.md` | same repo, 2026-08-22 (commit `b7bec65`) |
| **Transkun** 2.0.1 | yes | **MAESTRO** v3.0.0 (piano). MAPS and SMD are test sets only | Yan and Duan, ISMIR 2024 (arXiv 2404.09466), section 5.1; the package ships `createDatasetMaestro.py` only | PyPI, 2024-09-28 |
| **Basic Pitch** 0.4.0 | yes | **GuitarSet**, **MAESTRO**, **Slakh** (the "redux" version), **iKala** (isolated vocals), **MedleyDB-Pitch**. Molina and Phenicx are test sets only | Bittner et al., ICASSP 2022 (arXiv 2203.09893), Table 1 and section 4; the package's `basic_pitch/data/datasets/` (guitarset, ikala, maestro, medleydb_pitch, slakh) | PyPI 0.4.0, 2024-08-16 |
| **YourMT3+** | not offline (round 1 ran it on a public web service; not frozen) | MusicNet-EM, **GuitarSet**, MIR-ST500, ENST-Drums, **Slakh**, EGMD, **MAESTRO**, CMedia, URMP, SMT-Bass | Chang et al. (arXiv 2407.04822), Table 1 | 2024 |
| **Demucs `htdemucs_6s`** (separation before a guitar model; drum-stem onsets) | if lane C uses it | **MUSDB18-HQ** plus an extra set of 800 songs that is not published | Demucs README ("Trained on MusDB + 800 songs"; `htdemucs_6s` = the 6-source version) | PyPI demucs 4.0.1, 2023-09-07 |
| HPSS (librosa) | if lane C uses it | nothing (no training) | | |
| **Noise2Fret** (diffusion tab model) | not frozen in round 1 | **GuitarSet** (player 00 held out) and **GOAT** checkpoints | `/home/user/notes/methods/n2f/README.md`, `../results/e2-noise2fret.md` | arXiv 2608.30854, August 2026 |
| the haze (lane H) | yes | no training set: it fits templates to the recording it is run on, by design | `../round2/PLAN.md` | |
| lane J's keep-or-drop model | yes | fitted leave-one-song-out on the six development songs (closer among them) and GuitarSet dev24; never on a new held-out song | `../round2/PLAN.md` | |
| Opus 5.5 (lane O) | yes | not public | | |

## The track lists searched

Every list was searched for 21 term groups (`bin/terms.py`): the four platform ids; Gareth Evans and Goliath (Guitar
Tutorials); Evan Handyside and Intellimusica; AcousticTrench and the word "Trench"; the titles Rise, Footprints, Hurt and
Closer (whole words); Katy Perry and Rise's co-writers (Max Martin, Savan Kotecha, Ali Payami); Wayne Shorter; Trent Reznor
and Nine Inch Nails; Johnny Cash; The Chainsmokers and Halsey and Closer's co-writers (Andrew Taggart, Shaun Frank, Freddy
Kennett). Case-insensitive, over every field of every row (`bin/search.py`), then a second pass with `grep -i -w` over the
same files. Positive controls: the same grep for a performer who is in GAPS (Edson Lopes) finds 104 lines of its metadata
file, the artist search finds Johnny Cash's *Ring Of Fire* in Slakh, and Nine Inch Nails' *Hurt* and Wayne Shorter's
*Footprints* are both found in the Million Song Dataset's list (the source of Slakh's songs), so a hit is reported when
there is one.

| training set | used by | items in the list | public source (full list in `SOURCES.tsv`) | SHA-256 of the list | hits |
|---|---|---|---|---|---|
| **GAPS** v1 metadata | gaps, gaps-paper | 401 rows (270 train, 30-31 test, the rest unused): YouTube id, title, composer, performer, channel, video title and description; 219 channels, 252 performers, 135 composers | Zenodo record 17152440 (`gaps_v1_no_audio.zip`, `gaps_v1_metadata.csv`) | `0120d418bf20...` (zip `93c20b014e9d...`) | **0** |
| GAPS, newer release | (same) | 401 rows with splits | Hugging Face `xavriley/GAPS` @ `b4c89a33` (`gaps_metadata_with_splits.csv`) | `0124a0e75507...` | **0** |
| **François Leduc set** | fl | 79 tracks (62 train, 8 validation, 9 test), performer and title | the paper's supplementary page (xavriley.github.io/HighResolutionGuitarTranscription), and Hugging Face `xavriley/FrancoisLeducGuitarDataset` @ `a38306c2` (`metadata.csv`, the same 79) | `13392bad3a15...`, `05047b224d65...` | **0** |
| **GuitarSet** 1.1.0 | Basic Pitch, YourMT3+, possibly the Riley models, Noise2Fret | 360 recordings = 30 lead-sheet excerpts x 6 players x comp and solo. The excerpts are the 12-bar blues, *Autumn Leaves* and Pachelbel's *Canon* progressions in 5 styles (Rock, Jazz, Funk, Bossa Nova, Singer-Songwriter) at 2 tempi; six guitarists recruited by the authors, unnamed (00-05), recorded in a studio for the dataset | the box's copy of the annotations (Zenodo 3371780); Xi et al., ISMIR 2018, sections 3-4 | `97b89d3a505f...` (file names), paper `fd7480687fb8...` | **0** |
| **GOAT** | Noise2Fret's GOAT checkpoints | no track list: "all song and artist names were removed from the file" names. 5.9 h of electric-guitar direct-input recordings: covers of popular songs delivered as DAW projects by two content creators, plus about an hour the authors recorded from community tabs (Songsterr) | Loth et al., ISMIR 2025 (arXiv 2509.22655), sections 3.1-3.2 and 4.2; Zenodo 15690894 (files not public) | paper `06e3d663d826...` | cannot be searched (see below) |
| **Slakh2100** (redux) | Basic Pitch, YourMT3+ | 2,100 tracks (1,289 train, 270 validation, 151 test, 390 omitted), each rendered from a Lakh MIDI file matched to a Million Song Dataset track; artist and title recovered here from the MSD id in each track's `metadata.yaml` (2,100 of 2,100 resolved) | the 2,100 `metadata.yaml` from Hugging Face `aashishbishow/slakh2100_midi_only_redux` @ `83a7bd14`; MSD `unique_tracks.txt` (millionsongdataset.com) | `0361ad329a44...` (made by `bin/slakh_titles.py`) | **0** relevant: 2 lines, both not these songs (*Nin-Com-Pop* by Lali Puna; Johnny Cash's *Ring Of Fire*) |
| **MAESTRO** v3.0.0 and v2.0.0 | Transkun; Basic Pitch; YourMT3+; the piano models under fl, gaps, gaps-paper | 1,276 and 1,282 performances, composer and title (classical piano) | storage.googleapis.com/magentadata (the two CSVs) | `cb88a64a1297...`, `b29131ce89a4...` | **0** |
| **MedleyDB-Pitch** 2.0 | Basic Pitch | 103 stems (artist_title in each id) | mirdata index, Zenodo 14022462 | `58b28f919a21...` | **0** |
| **iKala** | Basic Pitch (vocals only) | 252 clips, numeric song ids only (Chinese pop songs sung by professional singers) | mirdata index, Zenodo 14007846 | `66a1646c8b1c...` | **0** (ids only) |
| **MIR-ST500** | YourMT3+ (singing) | 500 YouTube links | `MIR-ST500_link.json` in github.com/york135/singing_transcription_ICASSP2021 | `c266f0ec84fa...` | **0** (none of the three YouTube ids) |
| **MusicNet** | YourMT3+ | 330 classical recordings, composer and work | Zenodo 5120004 (`musicnet_metadata.csv`) | `1308d938bafb...` | **0** |
| **MUSDB18** (and -HQ) | Demucs | 150 tracks, artist and title | sigsep `tracklist.csv` (linked from sigsep.github.io/datasets/musdb.html) | `5e0a92527744...` | **0** |

Not fetched (no guitar and no song list that could hold these pieces, and only YourMT3+ uses them): ENST-Drums and EGMD
(drum kits), SMT-Bass (bass), CMedia (singing), URMP (classical chamber pieces).

## Per song

### `h2-rise`: *Rise*, Gareth Evans (steel string)

Source (from `h2-rise.md`): his YouTube upload "Rise - Katy Perry | Free Guitar Tabs", id `LREp7OrLsw0`, 2016-08-25, via the
Internet Archive item `gareth-evans_202101` (a third-party mirror of his channel). Composition: *Rise* by Katy Perry, Max
Martin, Savan Kotecha and Ali Payami (2016).

- **(a) Same recording or performer:** no list holds the id `LREp7OrLsw0`, Gareth Evans or Goliath Guitar Tutorials. The
  only sets built from YouTube videos are GAPS (219 channels of classical-guitar players) and MIR-ST500 (Chinese pop
  songs); the Leduc set is 79 named commercial solo-guitar recordings, mostly jazz; GuitarSet and GOAT were recorded for
  those datasets.
- **(b) Same composition:** no list has the title *Rise* or any of its writers. Slakh could not have it in any case: its
  songs come from the Million Song Dataset, whose tracks end around 2010-2011, and the MSD has no Katy Perry *Rise*.
- **(c) Other leaks:** no dataset was scraped from his channel, his site or the archive.org item; none of the sets uses
  archive.org.
- **Verdict: clean.**

### `h2-footprints`: *Footprints*, Evan Handyside (nylon string)

Source (from `h2-footprints.md`): Vimeo `1253121246`, uploader Evan Handyside, posted with its tab on intellimusica.com on
2026-12-06 (22:42 UTC); the post says the recording is also out as a single on the streaming services.

- **(a) Same recording or performer:** no list holds the Vimeo id, Evan Handyside or Intellimusica. None of the sets uses
  Vimeo. More decisive still, the recording was published on 2026-12-06, after every tool here was released (the latest,
  gaps-paper, on 2026-08-22), so no tool can have trained on it.
- **(b) Same composition:** no list has the title *Footprints*, and none has Wayne Shorter. Handyside's piece is **his own
  composition, not Shorter's jazz standard**: the post is titled "Footprints \\ Original by Evan Handyside", its page
  calls it an "original song and Christmas ghost story by Evan Handyside", with a short story by Evan and Jennifer
  Handyside (work folder `heldout-nylon/dl/page_footprints-guitar-tab.html`). Its form, from the key's record, is 36
  measures of 4/4 at about 60 bpm (verse twice, chorus twice, an ending). Shorter's *Footprints* (1966) is a 12-bar
  minor-blues chorus in 6/4. Different piece, same title. (Shorter's tune is in the Million Song Dataset, so it could
  have reached Slakh; it did not.)
- **(c) Other leaks:** the streaming single is the same performance and appeared in December 2026, too late for any of
  these tools; nothing else from intellimusica.com is in any list.
- **Verdict: clean.**

### `h2-hurt`: *Hurt*, AcousticTrench (nylon string)

Source (from `h2-hurt.md`): his YouTube upload "Johnny Cash - Hurt Cover (NIN) Fingerstyle", id `8LU-kq19V3Y`, 2017-02-27,
via the Internet Archive item `AcousticTrench-Youtube-Archive` (a third-party mirror of his channel). Composition: *Hurt*
by Trent Reznor (Nine Inch Nails, 1994), played after Johnny Cash's 2002 recording.

- **(a) Same recording or performer:** no list holds `8LU-kq19V3Y`, AcousticTrench or "Trench". This is the case that
  most needed checking, because GAPS is nylon-string guitar scraped from YouTube: none of its 401 rows, 219 channels or
  252 performers is his. GAPS takes its pieces from ClassClef's classical-guitar scores; its 17 pieces by composers born
  after 1950 are by Sergio Assad, Roland Dyens, Dusan Bogdanovic and other guitar composers, plus Randy Rhoads's
  instrumental *Dee*. None is a pop-song arrangement.
- **(b) Same composition:** no list has *Hurt*, Trent Reznor, Nine Inch Nails or a Johnny Cash recording of *Hurt*.
  The two near-hits are not this song: Slakh's *Nin-Com-Pop* (Lali Puna) and Johnny Cash's *Ring Of Fire* (Slakh
  validation track 01702, a different song). Nine Inch Nails' *Hurt* is in the Million Song Dataset, so it could have
  reached Slakh; it did not.
- **(c) Other leaks:** no dataset was scraped from his channel or the archive.org item; MIR-ST500's 500 YouTube links do not
  include it. His free tab is a Guitar Pro PDF on his own site; no tool here trained on tabs alone.
- **Verdict: clean.**

### `closer`: *Closer*, Gareth Evans (steel string; round-1 held-out, round-2 development)

Source (from `closer.md`): his YouTube upload "Closer - The Chainsmokers | Free Guitar Tabs", id `pU-Xcvnn2w8`,
2016-11-17, via the same archive.org item `gareth-evans_202101`. Composition: *Closer* by The Chainsmokers featuring
Halsey (2016; Andrew Taggart, Shaun Frank, Freddy Kennett and others).

- **(a)** no list holds `pU-Xcvnn2w8`, Gareth Evans or Goliath. **(b)** no list has *Closer* or its writers; like
  *Rise*, it is too late for the Million Song Dataset, so it cannot be in Slakh. **(c)** no dataset from his channel or
  from archive.org.
- **Verdict: clean.** So round 1's held-out score on *Closer* (`../results/e7-heldout.md`) stands as a held-out score.
- **What a hit would have meant now:** in round 2, *Closer* is one of the six development songs, so every fitted choice
  (thresholds, weights, lane J's keep-or-drop model, the vote's members) is chosen leave-one-song-out with *Closer* as a
  fold. A tool that had trained on this recording would score too well on it. The other five folds would then trust that
  tool too much, and *Closer*'s own fold would make the method look better than it is. The new held-out scores would stay
  fair, but the choices frozen for them would lean toward that tool. There is no hit, so none of this applies.

## What this check cannot see

- **GOAT's songs.** Its file names carry no song or artist names, and its files are not public, so its compositions cannot
  be listed. Its recordings, though, are electric-guitar direct-input tracks made for the dataset (DAW projects from two
  content creators, and an hour the authors recorded from community tabs). None of the four videos here (acoustic and
  classical guitars filmed with a microphone) can be one of them. At worst, a GOAT cover of one of these songs would be
  the same composition in a different recording. Only Noise2Fret's GOAT checkpoints trained on it, and Noise2Fret was not
  frozen in round 1.
- **Demucs's extra 800 songs** are not published. Demucs is a separator, not a note finder: it reaches a score only
  through a guitar model run on its output.
- **iKala** gives numeric song ids only. Basic Pitch used its isolated vocals (Chinese pop), not any guitar.
- **Which variant the Riley checkpoints are** (with or without GuitarSet's training split) is not stated. It makes no
  difference here, because GuitarSet holds none of these songs or players.
- **Opus 5.5's training data** (lane O) is not public. *Footprints* was posted after its training. The other three
  videos and their tabs were on the web from 2016-2017. A memorised tab could only help if lane O's inputs named the
  song or the player. Round 1's blind runs (`../results/e3-blind.md`) gave lettered candidate lists and 4 s audio
  windows; lane O should keep the song and the player unnamed in its inputs.
- **Tools added after this check.** Any model that round 2 adds before the freeze and that is not in the table above (for
  example, a different separator in lane C) needs the same check against its own training list.

## Files

`/home/user/gtv/work/heldout-a7/` (outside git): `SOURCES.tsv` (each list with its URL), `SHA256SUMS.txt` (55 lines:
every file fetched, and one hash over the 2,100 Slakh `metadata.yaml` files), `fetched/` (about 103 MB, most of it the
Million Song Dataset's track list), `bin/`, `logs/search_*.txt` (every hit in context), `logs/fetch_slakh_meta.log`,
`results.json`.
