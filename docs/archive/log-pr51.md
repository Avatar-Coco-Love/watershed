# Log archive: PR 51

Moved word for word from `LOG.md` in Build 54.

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
