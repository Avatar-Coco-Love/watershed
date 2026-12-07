# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`.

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

## PR 10 · v0.1.10 · Audit 10 (2026-12-07)
- **Sweeps** (run in this PR's own context: the PR's agent had no tool to start subagents; ~1,100 lines of code):
  correctness, throttled-phone performance, touch and phone UX, docs drift and dead code. Each finding checked by hand.
- **Fixed:** B-002 a held Enter or E kept raising land forever if the window lost focus (its key-up never came): now
  ends on blur or hide. B-003 on a short landscape phone (568×320) the title plate covered the map's top-left corner: the
  map now sits between the plates or below them, whichever is bigger (226 px there). Tests: controls +5 (both fail on
  the old code). Docs: `water.md` (code exists, per-valley totals, 48 px button), `terrain.md` (36 px is the radius).
  Dead code: `link.stop` (never called).
- **Checked, fine:** touch targets 48 px at 320 to 844 wide; no sideways scroll; save upgrade path; pause stops water;
  water mass balance; pinch grace; arrows clipped to the map.
- **Perf (4× throttle, 2× pixels):** idle 59 fps; brush held work p95 19.7 ms (Debt, known); pinch 35 fps (Debt, known);
  10× work p95 8.1 ms, at the 8 ms line (painting water: renderWater 0.64 ms unthrottled); water step p95 11.7 ms (ok).
- **Logged under Debt:** 10× work p95 at the budget line; `?seed=` replaces the saved valley at the next save (Q-006).
- **Workflow review:** too much: re-running the full 4-minute `npm run perf` in Builds that don't touch drawing.
  Too little: a way for a PR's agent to fan out (no subagent tool here, D-011); CLAUDE.md's "hard cap, D-004" predates
  D-010 (Q-011). No other change.
- **Claude-led picks (change any with one line):** short landscape map goes beside the plates when that is bigger
  than below them, 12 px from each plate; a held key ends on blur or hide (the land is sent to the water then).

## PR 11 · v0.1.11 · Build: rivers erode and deposit (2026-12-07)
- **What:** `src/sim/erosion.js`: each 3rd water step soil moves to lower neighbours as rate × (flow − trickle) × drop,
  capped, spread to the 4 neighbours; the mouth row is base level. The Worker owns the wearing land and sends it back
  once a season with the last stroke's number; the main thread takes it between strokes and redraws changed blocks one
  a frame. No save change. Spec `systems/erosion.md` (split from `water.md`, near its cap), D-211, Q-012, Q-013.
  Tests: erosion (15; the file fails on the old code; the "stroke kept" check fails without the guard), budget's Worker
  check now compares worn land. `npm run perf`'s water step now includes erosion on a 4-year valley.
- **Observed:** seeds 1 to 4, 30 years: river beds lower 0.03 to 0.05, 2 to 3% of the valley moves 0.01; 100 years
  (seed 4): 0.08, 9%. Year 35 at 390×844: gullies cut the steep valley walls, lakes edge in; ~15 blocks redrawn a season.
  Perf (4× throttle, 2× pixels): 10× 52 fps, work p95 7.6 ms; water sheet 10× 52 fps, p95 8.5 (Debt); water step
  on a throttled thread ~9.4 ms plain, ~18 with wearing, ~12 on average with every 3rd.
- **Bugs found and fixed while building:** the open mouth dug itself to height 0 (now base level); one-cell rills combed
  every contour on steep walls (now spread); spread 0.6+ ripples (0.4 chosen); all changed blocks redrawn in one frame
  dropped the water sheet to 40 fps (now one a frame).
- **Claude-led picks (change any with one line):** `EROSION_MIN_FLOW` 0.0005, `EROSION_MAX_SHARE` 0.1, `EROSION_SPREAD`
  0.4, `EROSION_EVERY` 3, land sent back once a season, a block redrawn once it moves 0.002, one block a frame.
  Shared placeholders: `EROSION_RATE` 3 (Q-012 a), shaped land wears like any other (Q-013 a).
