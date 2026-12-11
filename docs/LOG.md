# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`.

## PR 37 · v0.2.37 · Build: Shores 1, lake shores inked as smooth lines (2026-12-11)
- **What:** `render/shores.js` traces lakes and ponds at `WATER_SHOW` with the contours' square tracer (`square`,
  split out of `render/contours.js`) in the same 16-cell chunks, and `render/frame.js` strokes them after the
  contours. The wash's darker shore pixels are gone. `main.js § shores` takes each swept water in row slices and
  retraces a few blocks every other free frame (D-226). New `tests/shores.test.cjs` (12 checks: a round pond closed
  and within 0.5 cell, dry field and one-cell river none, whole = by block, only the corner's block retraced, in-game
  lines and no errors); it fails on 0.2.36 (no module). `sweep.test` now waits for the shores to settle;
  `water.test`'s reload check counts blue above 1%, not 2% (a line is thinner than the dark pixel ring was).
- **Observed:** 390×844, No. 3 and No. 14 in Year 7: smooth shores on every lake; rivers stay pixel ink (Shores 2).
  `npm run perf`, 3 runs, medians, work p95 / gap p95 (ms), 0.2.36 → 0.2.37: 10× 7.5 / 25.9 → 6.9 / 19.2; water
  sheet 4.6 / 23.2 → 7.2 / 19.7; pinch 9.3 / 66.7 → 8.4 / 56.7; fire 10.5 / 33.4 → 8.8 / 26.9 (both runs noisy here).
  At 4×: whole-valley trace 9–12 ms, one block < 1 ms, a whole take ~2 ms (so it is sliced). At 10× early in a
  valley the queue reaches ~200 blocks and the shore trails the wash by a second or two.
- **Bugs (found and fixed before merge):** B-010 shores relined during a pinch forced a full restroke each frame
  (pinch work p95 73 ms); B-011 taking each repaint's water at 10× used every shore turn, so no block was retraced.
- **Claude-led picks (change any with one line):** `SHORE_LINE` rgba(32, 66, 116, 0.85) at 1.1 px, round caps;
  `SHORE_STEP` 1/4; `SHORE_BLOCKS` 6; `SHORE_TAKE_ROWS` 64; `SHORE_TAKE_GAP_MS` 1000; `SHORE_JOIN` 1; the dark shore
  pixels dropped; a 2×2 opening so one-cell rivers get no line; steps of the depth instead of the changed box (D-226);
  next up Build 38, Shores 2.

## PR 38 · v0.2.38 · Build: Shores 2, rivers as smooth lines that widen with flow (2026-12-11)
- **What:** new `render/rivers.js`: river cells (flow over `RIVER_LINE.min`, strongest across their course, outside a
  lake's shore) joined to the strongest cell ahead, as curves through cell centres, 0.6–2.4 CSS px by √flow in six
  width steps; lines of 3 cells or fewer dropped. `render/shores.js` takes, queues and retraces them with the shores
  (same blocks), strokes them under the shores, stops stepping after `SHORE_BUDGET_MS`, and keeps blocks whose river
  alone changed in `stale` (`main.js` relines one every `RIVER_RELINE_EVERY` shore turns). River pixel ink softer.
  New `tests/rivers.test.cjs` (12 checks: one line down a 3-wide channel end to end, 2× flow wider, dry bed and a
  3-cell trickle none, ends at a lake, whole = by block, only the changed blocks retraced, no-flow load keeps lines,
  in-game lines and no errors); it fails on 0.2.37 (no module). `decisions/water-drawing.md` split from `drawing.md`.
- **Observed:** 390×844, No. 14 and No. 3, Year 7: rivers and brooks read as inked lines at 1.6×, joining, ending at
  lakes; zoomed in they stay sharp over the blocky bed. A 3% flow swing at the start queued 188 blocks: flow churns
  within a season, so only width steps (held) and ways queue. `npm run perf` (3 runs, medians, work / gap p95 ms)
  0.2.37 → 0.2.38: 10× 8.4 / 24.9 → 8.7 / 22.3; water sheet 7.3 / 27.1 → 7.7 / 21.9; Worker 7.6 / 21.7 → 7.8 / 19.5;
  fire 11.9 / 37.1 → 9.7 / 28.5; pinch 11.7 / 79.2 → 9.3 / 60.8. Before `stale`, 10× was +2 ms (35% more copying).
  `water.test`'s two-year check counts blue above 1.5%, not 2% (CI read 2.0%: the softer bed; 0.2.37 read 3.2%).
  `menu.test` "Keep this one" failed once in a full run, passed alone and on 0.2.37 alone (flaky, watched).
- **Bugs:** none shipped. **Claude-led picks (change any with one line):** `RIVER_LINE` rgba(30, 62, 112, 0.9),
  min 0.0009, top 0.006, 0.6–2.4 px, 6 widths, step 0.0001, hold 0.5, off 0.7; `RIVER_RELINE_EVERY` 4;
  `SHORE_BUDGET_MS` 1.5; the 3-cell drop; river bed alpha 0.35 + 0.3 × flow; strongest-across thalweg (D-227);
  `decisions/water-drawing.md`; next up Build 39 (Plant hint, one-row tool bar).
