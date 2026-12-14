# Log, PR 48 (moved word for word from LOG.md in Build 51)

## PR 48 · v0.2.48 · Build: this year's high water, dashed on the Water sheet (2026-12-13)
- **What:** `systems/sheets.md` second slice (D-115, D-230). `render/shores.js` keeps each cell's highest shore step this
  year (`high`), raised in the shore take, cleared when a water of a new year is taken; traced with the shore tracer in
  the shore blocks, retraced only where it rose and only while the Water sheet shows (`showHigh`, set in `showSheet`).
  New `render/highwater.js` joins the traced pieces into lines (unjoined, every sub-cell piece started on a dash: solid)
  and strokes them dashed under the shore line. `ui/shorework.js` asks for a whole redraw when a new spring clears it.
- **Tests:** new `highwater.test.cjs` (19: one closed line from a pond; spreads with the water; a flooded cell gone
  dry keeps its dashes until spring; spring clears; a fall retraces nothing, a rise does; not shown, dropped to trace
  later; drawn dashed on the Water sheet only, under the shore; in the game at 390×844). It fails on 0.2.47 (no
  `render/highwater.js`). 595 in all.
- **Observed:** No. 14, Year 7, a dry year: the dashes sit just outside the lakes' summer shores, faint as meant. Perf
  4×, 10× on the Water sheet, 3 runs each: work p95 7.8 / 9.1 / 9.2 ms before, 9.0 / 8.7 / 8.3 after: noise, so
  the trace stays every turn. That scenario was already over the 8 ms budget before this PR (not new).
- **Bugs:** none. **Claude-led picks (change any with one line):** `HIGH_WATER_LINE` dashes 3/3 px, 1 px, alpha 0.51;
  drawn under the shore line; cleared on the water's year, not the clock; lines joined per block; LOG PR 44 and
  CHANGELOG 0.2.29 to 0.2.31 archived word for word; next up Build 49 (Shores 3).
