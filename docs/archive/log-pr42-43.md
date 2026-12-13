# Log, PR 42 to 43 (moved word for word from `LOG.md` in PR 47)

## PR 42 · v0.2.42 · Build: save timing and the menu's address helpers out of `main.js` (2026-12-11)
- **What:** new `ui/saver.js` (`makeSaver`: `save`, `slice`, `tick`, `due`) holds what § save in `main.js` did;
  `tidyAddress` and the New valley reload moved into `ui/menu.js` as `makeMenu`'s default hooks. `main.js` 462 → 440
  lines. `__ws.save` and `__ws.saving` work as before.
- **Observed:** the loop's save rule is unchanged (`!paint && saver.due(brush idle, paused)`); `menu.test` (40),
  `save.test` (21) and `npm run touch` (all sizes, new and returning) pass unchanged.
- **Tests:** `saver.test` (9 checks, headless with a fake localStorage; fails on 0.2.41: no `ui/saver.js`). 541 in all.
- **Bugs:** none found.
- **Claude-led picks (change any with one line):** `opened()` stays in `main.js` (it owns the brush and stroke); D-228;
  next up Build 43, the mid-stroke fire scar (Debt).

## PR 43 · v0.2.43 · Build: a fire reply mid-stroke clears its scar's trees at once (2026-12-12)
- **What:** `main.js` § fire `burnt()`: a cell just lit or burned loses its trees in the main thread's copy (cover 0,
  marks 0) even while a stroke is in hand, and in that stroke's copy of the trees too, so a pinch that takes the
  stroke back (`cancel`) can't restore them. Before, a stroke in hand skipped the clearing until the season's trees came
  back, and a save on hide in that window kept the trees. Debt item closed (moved to `archive/roadmap-done.md`).
- **Tests:** new `tests/scar.test.cjs` (4 checks, 390×844: a mouse stroke and a touch stroke with a reply landing
  mid-stroke, then release, and a second finger within `PINCH_GRACE_MS` that takes the stroke back). All 4 fail on
  0.2.42 (400 of 400 cells keep trees). 545 in all.
- **Observed:** a Plant stroke's dabs made before the reply still go to the Worker on release (as before), so the
  Worker may replant those few cells; the main copy follows with the season's trees. Same as between strokes.
- **Bugs:** none new (the Debt item). **Claude-led picks (change any with one line):** clear the stroke's copy too
  rather than defer the clearing to release; tree ages left as they are (as between strokes); LOG PR 39 and
  CHANGELOG 0.2.24 to 0.2.26 archived word for word (near the 8 KB cap); next up Build 44, § shores out of `main.js`.
