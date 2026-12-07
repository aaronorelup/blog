
## B2 (cost split counts the final-check workflow as research): REAL, BLOCKING for the re-measure

Verifier: final-check-verify-post-B2, 2026-12-07. Work files: /home/user/gtv/work/notes-film-final-verify-post/.

- Where: film/costsplit.py lines 6-7 (`FILM_WF`) and line 21 (`part = 'film' if wf in FILM_WF else 'research'`); the
  published table, post lines 202-205, after the planned re-measure.
- What: any workflow not listed in `FILM_WF` is counted as research. `wf_38c4953c-b28` is this final check (its agents'
  meta.json: final-check-post, final-check-film, final-check-verify-post-B1, -B2; first message 2026-12-07T22:37:56Z,
  long after the research ended) and is not in `FILM_WF`. Every agent it starts lands in the research row, and so would
  any later fix or re-check workflow.
- Evidence: the script re-run as it stands (costsplit.asis.out): research 147 transcripts, $565.03 (it was 143, $550.83
  in costsplit.out; 145, $554.08 in the reviewer's run 10 minutes earlier: it grows with every agent of this check).
  The post prints research as "142 and the directing agent", $551, which is right: 7 research workflows
  (046a9e05 94, 899edb11 6, 8ce83282 21, b68182bd 8, c2e67ee4 8, 6f7841fb 2 e3-harness, 14f3f6aa 2 e3-hard) = 141
  agents + the direct e3-dummy subagent = 142. Re-measured as is, the live table would read "146 and the directing
  agent" and $565, and the film row would lose the same tokens.
- Fix (tested, costsplit.research-list.py / .out): list the research workflows and count everything else as film:
  `RESEARCH_WF = {'wf_046a9e05-dec','wf_899edb11-c27','wf_8ce83282-775','wf_b68182bd-1ab','wf_c2e67ee4-2b0','wf_6f7841fb-683','wf_14f3f6aa-336'}`
  and `part = 'research' if (wf in RESEARCH_WF or wf is None) else 'film'` (wf is None only for the direct e3-dummy
  subagent; the main transcript keeps its time cut). Output: research 143 transcripts, out 6,810,141, cache read
  1,328,159,769, writes 27,810,370 / 1,236,345, $550.83, identical to the post's research row; film 59 transcripts
  (58 agents and the directing agent), $395.91 at this minute. Re-measure once after the last film agent finishes, and
  take every figure from that one run: the film row, "192 agents", "about $900", "The film was about $350", and the
  uncached input line.
