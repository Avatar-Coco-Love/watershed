# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`.

## PR 6 · v0.0.6 · Build: the performance budget (2026-12-07)
- **What:** `npm run perf` (`tools/perf.cjs`): the game at 390×844, 2× pixels, CPU throttled 4×, timed per scenario.
  Budgets in `config.js` (D-207). The water step (`src/sim/water.js`, virtual pipes, D-206) and its Worker
  (`src/sim/worker.js`) are in, not yet started by the game. A pinch now scales the drawn contour lines and re-strokes them
  once the fingers rest; brush frames repaint only the damaged box. Tests: budget (9). The pinch checks fail with
  `CONTOUR_SETTLE_MS = 0` (8 full strokes in 8 moves); the repaint check fails if the ring's last spot is not repainted (2430 pixels off).
- **Observed (4× throttle, before → after):** pinch and pan 14 → 40 fps (our work p95 184 → 2 ms); brush held 32 → 60
  fps; idle and 10× 60 fps. One water step 8 to 12 ms on the throttled thread: on the main thread at 10× our work p95 is
  13 ms (over 8), in the Worker 0.8 ms, keeping up at 30 steps a second. So water runs in the Worker. Pinch still misses
  60 fps here: at 1× pixels it holds 60, so the rest is headless software drawing (logged under Debt).
- **Bugs:** none open.
- **Milestone:** M0 is done. The roadmap puts no Learn step after M0 (a terrain toy only); the first one closes M1 (D-006).
- **Claude-led picks (change any with one line):** frame gap p95 ≤ 20 ms; our work p95 ≤ 8 ms; a water step ≤ 16 ms in
  the Worker; lines sharpen 150 ms after the view rests; pipes rate 0.2, flow kept 0.9 a step; the Worker gets the
  heights after each stroke and returns a copy of the depths; frame timing stays a tool, not a CI test (machines vary).

## PR 7 · v0.1.7 · Build: Water 1 (2026-12-07)
- **What:** rain by season, flow downhill, pools and the mouth (`src/sim/water.js`: `advanceWater` picks each step's
  season weather; open edges, evaporation and the flow average in config). The clock owes 30 steps a season; `ui/waterlink.js`
  sends them to the Worker (one batch in flight, a year at most) or runs them on the main thread if no Worker starts.
  Land goes to the Worker after each stroke. Water painted into the map sheet (`render/water.js`). SAVE_FORMAT 2 with an
  upgrade from 1. D-208. Tests: water (23), budget and save updated. The water test file fails on the old code.
- **Observed:** 5 seeds, 8 years: 5 to 6.5% open water in spring (above Q-009 a's 2 to 5%), 4 to 5.5% river; lakes
  settle by year 5. Only 2 to 11% of the rain reaches the mouth: deep hollows on the valley floor hold the river (Q-010).
  Perf (4× throttle, 2× pixels): idle 60 fps, 10× with water 52 fps (gap p95 36 ms, our work p95 4.9 ms; 60 fps at
  1× pixels), Worker keeps 30 steps a second; a step is ~10 ms throttled. Painting water as a second scaled image
  dropped 10× to 43 fps, so it is now painted into the map sheet.
- **Bugs:** none open.
- **Claude-led picks (change any with one line):** rain 0.00002 a step; evaporation 4/8/6/3 rain units by season, films
  0.15% a step; open water above 0.01 deep, full wash at 0.04; river above 0.0015 flow, darkest at 0.006; water repainted
  at most every 0.2 s and 6 steps; colours lake (86,132,178), shore (52,92,140), river (36,74,128); depth saved as √depth
  in 16 bits; a format-1 save starts dry from today; the main-thread fallback runs at most 2 steps a frame.

## PR 8 · v0.1.8 · Build: a brush you can see (owner feedback) (2026-12-07)
- **What:** the owner said raising and lowering takes far too long, as if almost nothing happens. Measured: the land rose
  at the planned 0.3 a second, but the brush was 10 cells = 14 px radius on a 390 px phone, under the fingertip (B-001).
  The brush now keeps `BRUSH_SCREEN_PX` (36 px) on screen, 4 to 28 cells; `BRUSH_RATE` 0.3 → 0.45. Toy test: 3 new
  checks (ring ≥ 30 px, a 1 s hold lifts 24 px out and the centre by 0.35); all 3 fail on the old numbers.
- **Observed:** perf (4× throttle, 2× pixels), brush held: old 60 fps, work p95 5 ms; bigger brush 55 fps, p95 19 ms,
  all of it stroking contour lines over the growing hill (lines off: p95 5 ms). Tried: copying only the damaged box of
  the sheet and layer (no change, kept: less copied); stroking straight onto the screen (the cost moved to the browser,
  32 fps); joining pieces into long lines (no faster to draw, slow to join). Chosen: under a held brush the lines catch
  up every 100 ms, shading every frame: 59 fps, work median 3 ms, p95 18 ms (one frame in six). Over budget, logged.
- **Bugs:** B-001 fixed (brush hidden under the finger). Debt: brush-held work p95 18 ms vs 8 ms on a 4× throttled CPU.
- **Claude-led picks (change any with one line):** brush 36 px on screen, 4 to 28 cells; 0.45 a second; lines under a
  held brush every 100 ms.

## PR 9 · v0.1.9 · Build: Water 2, the water overlay sheet (2026-12-07)
- **What:** a "Water" button (48 px, its own "Sheets" group) and the W key swap the map for the water sheet: the land
  fades to pale paper (`renderMapRegion` takes a fade), depth shows in four steps (dry, damp, pooled, deep;
  `renderDepthSheet`), and `render/arrows.js` draws flow arrows along the rivers. The Worker now also returns the
  season-long flow east and south (fx, fy) for their direction. The brush works on either sheet. D-210. Tests: overlay
  (15; the file fails on the old code); `npm run perf` gains a "10× on the water sheet" line. Process: D-010 (the owner
  can set a run's PR count; asked for 6 this run, PRs 9 to 14), D-004 marked amended. LOG PR 4 to 5 archived.
- **Observed:** seeds 1 and 3 after 6 years, spring: 16% of the valley damp or wetter, 5% pooled, 1 to 3% deep. At
  390×844 after 3 years: ~40 arrows, none crowded; the bar wraps to two rows in portrait (the map keeps its size), one
  row in landscape. Perf (4× throttle, 2× pixels) at 10× on the water sheet: 52 fps, our work p95 7.1 ms (budget 8).
- **Bugs:** none open.
- **Claude-led picks (change any with one line):** damp above 0.001, deep above 0.025; washes damp (150,178,196) 50%,
  pooled (86,132,178) 82%, deep (36,74,128) 92%; land faded 78% toward paper (240,236,224); contours stay on the sheet;
  one arrow per ~30 px square at most, on the strongest river cell, none closer than 21 px; arrows ink blue with a pale
  halo, longer for stronger rivers; the sheet starts as the map on every load (not saved).
