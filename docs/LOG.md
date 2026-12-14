# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`.

## PR 61 · v0.2.61 · Build: smoother pinch and pan (2026-12-14)
- **What:** ROADMAP Debt (D-237). `ui/input.js` calls a new `pinch(on)` hook when two fingers land and when the last
  lifts; `render/frame.js` § glide then sets a CSS `translate() scale()` on the screen canvas instead of drawing,
  with `under` (a 256² copy of the map sheet) moved the same way behind it, so uncovered land shows its tints. The
  canvas clears round the map (the page is paper). A real draw comes at lift, at a rest of `CONTOUR_SETTLE_MS`, or
  after a resize. `main.js` +1 line (378); `__ws.drawn` counts real draws.
- **Measured** (`npm run perf`, 4×, 390×844 at 2×, 3 runs, medians; before on 0.2.60 the same hour): pinch and pan
  38.7 → 59.9 fps, gap p95 53.2 → 19.3 ms, work p95 7.2 → 5.6 ms. Brush held, 10× unchanged (60 fps, 20–22 ms).
- **Tests:** 3 new in `budget.test` (858 in all): the pinch sets a transform and draws at most once in 8 moves, the
  lift clears it and draws, and B-016's check. The first two fail on 0.2.60; B-016's fails on 0.2.60 and without
  its one-line fix. `smoke.test`'s centre pixel must now be opaque, since paper round the map is the page's.
- **Observed:** a pinch with pause, play and the speed switched mid-gesture, the page hidden then shown mid-pinch
  (the transform drops, the frame redraws whole, the glide resumes), at 320×568, 568×320 and 390×844: no page errors,
  and the screen after the lift matches a full redraw pixel for pixel. Screenshots mid-pinch, zooming out at 390×844
  and in at 844×390: the sheet fills the uncovered land; the frame line scales with the gesture until the lift.
- **Bugs:** B-016 (old, found here): a frame that stroked the lines whole after a scaled frame (a pinch or pan, then a
  damaged box as the view came to rest) copied only its damaged box, leaving the scaled lines, with gaps at the old
  edges, everywhere else until the next full draw. Seen on 0.2.60 once in four runs; nearly always with the glide.
  Fixed in `draw()`: a stale layer means a whole-screen copy.
- **Claude-led picks (change any with one line):** the glide for two fingers only (wheel and mouse pan left as they
  are, a Debt line); the bare sheet behind the moved frame rather than paper; a rest of `CONTOUR_SETTLE_MS` (150 ms)
  with fingers down redraws sharp; the new `decisions/frame.md` (drawing.md near its cap); CHANGELOG 0.2.39 to 0.2.41
  and two waiting asks archived word for word; next up Build 62, How to play follows a turned phone.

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
