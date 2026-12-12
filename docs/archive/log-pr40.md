# Log: PR 40 (moved word for word from `LOG.md` in PR 44)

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
