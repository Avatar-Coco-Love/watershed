# Log archive: PR 68 (moved word for word from LOG.md in Audit 70)

## PR 68 · v0.3.68 · Build: Salmon 1 (2026-12-14)
- **What:** new `src/sim/salmon.js` (D-244), at the start of each autumn: the way up from the mouth (4 ways, no step
  over `SALMON_LEAP`, a dam leapt), gravel (a reached stream with shade, no silt this year, a stony bed), the run (the
  young of 4 years ago × 3, halved by a wet spring; strays 20 at 0.2 a year; capped at 4 a gravel cell; ponds count
  beside gravel). Silt this year in `soil.siltYear`. Saved with the trees (`SAVE_FORMAT` 9, upgrade 8 → 9 with none).
  Red chevrons on the gravel in autumn (`render/salmon.js`), the first run's note, the run on the Water key.
  New `tools/salmon-run.cjs`. The owner set a second run of 6 (68 to 73).
- **Measured:** `systems/salmon.md` § built (reach 0 to 76% by seed; first run Year 6 to 24 with planting; idle none;
  0.3 to 1.5 ms an autumn). Browser 390×844, No. 1: first run Year 13, 6 chevrons, note, key; no console errors. The
  plain share showed one chevron for a first run, so √share with at least 6.
- **Tests:** new `salmon.test.cjs` (39: the way, a leap, a dam, no way, a lake below its outlet; gravel and its five
  conditions; strays, return, cap, a wet spring, same seed; autumn and winter in `advanceWater`; the Worker; save
  8 → 9; chevrons; the main thread's relines and note). `key.test` +15 (the run on the Water key, the note at five
  sizes). `beaver2` reads the format as 8 or later. All `salmon` checks fail on 0.3.67 (no module).
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** the 4-way climb with 1e-4 slack; ponds only beside gravel, a
  wetland counted by patch; the flood on the spring after spawning; the run at the start of autumn, chevrons gone in
  winter; chevrons 8 px, red `SALMON_INK` with a pale edge, one per 16 px, √share, at least 6; "· salmon: N" on the
  Water key; the note "Salmon are running up the river"; `decisions/life.md` split (D-238 to D-240 to
  `life-water.md`), CHANGELOG 0.2.50 to 0.2.54 and LOG PR 66 archived word for word; next up Build 69, Salmon 2.
