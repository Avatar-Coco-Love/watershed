# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`.

## PR 40 · v0.2.40 · Audit: four sweeps; the Menu button in the bar no longer saves twice (2026-12-11)
- **What:** the four sweeps inline again (no subagent tool; code 3,400 lines with tools, past D-011's 3,000). Fix:
  B-012 below (`main.js`: the bar's click listener skips `#menu-btn`). New check in `menu.test` (fails on 0.2.39 with
  `writes: 1`, and the old flaky check then fails every run). Dead code: `stepOf` in `render/shores.js` (only a
  comment used it; the formula is now written there). New tools `npm run profile` and `npm run touch` (D-016). Docs:
  LOG PR 37 to 38, CHANGELOG 0.2.19 to 0.2.23 and ROADMAP's M2 items for PRs 14 to 30 archived word for word.
- **Sweeps:** correctness: menu, save, hint, bar, shores and fire paths read; B-012 the one bug. Perf (`npm run perf`,
  3 runs, medians, work / gap p95 ms): 10× 7.5 / 20.6, water sheet 8.1 / 19.5, fire front 9.9 / 23.7, pinch 6.2 / 50.4;
  autosave's largest slice 15 ms, and it is the storage write (13–16 ms at 4×), not the encoding (Debt). Profile, 10 s
  at 10× (D-014): `drawImage` 857–872 ms, `renderWater` 114–118, then `frame`/`onScreen`/`bytes16` ~45–60 each.
  Touch (`npm run touch`): every button ≥ 44 px and on screen, no overlaps, no console errors at 390×844, 375×667,
  360×740, 320×568, 568×320, 844×390, 1280×800, new and returning; 320×568 still two rows (Debt). Docs: no drift
  found (every `CONSTANT` named in the docs exists; `menu.md`, D-113 and the hints match the code).
- **Bugs:** B-012 the Menu button sits in the bar on portrait phones (D-113) and its click bubbled to the bar's
  listener, which marked the valley changed; so ~0.5 s after the menu's own save a sliced save ran while it stood open,
  catching any water the Worker sent meanwhile. It made `menu.test` "Keep this one, then Continue" flaky (PR 38, 39).
- **Claude-led picks (change any with one line):** the fix in the bar's listener, not a stopPropagation on the button;
  halving the save's encoding slices tried and dropped (the write stays the largest); D-016; next up Build 41, the
  compact bar in one row at 320 px.
- **Workflow review:** too much: hand-written sweep scripts each audit, and a flake carried two PRs. Too little: a
  check that a flake is chased where it is seen. Change: D-016 (two tools; a flake is chased in its PR).

## PR 41 · v0.2.41 · Build: the compact tool bar in one row at 320 px (2026-12-11)
- **What:** `ui/hud.js` `fitBar()`: if the compact bar still wraps, `#bar.joined` (`style.css`) drops the gaps between
  the groups and Menu so they touch as one plate (shared edges stay full ink, the rules inside a group faint), side
  padding 2 px, labels 13 px with 3 px padding, the sheet and speed buttons 44 px min. Only 320-ish phones get it.
- **Measured (320×568, before):** Land 138 + Sheets 58 + Time 94 + Menu 45 + 3 gaps of 5 + padding 8 = 358 px, two
  rows. Seven 44 px targets need 308 px, so gaps had to go. After: 134 + 45 + 89 + 44 = 316 px, one row, every target
  44 px, also with Forest, Play and 10× showing; the map's start view grows from 296 to 357 px side. 360 px and wider,
  landscape and PC unchanged (`bar.test` sizes all pass).
- **Tests:** `bar.test` gains 320×568 (failed on 0.2.40: `rows: 2`) and a widest-labels check there (5 more checks). 532 in all.
- **Bugs:** none found.
- **Claude-led picks (change any with one line):** joining the groups over hiding Menu at 320 px (Menu by the title
  has no room: 164 + 97 px plates) or folding Pause into the speed button (pausing would take up to 3 taps); 13 px
  labels, 3 px padding, 2 px side padding; D-114; next up Build 42, `main.js` split (Debt).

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
