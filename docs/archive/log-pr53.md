# Log, PR 53 (moved word for word from LOG.md in Build 57)

## PR 53 · v0.2.53 · Build: § worn land moved out of `main.js` (2026-12-14)
- **What:** ROADMAP Debt (D-234). New `ui/wornwork.js` `makeWornWork(terrain, { redraw })` holds the land as last
  drawn, the worn count, the block queue, `take` (a reply is taken only with the last stroke's seq and no stroke or
  key brush in hand), `mark` (a redrawn box noted as drawn) and `move` (LAND_REDRAW_BLOCKS a frame). `main.js` keeps
  `redraw` and the loop's turn; `__ws.worn` and `__ws.wornQueue` read the same. 407 → 400 lines. No change in play.
- **Tests:** new `wornwork.test.cjs` (9, headless: an older seq or a held stroke sets the land aside; only blocks past
  LAND_REDRAW_DELTA are queued; a block a frame; redrawn blocks noted; the same land queues nothing). It fails on
  0.2.52 (no `ui/wornwork.js`). `erosion.test` (browser: a held stroke wins over worn land) passes unchanged. 626 in all.
- **Observed:** nothing to see: the map wears as in 0.2.52.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** the file name `ui/wornwork.js`; `redraw` left in `main.js` (it reads
  the sheets and the view); D-234 in `drawing.md`; LOG PR 50 archived word for word; next up Build 54, § fire's marks
  out of `main.js` into `src/ui/`.
