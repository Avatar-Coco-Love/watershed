# Log: PR 100 (moved word for word from `docs/LOG.md` in Build 103)

## PR 100 · v0.3.100 · Audit: four sweeps of PRs 91 to 99 (2026-12-17)
- **How:** no subagent tool in this run either, so the four sweeps were done in this PR, briefly (as Audit 90).
- **Correctness** (`ui/saver.js`, `ui/plant.js`, `ui/sheets.js`, `ui/input.js`'s glide, `sim/weather.js` winters,
  `sim/salmon.js` `patchSites`): no bug found. Played seed 1 at 10× through every sheet, speed switches, the page
  hidden then shown, a pause, a save and reload: the clock came back the same, no console error. Read: a usual winter
  passes `0` to `stepWater` (snows, line unmoved); `patchSites` keeps the old tie-break (lowest way cell).
- **Performance** (`npm run perf`, 4×, against Audit 90's merge b69be01 in a worktree, 2 runs each): as Audit 90
  within run noise (ROADMAP Debt). Profile (10 s at 10×, 4×) top self time: `drawImage` 831 ms, garbage collector 197,
  `renderWater` 164.
- **Touch** (`npm run touch`): every size clean. The tool's widest clock plate lacked Build 91's "Snowy winter" line;
  it now shows "Winter · Year 500", "Wet year", "Dry year · Fire" and "Snowy winter": still clean at all 7 sizes
  (320×568 by eye: three lines, right-aligned, clear of the map).
- **Docs drift fixed:** `systems/save.md` lacked Build 99's 15 s at 10× and the save not written twice. Dead code:
  none (every export is used, if only in its own file). Doc sizes: all under 8 KB (`systems/salmon.md` 8166 the largest).
- **Tests:** `docs.test` +1 (the touch tool shows every hidden line of the clock plate; fails on 0.3.99's tool:
  `winter`). 1400 in all, green.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** the plate check reads `index.html` rather than the page; Audit
  90's perf line archived word for word; LOG PR 97 archived word for word; Next up Build 101, tree ages past 255.
- **Workflow review:** too much: two full `npm run perf` runs per build (~6 minutes) for a "same as last time".
  Too little: a Build's spec in `systems/` kept in step when its numbers change (save.md missed PR 99). No change to
  the workflow.
