# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`; PR 66: `archive/log-pr66.md`; PR 67: `archive/log-pr67.md`; PR 68: `archive/log-pr68.md`; PR 69: `archive/log-pr69.md`; PR 70: `archive/log-pr70.md`; PR 71: `archive/log-pr71.md`; PR 72: `archive/log-pr72.md`; PR 73: `archive/log-pr73.md`; PR 74: `archive/log-pr74.md`; PR 75: `archive/log-pr75.md`; PR 76: `archive/log-pr76.md`; PR 77: `archive/log-pr77.md`; PR 78: `archive/log-pr78.md`; PR 79: `archive/log-pr79.md`.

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

## PR 81 · v0.3.81 · Build: Links 3, a long drought thins young woods (2026-12-15)
- **What:** new `droughtForest` (`sim/forest.js`) and `longDrought` (`sim/water.js`): as the summer of a second dry
  year in a row starts, young stands on dry ground die in 4 × 4 patches, driest first, and stand as twice the usual
  deadwood (D-257). Q-023 answered (a), its "no trees die of drought alone" clause superseded (D-256); Q-023 moved word
  for word to `archive/QUESTIONS-ANSWERED.md`. New `tools/drought-run.cjs`. `links.md`: loop C closed; Links 1 and 2's
  build notes moved word for word to `archive/links-built.md`. LOG PR 79 archived word for word. Save shape unchanged.
- **Measured** (`drought-run.cjs`, 256², seeds 1 to 4, 300 years, novice and idle, against 0.3.80): 9 to 13 long
  droughts a valley; each kills 0 to 2% of the woods, 4 to 14% when it meets a novice's young planting (seed 3, Year
  13); century-end woods within −3.0 to +0.4 points (most within 1). Fires reach few patches: 0 to 8 dead cells burn
  per spell. At kill 0.5 (probe, 128²): up to 27% of a young valley's woods in one spell.
- **Tests:** `thin.test` +19 (about KILL of bone-dry young stands die; old woods and damp ground spared; whole patches;
  snag deadwood exact; driest first; seeded; long droughts only; at summer's start only; batching alike; config).
  They fail on 0.3.80 (no `droughtForest`). 1254 tests in all.
- **Bugs:** none new. Observed: the drought-to-fire link is weak (patches lie at thin wood edges, strikes land in thick
  woods); left as measured.
- **Picks (change any with one line):** Shared, taken as recommended (D-251): `DROUGHT_KILL` 0.3, `DROUGHT_YOUNG` 30,
  `DROUGHT_DRY` 0.2. Claude-led: 4-cell patches; snags ×2 deadwood; at summer's start (before the lightning); no new
  map drawing (thinner marks and the Forest sheet's deadwood hatch show it); Next up Build 82 Snowmelt 1.
