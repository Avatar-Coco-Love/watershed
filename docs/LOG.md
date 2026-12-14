# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`.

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

## PR 52 · v0.2.52 · Build: the map repainted when the page is shown again (2026-12-14)
- **What:** ROADMAP Debt (Audit 50, D-233). `visibilitychange` to shown now calls `restored()` (the same repaint as
  `contextrestored`): every sheet repainted from memory, the screen resized, the lines restroked whole. At 1× pixels a
  canvas wiped without the event kept scale 1, so `render/frame.js`'s scale check could not see it. `main.js` 405 → 407.
- **Tests:** `lostcanvas.test` gains a third case, "shown again at 1×" (sheets and screen wiped at scale 1, no event,
  page hidden then shown, 4 checks): 2 fail on 0.2.51 (sheet and screen max cell diff ~920), pass now. 617 in all.
- **Observed:** the return repaint costs ~22 ms at 4× CPU, once per return (5 tries, 2× pixels). Pause, speed and the
  hidden-page check in `menu.test` pass unchanged.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** repaint on every return rather than test pixels for a blank canvas;
  D-233 put in `drawing.md` (`tech.md` is near its cap); LOG PR 49 archived word for word; next up Build 53, § worn land
  out of `main.js` into `src/ui/`.
