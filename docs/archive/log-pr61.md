# Log, PR 61 (moved word for word from LOG.md in Build 63, near the cap)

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

