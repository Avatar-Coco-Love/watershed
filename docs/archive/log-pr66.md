# Log, PR 66 (moved word for word from LOG.md in PR 68)

## PR 66 · v0.3.66 · Build: Beavers 1 (2026-12-14)
- **What:** new `src/sim/beaver.js` (D-242), run at each year's end after the wetland count: if fewer than 3 colonies,
  a seeded draw (0.1 a year) gives the wooded gentle stream with the most wood, 12+ cells from the others, a colony;
  each colony tops its dam (soil, tallied in `forest.built`) back to `BEAVER_DAM` over the bed below every year; one
  whose woods are all gone ends. Colonies ride in the Worker's reply and the save (`SAVE_FORMAT` 7, upgrade 6 → 7 with
  none). Dam bar, ticks and lodge drawn in the tree marks' pass (`render/forest.js`); a new colony relines its box and
  shows "Beavers have dammed a stream" in the key's plate for a season (`ui/key.js`). New `tools/beaver-run.cjs`.
- **Measured** (256², seeds 1 to 4, 100 years; novice, idle and a streamside bot that plants one wood by the gentle
  stream nearest the centre in Year 2): idle never; novice first colony Year 7 to 11; streamside 8, 9, 25, 26 years
  after planting (32 to 104 s at 10×). Browser at 390×844 (seeds 1, 3; four 1.2 s Plant holds round the stream):
  9.4 and 8.4 years, 38 and 34 s at 10×, note shown, pond visible behind the dam a season later, no console errors.
  Ponds a year on −15 to +15 open cells (0 to 24 deeper by half `WATER_SHOW`); wetland within 6 cells 10 years on
  more than the before at 20 of 24 dams; wet-spring flow below a dam 2 to 27× lower, dry-summer flow lower too (Q-038).
  Rivers and open water within 0.2 points of the before. Cost under 0.15 ms a year (a scan 0.5 to 1.1 ms, draw years only).
  Tried and dropped: `BEAVER_DAM` 0.008 and 0.012 (ponds 0 to 3 cells), the dam ending at the first dry bank (water
  ran round it), sites only where both dam ends meet a bank as high (almost none on these floors), a site at a
  stream's last cell into a lake (flat surface, steep bed: the bed-gentle test).
- **Tests:** new `beaver.test.cjs` (26: none without woods, on a steep stream, a big river, a lake or short of wood;
  6 seeds within 20 years; cap and spacing; same seed same colonies; dam across the flow at its height, tallied, back
  after a Lower stroke, ended by fire; deeper water above a dam in a year; `advanceWater` brings them; save round trip,
  6 → 7, a broken colony dropped; marks). `key.test.cjs` +12 (the note at five sizes, gone a season on). All fail on
  0.3.65 (no module). 941 in all.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** `BEAVER_DAM` 0.02, `BEAVER_DAM_WIDE` 7 (Proposed); the crest over
  the bed below; the dam out to a bank as high; the bed-gentle test; 4-way dams; a colony ends below `FOREST_GONE` of
  wood in reach; lodge 6 px, ticks 3 px, drawn over the trees; the note in the key's plate; `BEAVER_INK`; LOG PRs 63 and 64,
  the spec's Design 65 sections and three old asks archived word for word; next up Build 67, Beavers 2.
