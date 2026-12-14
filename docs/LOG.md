# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`.

## PR 49 · v0.2.49 · Build: lone river squiggles dropped (2026-12-13)
- **What:** `systems/shores.md` § Shores 3 (D-115, D-231). `render/rivers.js` traces a line's end (`downTo` walks up to
  `RIVER_LINE.alone` cells); a line whose end has no open water, map edge or stronger drawn river within
  `RIVER_LINE.join` cells needs `alone` cells or it is dropped; joined lines keep the 4-cell floor. `REACH` (cells a
  change can move pieces) 6 → 15 so a block is retraced when a far cell lengthens or ends its line; `down` is kept
  per trace in a small table, as the walks ask it many times.
- **Tests:** `rivers.test.cjs` +5 (a lone 6-cell brook draws nothing; one of `alone` cells draws; the same brook into a
  lake, off the map edge, and into a stronger river draws). The first two fail on 0.2.48. The retrace check now allows
  6 blocks (was 4: the wider reach). 600 in all.
- **Observed (headless, erosion on, pieces dropped by the new rule):** No. 3: Year 5 26 of 2440, Year 15 9 of 2933;
  No. 14: 20 of 1368, 32 of 2906; No. 21: 53 of 2588, 82 of 2960. With no join ring 460 to 1003 more would go (short
  tributaries stopping a cell short of a wide river: kept, they point into it); `alone` 16 drops only 0 to 30 more, so
  10 stays. Shore work over 120 turns on the three valleys: 19% more blocks queued, ~5% more time; marking far only
  where a river cell comes or goes saved little, so one reach. Perf 4× 10×: work median 3.3 before, 3.6 to 3.9 after
  (one run before, three after; noise ±0.5). No. 21 Year 10 at 390×844: no errors; remaining dashes sit by rivers.
- **Bugs:** none. **Claude-led picks (change any with one line):** `RIVER_LINE.alone` 10, `join` 2 (cells from the
  line's end); "stronger" = a drawn cell with a higher flow level; one `REACH` of `alone + join + 3`; LOG PR 45 and
  CHANGELOG 0.2.32 to 0.2.34 archived word for word; next up Audit 50.

## PR 50 · v0.2.50 · Audit: four sweeps of PRs 41 to 49; the map draws in Firefox at odd screen scales (2026-12-14)
- **What:** the four sweeps inline (no subagent tool here). Fix: B-014 below (`render/frame.js` § lost canvas compares
  the scale within 1e-3). New check in `lostcanvas.test` (3: a page whose `devicePixelRatio` is 60/55 and whose
  `getTransform` rounds to 32 bits, as Firefox's does): on 0.2.49 the map stays blank (0 inked samples) and the sheets
  are copied 61 times a second while paused. Tidy: a stray indent in `rivers.js` (Build 49). Docs: INDEX names D-231;
  Debt's `main.js` count 420 → 434; LOG PR 46 to 47 and ROADMAP's M2 items for PRs 31 to 38 archived word for word.
- **Sweeps:** correctness: PRs 41 to 49 read (bar fold, saver, shorework, lost canvas, Change base via the Worker and
  its fallback, high water's tracing and joining, Shores 3's walks and memo); B-014 the one bug. Perf (3 runs, medians,
  work / gap p95 ms): 10× 9.2 / 25.3, water sheet 9.9 / 26.5, fire front 13.4 / 35.2, pinch 8.1 / 57.0, autosave slice
  15.3; Audit 40's merge the same hour: 10× 10.1–10.8 / 25.5–28.7, so no cost from PRs 41 to 49 (D-017). Profile, 10 s
  at 10× (D-014): `drawImage` 996 ms, `renderWater` 167, `postMessage` 110 (then `bytes16` 75, `onmessage` 73). Touch
  (`npm run touch`): every button ≥ 44 px, on screen, no overlaps, no errors, one row at all seven sizes, new and
  returning. Docs: every `CONSTANT` named in the docs exists but the four in the unbuilt `meanders.md`, `wetlands.md`
  options (as meant); no dead code (eleven exports used only in their own file, left).
- **Bugs:** B-014 the lost-canvas check (B-013) asked the screen's scale to equal `devicePixelRatio` exactly. Firefox
  keeps a canvas transform in 32-bit floats, so where the ratio isn't exact in 32 bits (110%: 60/55, 175%: 60/34) every
  frame looked lost: every sheet repainted, nothing drawn. Not seen in Chromium (its ratio is already a 32-bit value).
- **Claude-led picks (change any with one line):** 1e-3 as the tolerance; the 1× blind spot of the scale check put in
  Debt, not fixed; D-017; next up Build 51, § water sweep out of `main.js`.
- **Workflow review:** too much: comparing perf with numbers from another day (it read as a 20% regression). Too
  little: a check of B-013's fix beyond Chromium, where the scale always round-trips. Change: D-017 (the perf sweep
  runs the last audit's build beside the new one).

## PR 51 · v0.2.51 · Build: § water sweep moved out of `main.js` (2026-12-14)
- **What:** ROADMAP Debt (D-232). New `ui/sweep.js` `makeSweep({ size, img, ctx, compose, damage, done })` holds the
  sweep under way, the band painter (all five sheets), the drawn-pixel words and `put` (a stroke's copy). `main.js`
  keeps `paintWater` (what a sheet is painted from, when) and the loop's turn. 434 → 405 lines. No change in play.
- **Tests:** new `sweepwork.test.cjs` (10, headless with a fake canvas: WATER_SWEEP_BANDS bands equal one whole paint;
  the end heard once; the same water copies nothing; the Water sheet's full-width bands; `finish`; `put`). It fails on
  0.2.50 (no `ui/sweep.js`). `sweep.test` (browser, pixel for pixel against a whole repaint) passes unchanged. 613 in all.
- **Observed:** nothing to see: the map, Water, Soil, Forest and Change sheets as in 0.2.50.
- **Bugs:** B-015 (test only): `sweep.test`'s frame count began on any sweep row, so a sweep caught at its last band
  under a loaded full run read as "1 frame" (seen once here). It now counts from a sweep's first band.
- **Claude-led picks (change any with one line):** the file name `ui/sweep.js`; screen damage left in
  `main.js` (it needs the view); the Change sheet's base read when each band paints, as before; LOG PR 48 archived
  word for word; next up Build 52, a 1× canvas handed back blank noticed when the page is shown again (Debt, Audit 50).
