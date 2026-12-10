# Log archive: PR 22 to 23 (moved word for word from LOG.md in PR 26)

## PR 22 · v0.2.22 · Build: the held brush within budget (2026-12-07)
- **What:** profiled the held brush (`npm run perf`, CDP sampling, per-call canvas timing). The peaks were the lines'
  catch-up every `BRUSH_LINES_MS`: stroking ~3,200 short segments over a steep brushed hill at 0.75 to 1.3 CSS px,
  15–19 ms throttled (paid at the next copy of the layer). Now, while held, the catch-up strokes every line one device
  pixel wide (a hairline: 2.8 ms against 15.6 in a bench), and on release the drafted cells are restroked sharp, one
  `CONTOUR_CHUNK` block a frame (all at once was a 100 ms frame). `drawContours` skips segments outside its box;
  `renderMapRegion` no longer makes two arrays per cell (same bytes, checked on 3 seeds; it was the next cost, and GC).
  `npm run perf` now counts the 0.7 s after the lift in "brush held". D-218. Tests: budget +2 (drafts and the
  sharpening after the lift; the first fails on the old code, the second fails with the sharpening switched off).
- **Observed (256², seed 1, 4× throttle, 2× pixels, lift included):** brush held work p95 20.9 and 23.3 ms before →
  5.4–7.4 ms in 4 runs after (budget 8); 1× pixels 7.8. Other scenarios unchanged (pinch, 10× and water as in Debt).
- **Bugs:** B-006 lines restroked by a held brush's catch-up covered land changed in earlier frames, but only this
  frame's box was copied to the screen, so some lines showed the old land until the brush passed again; fixed (the copy
  covers the restroked box). Not a bug, noted: on a steep hill a box's lines antialias a little differently from the
  whole map's (~40 pixels over 8 of 255), so the new test allows a few.
- **Claude-led picks (change any with one line):** drafts one device pixel wide in the lines' usual colours; drafts
  only under a held brush (not taps, pinches or worn land); sharpening a block a frame after the lift, behind tree marks.

## PR 23 · v0.2.23 · Build: drawing moves into `render/frame.js` (2026-12-10)
- **What:** § draw (draw, drawSheet, drawLayer, blitLayer, the screen box and the draft bookkeeping) moved from
  `src/main.js` into `src/render/frame.js` (`makeFrame`), word for word apart from reading the view and water through
  callbacks. `main.js` 456 → 341 lines; `frame.js` 152. No change for the player; no save change. D-219.
- **Observed:** `npm test` 370 before and after. A first cut copied the `fullStrokes`/`drafts` getters by value
  (`Object.assign`): 3 budget tests failed, so the tests guard this wiring. `npm run perf` (4×, 2× pixels) before →
  after, our work p95: idle 0.9 → 0.7, brush held 6.3 → 4.7, pinch 3.2 → 2.1, 10× 4.0 → 4.7, water sheet 4.5 → 4.8 ms
  (noise; frame gaps the same). Screenshot at 390×844 matches 0.2.22, no console errors. PR 19's entry archived.
- **Bugs:** none.
- **Claude-led picks (change any with one line):** `main.js` tells the frame what changed through `relines`,
  `damageScreen`, `dirty`/`full`, `viewMoved`, `settle` and `takeDrafts`; the flow arrows stay in `main.js` § sheets
  (passed in as `overlay`), since they follow the sheet state.
