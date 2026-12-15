# Log: PR 76 (archived word for word from LOG.md, Build 79)

## PR 76 · v0.3.76 · Build: two tries to keep bends travelling, both off (2026-12-15)
- **What:** `sim/meander.js` gains two trials behind config switches, both shipped off (D-250): `MEANDER_BEACH` (a
  beach stops `MEANDER_POOL` under its inner bank; the surplus goes `MEANDER_REACH` cells down the river) and
  `MEANDER_ALONG` (the scour reads the bed up and down the river too). `tools/meander-run.cjs` now reports bend speed
  after Year 100, river-bed soil and gravel cells. Play unchanged (same numbers, same saves).
- **Measured** (`meander-run.cjs`, 256², seeds 1 to 4, 300 years, novice and idle; bend speed Years 100 to 300 in
  cells per 25 years): as built 0.5+ on 2 of 8; beach 0 of 8 (−0.11 to 0.44); beach + along 2 of 8, rivers 2.8 points
  narrower on seed 4 novice. Bed soil within 0.004 of the before-valley's (no bends) on every run: the wash fills the
  beds whether bends cut or not. Cost of the beach pass: within noise (1.39 against 1.40 ms a pass, 256²).
- **Tests:** `meander.test` +2 (the cap, on, carries soil and keeps it exactly; both trials ship off). Both fail on
  0.3.75. 1198 tests in all.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** ship neither (D-250's bar missed); keep both switches for a
  retry after Links 2 (floods scour the beds, Q-042 b); the Year-100 speed uses the Year-21 banks as its scale; Next
  up Build 77 = tree marks keep up at 10× (Debt, needs nothing from the owner). Archived word for word: LOG PR 74,
  D-238 to D-240, meanders.md's Design 45 choice and Meanders 1 measured.
