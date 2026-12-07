# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`.

## PR 1 · v0.0.1 · Setup (2026-12-06)
- **What:** project setup from the brainstorm conversation. CLAUDE.md, docs by topic, tests (docs health, terrain, browser
  smoke at 3 sizes), CI and Pages workflows, start-up hook, and the first screen: a seeded valley as a topographic map.
- **Why this shape:** lessons from the owner's seven earlier repos, gathered by three research subagents; the decisions that
  came from them are D-002 to D-008, each citing its source.
- **Owner's picks:** Watershed; phone first; plain JS + Canvas; reins split by area; up to 3 PRs a conversation, Claude merges;
  unseen force; real time with speeds; living topographic map; sandbox plus scenarios.
- **Claude-led picks (change any with one line):** survey-paper palette (green lowlands, ochre slopes, pale summits); a serif
  title plate; contours every 0.04 of height with every 5th heavier; a 256×256 valley carved down the middle and tilted
  toward the bottom edge; PR types Build / Design every 5th / Audit every 10th; docs caps 8 KB, PROGRESS 4 KB, code 500 lines.
- **Observed:** at 390×844 the sheet reads as a survey map: the valley runs down the middle, index contours stand out,
  hill shading works. Two things for the terrain toy: the map fills only the middle 45% of a portrait phone (zoom and pan fix
  it), and contours look soft because a 256 px image is scaled up (draw contours at screen resolution when zoomed).

## PR 2 · v0.0.2 · Build: the terrain toy (2026-12-07)
- **What:** a soft brush raises or lowers the land (tap, hold, right-click, keyboard), contours redraw live for just the
  changed cells; a season clock (Spring, Year 1) with Pause and 1× / 3× / 10×; a tool bar at the bottom; the map now fits
  above it. New: `src/sim/clock.js`, `src/ui/hud.js`, `applyBrush` and `renderMapRegion`; `systems/terrain.md`, `systems/time.md`.
  Tests: brush (8), clock (12), browser toy (21, touch + mouse + keyboard + layout at 3 sizes). Each failed on the old code.
- **Observed:** at 390×844 a hill and a dug pit read clearly with closed contour rings; holding for ~1 s makes a visible
  mound. At 10× a season passes each second. At 320 px wide the clock plate touched the title plate: smaller title type
  under 360 px fixed it, now checked by a test. Still true from PR 1: the map uses under half a portrait phone, and contours
  look soft when scaled up (both are the Next up).
- **Bugs:** none open.
- **Queued:** Q-005 (season length; placeholder 10 s). Pages deploy fails at configure-pages until the owner turns Pages on.
- **Claude-led picks (change any with one line):** brush radius 10 cells, 0.3 height a second held, 0.025 a tap; the brush
  works while paused (D-203); right-click or Shift reverses the tool; keys R, L, Space, 1/2/3, arrows + Enter/E; a solid ring
  with + to raise, a dashed ring with − to lower; tool bar of two framed groups (Raise | Lower, Pause | 1× | 3× | 10×) on
  paper plates, the chosen one inked dark; the clock plate top right, italic while paused; the Pause button reads Play.

## PR 3 · v0.0.3 · Build: the phone controls pass (2026-12-07)
- **What:** a camera (`src/ui/camera.js`, pure) and input (`src/ui/input.js`): pinch zoom and two-finger pan, wheel zoom
  about the cursor, middle-button or Alt drag pan, + / − / 0. Contours moved out of the 256 px image into vector lines
  (`src/render/contours.js`, D-204). Tests: camera + contour tracer (12), browser controls (18). The controls tests fail on
  the old code (no camera); the pinch test fails with no take-back, and the sharpness test fails with image-only contours
  (largest pixel step 1 vs 30+).
- **Observed:** at 390×844 the vector contours are crisp at zoom 1 and at 3.4×; index lines read clearly. Headless, 4×
  CPU throttle: holding the brush runs at 60 fps (only the changed box of contours is redrawn). A full contour redraw
  (every frame of a pinch or pan) costs ~35 ms in headless software rendering, 19k segments: watch it in the performance
  budget PR on a real phone.
- **Bugs:** none open.
- **Claude-led picks (change any with one line):** zoom 1× to 12×; wheel 0.0015 per pixel; + / − by 1.5×; a second finger
  within 250 ms takes back the first touch; middle button or Alt + drag pans on a PC (left drag still shapes); the view
  follows the keyboard brush; zoomed, the map may fill the whole screen, under the plates and tool bar; contour lines
  0.75 px at 42% ink and index lines 1.3 px at 72%, the same width at every zoom; the brush stays 10 cells wide, so it
  looks bigger zoomed in.

## PR 4 · v0.0.4 · Build: save and load one valley (2026-12-07)
- **What:** `src/sim/save.js` (pure: makeSave, readSave, an UPGRADES chain) and `src/ui/store.js` (localStorage in
  try/catch); `main.js` loads the save on start and saves after strokes, buttons and keys, every 5 s while time runs, and
  on hide. `systems/save.md`, D-205. Tests: save (19): format round-trip, refusals, the upgrade chain with an injected
  step; in the browser a reload brings back the shaped land, clock, speed and pause; blocked storage leaves the game running.
  The browser checks fail on the old code (no save, nothing restored).
- **Observed:** at 390×844 a raised mound and a dug pit come back after a reload, with the clock plate italic and the
  button reading Play. A 256² save is 175 KB; one save costs ~10 ms on a 4× throttled CPU (every 5 s while time runs).
- **Bugs:** none open. The test first caught that leaving a page saves it (pagehide), which overwrote a planted bad save;
  the test now plants it before load.
- **Queued:** Q-006 (starting over, more than one valley). Pages deploy still fails at configure-pages until Pages is on.
- **Claude-led picks (change any with one line):** heights stored as 16-bit steps; the key `watershed.valley`; save 0.5 s
  after a stroke, button or key, every 5 s while time runs, and on hide; the camera, tool and brush are not kept; pause
  and speed are kept as left; a different `?seed=` starts fresh and replaces the save; no on-screen "saved" mark.

## PR 5 · v0.0.5 · Design: the water spec (2026-12-07)
- **What:** no gameplay code. Played v0.0.4 at 390×844 (seed 7: shaped, no console errors). Wrote `systems/water.md`
  (rain by season, flow downhill, pools, the mouth, drawing, the water overlay, tests, build order), D-206 (virtual
  pipes, fixed steps per season), Q-007 to Q-009. Roadmap: M1 split into Water 1 and Water 2; Build 6 = the budget.
- **Observed:** 5 seeds have ~200 hollows each, 11 to 15% of the land in one, so evaporation must keep most dry
  (Q-009). The bottom edge is the lowest on every seed: a good mouth (Q-007). A stand-in 256² pipes step costs
  ~2.8 ms in Node on a desktop; at 10× that is 30 steps a second, so the Worker question is real for Build 6.
  The map still fills only ~44% of a portrait phone at zoom 1 (logged under Debt).
- **Bugs:** none open.
- **Claude-led picks (change any with one line):** the virtual-pipes model (D-206); 30 water steps per season; a cell
  is "river" above a flow threshold held for a season; lakes as flat blue washes with a fine shore line, rivers as
  lines that widen with flow; a "Water" button and W key swap to the water sheet (dry, damp, pooled, deep, plus flow
  arrows); old saves start dry and fill over their first year.
