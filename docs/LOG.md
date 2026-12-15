# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`; PR 66: `archive/log-pr66.md`; PR 67: `archive/log-pr67.md`; PR 68: `archive/log-pr68.md`; PR 69: `archive/log-pr69.md`; PR 70: `archive/log-pr70.md`; PR 71: `archive/log-pr71.md`; PR 72: `archive/log-pr72.md`; PR 73: `archive/log-pr73.md`; PR 74: `archive/log-pr74.md`; PR 75: `archive/log-pr75.md`; PR 76: `archive/log-pr76.md`; PR 77: `archive/log-pr77.md`; PR 78: `archive/log-pr78.md`.

## PR 79 · v0.3.79 · Build: Links 2, floods scour the beds (2026-12-15)
- **What:** new `sim/scour.js` scourBeds, called in advanceWater beside the silt at each wash of a wet year (with
  `erode`): every river cell gives up a share of its bed soil (never rock), about `SCOUR_RATE` a wet year; it follows
  the flow (the most-flowing of the three cells ahead) to the first slow cell or out at the mouth (D-255). Save shape
  unchanged. `meander-run.cjs` reports the soil scoured and the share out at the mouth. `links.md`: loop B closed.
  LOG PR 76 archived word for word.
- **Measured** (`meander-run.cjs`, 256², seeds 1 to 4, 300 years, novice and idle; 0.3.78 → 0.3.79): bed soil
  0.025–0.038 → 0.007–0.016; novice gravel cells 1616–2298 → 2450–3248; bend speed Years 100 to 300 mean 0.07 → 0.31
  cells in 25 years (0.5+ on 1 → 2 of 8; by Year 200 0.59 → 0.47); river cells 7.3–10.6% → 5.6–8.0%, open water
  about the same. Probe: at `SCOUR_FLOW` 6 (the spec) no cell is fast enough in 63 years (seed 1); straight down the
  heading put 40% of the soil on banks (12% with three-ahead). Cost: ~2.8 ms a call at 256², 4 calls a wet year.
- **Tests:** `scour.test` +16 (moves down a fast river; out at the mouth; kept exactly; rock untouched; banks kept;
  settles at a slack pool; nothing past it; diagonal river stays in its channel; ordinary year, slow stream, bare rock
  do nothing; closed edge and a loop keep soil; a real wet year scours; any batching alike; config). They fail on
  0.3.78 (no `sim/scour.js`). 1234 tests in all.
- **Bugs:** none new.
- **Picks (change any with one line):** Shared, taken as recommended (D-251): `SCOUR_FLOW` 1, `SCOUR_RATE` 0.5.
  Claude-led: the three-ahead path; settle at the first slow cell, not cell by cell; scour only with `erode`; narrower
  rivers left as they come; Debt line rewritten (retry D-250's switches); Next up Audit 80.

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
