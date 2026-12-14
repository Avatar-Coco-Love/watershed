# Log, PR 49 (moved word for word from LOG.md in Build 52)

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
