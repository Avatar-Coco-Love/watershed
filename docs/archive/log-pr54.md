# Log, PR 54 (moved word for word from LOG.md in Build 58)

## PR 54 · v0.2.54 · Build: § fire's marks moved out of `main.js` (2026-12-14)
- **What:** ROADMAP Debt (D-235). New `ui/firework.js` `makeFireWork(forest, size, { clear, queue, setFire })` holds
  `fireMark`, the marks as last drawn, `take` (one pass over a new burn map: trees cleared on cells just lit or burned,
  changed blocks queued, the bar told whether anything burns) and `burning`. `main.js` keeps the tree queue and passes
  `clear` (the drawn marks and the stroke's copy, Build 43); `__ws.burnt` and `__ws.drawnFire` read the same.
  400 → 385 lines. No change in play.
- **Tests:** new `firework.test.cjs` (9, headless: mark kinds; trees cleared and `clear` called only for cells lit or
  burned; only changed blocks queued; a fire going out told; the same map queues nothing). It fails on 0.2.53 (no
  `ui/firework.js`). `fire.test`, `fire2.test` and `scar.test` (browser) pass unchanged. 635 in all.
- **Observed:** nothing to see: fires burn and scar as in 0.2.53.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** the file name `ui/firework.js`; the tree queue left in `main.js`
  (grown trees share it); `take` returns its boxes for tests; D-235 in `drawing.md`; LOG PR 51 archived word for word;
  next up Design 55 (the rotation).
