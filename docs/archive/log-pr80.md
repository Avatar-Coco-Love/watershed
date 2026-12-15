# Log: PR 80 (moved word for word from `LOG.md` in Build 82)

## PR 80 · v0.3.80 · Audit: four sweeps of PRs 77 to 79 (2026-12-15)
- **Correctness** (tree-mark joins, `soak`, `sim/scour.js`): no bug found. Read through: scour's paths are cached per
  call and read only the flow, so cell order changes nothing; a loop or a full cell keeps its soil; soak only moves
  water. Played at 10× (seed 1): pause holds the steps, speed 1 ↔ 10, the page hidden then shown, a save and reload:
  no errors, the tree queue drains, `known` restarts after a full restroke. The soak store is not saved (D-254 pick):
  a reloaded wood's streams run a little high for a season.
- **Performance** (`npm run perf`, 4×, against Audit 70's merge b7a0103 in a worktree, 2 to 3 runs): 10×, fire front,
  pinch as Audit 70 within run noise (ROADMAP Debt). "10× + water, main thread" read 52–57 ms work p95 against
  21–26: Build 77's growing-wood scenario ran before it and left the valley wooded with a full tree queue. Fixed: that
  scenario runs last; now 28 ms. Profile (10 s at 10×, 4×) top self time: `drawImage` 918 ms, `renderWater` 172,
  garbage collector 163. `soakRain` costs ~0.2 ms a 256² step even with no trees: left as is (2% of a step).
- **Touch** (`npm run touch`): every size clean. The tool now opens the menu: Sound's − and + are 56×48, all ≥ 44.
- **Docs drift fixed:** `systems/save.md` said format 10 (11 since Audit 70), red rings and fed banks unsaved (saved
  since 11), ~1 MB (~1.4); `water.md` and `floods.md` lacked soak and scour; `config.js` and `links.md` said soak
  seeps to the lowest neighbour (onto the cell, D-254); INDEX lacked D-255; ROADMAP said main.js 377 lines (412).
  Dead code: no unused export or config number.
- **Tests:** `docs.test` +1 (`save.md` names the current `SAVE_FORMAT`; fails on 0.3.79's `save.md`). 1235 in all.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** perf scenarios that change the valley run last; the touch check
  opens the main menu plate only; the soak loop kept; LOG PRs 77 and 78 archived word for word (PRs 71 to 76 already were);
  ROADMAP PRs 75 to 77 and Audit 70's perf line archived word for word; Next up Build 81, Links 3.
- **Workflow review:** too much: re-measuring by hand what a tool already measures, and tools whose scenarios leak
  state into the next. Too little: docs touched when the code changes (save.md stayed stale a whole run; now a check).
  No change to the workflow.

