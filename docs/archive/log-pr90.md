# Log: PR 90 (moved word for word from LOG.md in PR 93)

## PR 90 · v0.3.90 · Audit: four sweeps of PRs 81 to 89 (2026-12-16)
- **How:** no subagent tool in this run, so the four sweeps were done in this PR, briefly.
- **Correctness** (`ui/lapse.js`, `sim/lapse.js`, `sim/lapsemarks.js`, `sim/snow.js`, the snow in the save): no bug
  found. Played seed 1 at 10× with speed switches, 40 years of frames, the plate open (F, W, Space), the page hidden
  then shown, Esc, a save and reload: no errors, the clock's pause restored, frames kept. Read: thinning doubles
  `every` so a dropped year is never due again; a fire is marked once a year even after a reload in winter.
- **Performance** (`npm run perf`, 4×, against Audit 80's merge fb9cce5 in a worktree, 2 runs each): as Audit 80
  within run noise (ROADMAP Debt). Profile (10 s at 10×, 4×) top self time: `drawImage` 849 ms, `renderWater` 207,
  garbage collector 193. The lapse's per-frame `tick` does not show.
- **Touch** (`npm run touch`): every size clean. The tool now opens the time-lapse plate too: its buttons, the sheet
  switch, the scrub bar and the frame are ≥ 44 px and on screen at all 7 sizes (568×320 included).
- **Docs drift fixed:** INDEX lacked D-266, D-268, D-269, D-270 (it lacked D-255 at Audit 80: twice, so now a check);
  ROADMAP said main.js 412 lines (429). Dead code: `snowCover` in `sim/snow.js` (never called) removed.
- **Tests:** `docs.test` +1 (each decisions file's INDEX line names all its D-numbers; fails on 0.3.89's INDEX). 1356 in all.
- **Bugs:** none in the game. **B-021** (test, fixed): `lapse2.test` failed once in the full suite: it gave the
  valley a dam and then, in a second call, moved the clock to Year 47; a frame between them noted the dam in Year 44.
  Both are now set in one call (3 runs of the file green).
- **Claude-led picks (change any with one line):** `snowCover` removed (Build 91 can bring it back if it measures
  snow cover); the touch tool checks the plate on a fresh valley (no frames needed for sizes); LOG PRs 87 and 88 and
  Audit 80's perf line archived word for word; Next up Build 91, snowy and thin winters.
- **Workflow review:** too much: hand-built Playwright probes for one plate each audit (now in the touch tool). Too
  little: INDEX kept in step with new decisions (now a check). No change to the workflow.
