# Log, PR 63 (moved word for word from `LOG.md` in PR 66)

## PR 63 · v0.3.63 · Build: Wetlands 2 (2026-12-14)
- **What:** D-121's effects, each in the sim: a wetland's water dries `WETLAND_HOLD` (0.5) slower (`stepWater`'s
  evaporation, inlined in the hot loop), floods lay `WETLAND_SILT` (2) times the silt on it (`staySilt`), it never
  lights (`canLight`), and no sapling takes there, planted or seeded (`canTake`, `sow`; the Plant ring is dashed).
  `tools/wetland-run.cjs` measures the four after Year 10, and `--root` runs another checkout for a before-and-after.
- **Measured** (256², seeds 1 to 4, 100 years, novice; before = 0.3.62 the same hour): end of dry summers, water a
  cell +11 to +14% (1.11/1.57/1.77/1.75 → 1.27/1.79/1.99/1.94e-3), river cells 5.70/4.43/3.72/5.52 → 5.98/4.50/
  3.98/6.09%; silt a year on a wetland cell against a cell beside it ×1.1 to 1.4 → ×2.1 to 2.7; wetland cells
  burned 27/26/52/61 → 0; wetland under trees at Year 100 50 to 63% → 27 to 43%; wetland by decade 2.0 to 4.4% →
  2.2 to 4.7%. `fire-run.cjs` (4 seeds × 300 years): share of the woods burned a century, novice 15/28/35% → 13/27/32%, idle 19/25/36% → 19/25/32%; largest fire median, novice 721/1290/1032 → 612/1450/923 cells (a little less, as the spec expected).
  Tried first and dropped: outflows slowed as well: wetland spread to 3.3 to 8.1% and dry-summer rivers fell (D-239).
  `stepWater` 256²: 1.9 ms a step before and after (the inlined check; a closure cost 15%).
- **Tests:** new `wetland2.test.cjs` (11: the sponge holds and feeds below, keeps every drop, a drying wetland too;
  2× silt, none far from a river; a fire stops at a wooded wetland, lightning never lights one; planting and seeding
  skip it). 8 of 11 fail on 0.3.62 (the rest are guards). `forest-plain.cjs` takes the same rule. 888 in all.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** the sponge as slower drying only (D-239); `WETLAND_HOLD` 0.5,
  `WETLAND_SILT` 2 (Proposed); a wetland under trees still never burns; trees already there stay (Q-032 queued);
  CHANGELOG 0.2.42 to 0.2.44 and LOG PR 61 archived word for word; next up Build 64, Meanders 1.
