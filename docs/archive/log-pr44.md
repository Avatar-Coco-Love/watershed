# Log, PR 44 (moved word for word from LOG.md in Build 48, near the cap)

## PR 44 · v0.2.44 · Build: shore timing out of `main.js` (2026-12-12)
- **What:** new `src/ui/shorework.js` (D-229): `makeShoreWork` holds the water waiting to be taken, the take in
  `SHORE_TAKE_ROWS` rows, the every-other-free-frame turn and the river relining. `main.js` calls `give` when a sweep
  ends, `setNow` on a whole repaint, and `turn()`, `due`, `move()` in the loop; the loop's order is unchanged.
  `main.js` 441 → 420 lines. The module is made right after `relines`, before any repaint can reach it.
- **Tests:** new `tests/shorework.test.cjs` (9 checks, headless with a fake clock: the first water whole, a later one
  in rows, the wait under `SHORE_TAKE_GAP_MS`, the alternate turns, all work ending, `setNow`). It fails on 0.2.43 (no
  module). The browser shore checks (`shores.test`, `rivers.test`) pass unchanged. 554 in all.
- **Observed:** nothing new in play; the code moved as it was, its comments with it.
- **Bugs:** none. **Claude-led picks (change any with one line):** `ui/shorework.js`, not `render/shores.js`, holds the
  timing; § water sweep is the next move if `main.js` nears 500 again; LOG PR 40 archived word for word (near the 8 KB
  cap); next up Design 45.
