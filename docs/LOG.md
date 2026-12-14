# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`.

## PR 62 · v0.3.62 · Build: Wetlands 1, M3 begins (2026-12-14)
- **What:** the owner answered four questions (D-120 Q-031 a: M3 now; D-121 Q-030 a: sponge and firebreak; D-122
  Q-029 a: slow meanders; D-123 Q-002 a: animals come on their own) and set a run of 6 (D-010: PRs 62 to 67). New
  `sim/wetland.js`: each soil wash looks at every cell (soaked, shallow, slow); each year's end counts soaked years in
  `forest.wet` (signed byte): 3 in a row make a wetland, 3 dry undo it. The Worker sends it with the trees; saved as
  format 6 (5 → 6: none yet). Map: marsh tufts (three strokes on a ground line, in rows, water's ink) on the tree
  marks' spots, a faint blue-green wash in the map sheet. Version 0.3.62 (M3). Old Next up (How to play on a turned
  phone) left in ROADMAP Debt.
- **Tests:** new `wetland.test.cjs` (18: the count, a look, a 128² valley finds 0.5 to 8%, any batching and the Worker
  alike, format 6 round trip, a format-5 save loads with none, broken count dropped, tufts in rows and not under a
  wood); `treework.test` +1 (a wetland's marks reline). Fails on 0.2.61 (no `sim/wetland.js`). 877 in all.
- **Observed:** `node tools/wetland-run.cjs` (256², seeds 1 to 4, 100 years, novice and idle): 1.9 to 4.4% wetland
  by decade; at Year 100, 45 to 64% by lakes, 15 to 26% by streams; a dry year −0.13 to −0.20%, a wet year −0.02
  to −0.17% (marsh flooded to open water), an ordinary year +0.03 to +0.06%; novice: half the wetland under trees.
  With the spec's `OVERLAY_DEEP` as "shallow": 5 to 7.5%, half on pond floors. Screenshot 390×844, seed 1, Year 16:
  tufts ring the lakes and the wet flats, no page errors.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** `WETLAND_DEEP` 0.01 (under open water, D-238), `WETLAND_MOIST`
  0.9, `WETLAND_SHARE` 0.5 of 8 looks a year; the count on `forest.wet` (D-238); tufts: `MARSH_INK` (shore blue at
  0.8), `MARSH_DENSITY` 0.55, 0.9 px strokes, 6 px ground line, rows at the spot's middle; `MARSH_WASH` (104, 156,
  138) at 0.3 over dry wetland in every season, over the spring green; decisions in new `decisions/life.md`; LOG PR
  59 to 60 archived word for word; next up Build 63, Wetlands 2.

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
