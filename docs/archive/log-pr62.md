# Log archive: PR 62 (moved word for word from LOG.md in Build 64)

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

