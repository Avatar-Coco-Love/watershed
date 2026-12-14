# Log, PR 50 (moved word for word from LOG.md in Build 53)

## PR 50 · v0.2.50 · Audit: four sweeps of PRs 41 to 49; the map draws in Firefox at odd screen scales (2026-12-14)
- **What:** the four sweeps inline (no subagent tool here). Fix: B-014 below (`render/frame.js` § lost canvas compares
  the scale within 1e-3). New check in `lostcanvas.test` (3: a page whose `devicePixelRatio` is 60/55 and whose
  `getTransform` rounds to 32 bits, as Firefox's does): on 0.2.49 the map stays blank (0 inked samples) and the sheets
  are copied 61 times a second while paused. Tidy: a stray indent in `rivers.js` (Build 49). Docs: INDEX names D-231;
  Debt's `main.js` count 420 → 434; LOG PR 46 to 47 and ROADMAP's M2 items for PRs 31 to 38 archived word for word.
- **Sweeps:** correctness: PRs 41 to 49 read (bar fold, saver, shorework, lost canvas, Change base via the Worker and
  its fallback, high water's tracing and joining, Shores 3's walks and memo); B-014 the one bug. Perf (3 runs, medians,
  work / gap p95 ms): 10× 9.2 / 25.3, water sheet 9.9 / 26.5, fire front 13.4 / 35.2, pinch 8.1 / 57.0, autosave slice
  15.3; Audit 40's merge the same hour: 10× 10.1–10.8 / 25.5–28.7, so no cost from PRs 41 to 49 (D-017). Profile, 10 s
  at 10× (D-014): `drawImage` 996 ms, `renderWater` 167, `postMessage` 110 (then `bytes16` 75, `onmessage` 73). Touch
  (`npm run touch`): every button ≥ 44 px, on screen, no overlaps, no errors, one row at all seven sizes, new and
  returning. Docs: every `CONSTANT` named in the docs exists but the four in the unbuilt `meanders.md`, `wetlands.md`
  options (as meant); no dead code (eleven exports used only in their own file, left).
- **Bugs:** B-014 the lost-canvas check (B-013) asked the screen's scale to equal `devicePixelRatio` exactly. Firefox
  keeps a canvas transform in 32-bit floats, so where the ratio isn't exact in 32 bits (110%: 60/55, 175%: 60/34) every
  frame looked lost: every sheet repainted, nothing drawn. Not seen in Chromium (its ratio is already a 32-bit value).
- **Claude-led picks (change any with one line):** 1e-3 as the tolerance; the 1× blind spot of the scale check put in
  Debt, not fixed; D-017; next up Build 51, § water sweep out of `main.js`.
- **Workflow review:** too much: comparing perf with numbers from another day (it read as a 20% regression). Too
  little: a check of B-013's fix beyond Chromium, where the scale always round-trips. Change: D-017 (the perf sweep
  runs the last audit's build beside the new one).
