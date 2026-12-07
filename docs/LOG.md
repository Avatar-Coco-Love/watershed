# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`.

## PR 19 · v0.2.19 · Build: rock wears more slowly than soil (2026-12-07)
- **What:** `stepErosion` counts each cell's cut against its soil: the soil goes at the full rate, the rest from the
  rock at `ROCK_WEAR` (Q-021 placeholder a: 0.25). Deposits stay soil; no save change. Spec `erosion.md` § rock, D-216.
  Tests: erosion +4 (two fail on the old code: bare rock cut as fast as soil). PR 16's log entry moved to `archive/`.
- **Observed (seeds 1 to 4, 128², rain and wash):** deepest 30-year cut 0.05–0.08 → 0.016–0.036; rock worn a quarter
  or less; 100 years 0.08–0.13 → 0.05–0.08; river-moved soil ~25% less; bare-rock share within 2 points. (b) 0.5 and
  (c) 0.1 measured for Q-021. Note: in this run bare rock reaches 32–45% in 30 years at 128² with no forest, above
  `soil.md`'s 14% (seed 1, other setup); for the Audit to re-measure.
- **Bugs:** none.
- **Claude-led picks (change any with one line):** the cut is counted per cell before the slump spread (a slump can
  move a touch of rock at full rate); no soil layer means all land wears alike; `ROCK_WEAR` 0.25 placeholder (Shared).

## PR 20 · v0.2.20 · Audit: four sweeps, two fixes, bare rock re-measured (2026-12-07)
- **What:** the four sweeps run inline (D-011: no subagent tool; code 2,151 lines). Fixes: B-004, B-005 below. Docs:
  `soil.md` § rates re-measured at 256² for seeds 1 to 3 and told to measure at `MAP_SIZE`; its § later and the save
  lines in `water.md`, `soil.md`, `forest.md`, `save.md` and `INDEX.md` brought up to the code. D-013. LOG PR 17 to 18
  archived. Tests: hint +1, soil +1, forest's save check tightened (B-004 and B-005 checks fail on the old code).
- **Bare rock (PR 19's flag):** `soil.md`'s 14% at year 30 is right at the game's 256² (now 13.7, 18.2, 16.0% on seeds
  1 to 3). PR 19 measured at 128², where the per-cell slope is twice as steep: 23–36% bare at year 0. No number was
  wrong in the code; the test grids just run a barer valley than the game (Debt).
- **Sweeps:** correctness: 2 bugs (below); the spread, death, wash, rock wear and save paths read sound. Perf (4×,
  2× pixels, container): idle 59.7 fps; brush held 57.5 fps, work p95 23.4 ms (Audit 10: 19.7); pinch 44.4 fps;
  10× 52.4 fps, work p95 7.3 ms; Worker 30.3 steps/s at 6.5 ms. Nothing new over budget beyond known Debt. Touch:
  every button ≥ 44 px at 390×844, 320×568, 568×320, 844×390; no new issue. Dead code: none (5 exports used only in
  their own file). Docs drift: historical `SAVE_FORMAT` numbers read as current; `main.js` at 443 of 500 lines (Debt).
- **Bugs:** B-004 the key-up of Enter or E with no hold (Enter on a focused button, or on the menu's Continue) ran
  the end of a keyboard stroke, so the first hint skipped to step 2 unshaped; fixed. B-005 a save stored tree ages
  rounded down, so each reload made every stand up to a year younger; now to the nearest year.
- **Claude-led picks (change any with one line):** age to the nearest year (not quarter years: 8 bits keep 255 years);
  the bare-rock spec number kept and the grid size named, not the start slope rescaled per grid.
- **Workflow review:** too much: Build PRs measuring at a test grid and comparing with a 256² spec number (PR 17 at
  64², PR 19 at 128²). Too little: a check that a key-up or release has a matching press. Change: D-013 (measured
  numbers name their grid and seeds; compare at `MAP_SIZE`).

## PR 21 · v0.2.21 · Build: floods lay silt on the plain (2026-12-07)
- **What:** `src/sim/silt.js` `staySilt`, run with each wash step: in a wet spring or autumn, cells within `SILT_REACH`
  of a river get new soil by the extra rain × water depth (full at 0.01) × slowness; none in the river or the mouth's
  row. Spec `floods.md` § silt, D-217, Q-022 (placeholder a, `SILT_RATE` 0.003). No save change. Tests: silt +10 (new
  file; the valley checks fail on the old code: no silt laid).
- **Observed (256², seeds 1, 2, 4, 30 years, no trees):** a third of the valley gets some silt; 2.4–6% over 0.001; the
  most 0.004–0.011; bare rock near rivers 0–1 point lower than with no silt; whole-valley shares within 0.5 point. Seed
  1, 100 years: most 0.056 (a river-fed lake), 1% over 0.0175. Rate 0.0015 measured first: half of everything, too
  faint to see, so (a) is 0.003. Cost ~1 ms unthrottled per wet-season wash step (2.5 ms before squared-flow compares).
- **Bugs:** none.
- **Claude-led picks (change any with one line):** reach 4 cells; full silt at open water (0.01), none below 0.001;
  silt by slowness (1 − flow / `RIVER_FLOW`); laid with the wash step (every 15 steps); spring two thirds, autumn one
  third (by extra rain); the silt comes from beyond the valley (new soil; source options in D-217); `soil.siltMap` hook
  for tests and measuring.
