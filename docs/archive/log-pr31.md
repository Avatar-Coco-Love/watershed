# Log archive: PR 31 (moved word for word from LOG.md in Design 35)

## PR 31 · v0.2.31 · Build: Fire 2, what a burn leaves (2026-12-10)
- **What:** `fire.md` § what a burn leaves. Forest sheet: scars hatched in charcoal (every third anti-diagonal), dark
  under 10 years, faint to 50 (`render/forest.js` `scarHatch`). Regrowth: in `yearForest`'s spread, a scar under
  `FIRE_RESEED_YEARS` (20) takes seed at `FIRE_RESEED` (2) × the chance; the plain reference got the same rule and its
  test valley scars, so forest3 still checks bit for bit (and fails on 0.2.30's fast year). New `tools/fire-run.cjs`
  (bots in threads; uses `fireCounts`, Debt closed). Tests: `fire2.test.cjs` +6 (all three reseed/hatch checks fail on 0.2.30).
- **Observed:** balance runs (numbers in `fire.md` § measured): a century burns 1–12% of the woods, fewer than Q-025 (a)'s
  quarter to half, but grown, joined-up woods give fires of ~1,000–1,700 cells, more than its few hundred. Not retuned
  (Shared): queued under Q-025 with a suggested pair (more strikes, less spread). Screenshot 390×844: both hatches read
  over the greens at the opening zoom.
- **Bugs:** none. **Claude-led picks (change any with one line):** hatch colour charcoal `[36,32,30]` at 0.8 / 0.35,
  anti-diagonal so it crosses deadwood's hatch; scars drawn over deadwood, under fire and water; `FIRE_SCAR_FAINT` 50;
  a cell still burning gets no extra seed; bots: novice = 5 random 1-s holds (radius 16) each spring of years 1–30,
  idle = one wood across the middle in Year 1 (a treeless valley never burns); soil loss measured 2 years after.
