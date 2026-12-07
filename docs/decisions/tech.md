# Decisions: tech (D-200 to D-299)

### D-200 Plain JS + Canvas 2D, no build step, no runtime dependencies (owner, 2026-12-06)
The simulation runs in pure modules (`src/sim/`) that can move into a Web Worker. Not chosen: WebGL (kept as a later option if
drawing gets slow), Godot (heavy web builds on phones, a build step).

### D-201 Tests: Node's built-in runner style, Playwright for the browser
`npm test` runs `tests/run.cjs`: every `tests/*.test.cjs`, one dot each, detail only on failure (Gloamdeep D-981: full output
once put 436 KB into a conversation). Playwright is the only dev tool, installed in CI and already present in cloud sessions.

### D-202 The map is a seeded heightmap drawn as contour bands
`src/sim/terrain.js` makes the land from a seed (value noise, several octaves, a valley carved down the middle).
`src/render/map.js` draws elevation tints, hill shading and contour lines every `CONTOUR_STEP`. Not chosen: tiles, sprites.

### D-203 The clock and the brush run on real seconds, each frame capped
The season clock advances by real seconds × speed; the brush by real seconds only, so shaping works while paused. Each frame
counts at most 0.25 s, so a hidden tab or a stalled phone never jumps time. Not chosen: a fixed-step game tick for the clock
(comes with the water simulation in M1, when the sim needs equal steps); brush strength scaled by game speed (10× would
make the brush ten times harder to control).

### D-205 One valley saved in localStorage as SAVE_FORMAT 1 (Claude-led, PR 4)
`src/sim/save.js` (pure) writes JSON: format, version, seed, size, the clock, and the heights as base64 Uint16 (steps of
1/65535; 175 KB for 256²). `src/ui/store.js` wraps localStorage in try/catch. Saved after a stroke, button or key (at
most every 0.5 s), every 5 s while the clock runs, and when the page is hidden or closed. On start the save loads unless
`?seed=` names another valley. Older formats pass through `UPGRADES[n]` step by step; newer or broken saves are refused
and a fresh valley starts. Not chosen: Float32 heights (twice the size, no visible gain); only the seed plus a list of
brush strokes (replay grows without end and breaks when brush numbers change); IndexedDB (async, more code, not needed
at this size). Cost: ~10 ms per save on a 4× throttled CPU; move it into the sim worker if the budget PR needs it.

### D-204 Contours are vector lines at screen resolution (Claude-led, PR 3)
`src/render/contours.js` traces each contour level with marching squares, caches segments in 16×16-cell chunks (a brush
stroke forgets only the chunks it touches), and strokes them with a fixed CSS-pixel width into a screen-sized layer. The
256 px image now holds only tints and shading. Not chosen: a larger contour image (memory grows with the square of zoom,
still blurs past it); redrawing contours per frame without a layer (about 35 ms a frame in headless software rendering).

### D-206 Water moves as "virtual pipes" in fixed steps per season (Claude-led, PR 5, Proposed)
Each cell keeps a depth and four outflows to its neighbours, driven by the drop in water surface; a fixed number of
steps per season keeps every speed the same valley (spec: `systems/water.md`). Not chosen: flow lines traced straight
downhill from each cell (fast, but no pooling or backing up behind a bank); the full shallow-water equations (closer to
real, too heavy for a phone at 10×); water as moving particles (pretty, but noisy and hard to keep deterministic).

### D-207 A performance budget, the water step in a Web Worker, lines scaled while the view moves (Claude-led, PR 6)
`npm run perf` (`tools/perf.cjs`) measures the game at 390×844, 2× pixels, on a 4× throttled CPU: idle, brush held,
pinch and pan, 10×, and 10× with the water step. Budgets live in `config.js`: frame gap p95 ≤ 20 ms, the game's own
JavaScript p95 ≤ 8 ms a frame, one 256² water step ≤ 16 ms. Measured: a step costs 8 to 12 ms there, so 30 a second at
10× on the main thread puts our work p95 at 13 ms; in a module Worker (`src/sim/worker.js`) the main thread stays at
0.8 ms and the Worker keeps up. So the water step runs in the Worker; the clock and brush stay on the main thread.
While a pinch, pan or wheel moves the view, the contour layer is scaled as an image and re-stroked sharp 150 ms after the
view rests; brush frames repaint only the damaged screen box. Frame timing is a tool, not a CI test. Not chosen: water
on the main thread with fewer steps (changes the valley with speed, breaks D-206); a smaller valley (Q-003 is the
owner's); re-stroking contours every pinch frame (184 ms p95 throttled); a timing test in CI (runners vary too much).

### D-211 Erosion as stateless stream power, run in the Worker, the land sent back once a season (Claude-led, PR 11)
Each water step a cell sends soil to each lower neighbour as rate × (flow that way − a trickle) × drop, capped at a
share of the drop, every 3rd step, each change spread to the 4 neighbours; the mouth row is base level. No carried-sediment state, so no save change (`systems/erosion.md`).
The Worker owns the wearing land and returns it once a season with the last stroke's number; the main thread takes it
only between strokes and redraws only blocks that moved a visible amount. Not chosen: carried sediment with a capacity
(more state to save and sync, same look at this scale); erosion on the main thread (the step is already off it, D-207);
sending only brush deltas to the Worker (a cancelled pinch restores the whole land, so the whole land goes anyway);
an open mouth that erodes like any edge (it dug itself to 0 on two of three seeds).

### D-210 The water sheet: depth in four steps, arrows found per screen square (Claude-led, PR 9)
The overlay repaints the land faded and the depth as flat washes into the same one-pixel sheet (no second scaled image,
per D-207's measure). Arrows are vector strokes at screen resolution: the visible cells are cut into ~30 px squares
aligned to the map, and the strongest river cell in each gets an arrow along the season-long flow, which the Worker now
returns. Not chosen: arrows on a fixed cell grid (crowd when zoomed out, miss thin rivers); arrows from the current
step's flow (flicker as lakes slosh); drawing the arrows into the cached contour layer (they change every repaint).

### D-209 The brush keeps one size on screen; its lines catch up every 100 ms while held (Claude-led, PR 8)
On a phone a 10-cell brush was 14 px, under the finger: holding seemed to do nothing. Now 36 px on screen (4 to 28 cells),
0.45 a second. Stroking lines over a growing hill is most of a slow phone's frame, so while held they redraw every
`BRUSH_LINES_MS` and the shading every frame. Not chosen: a fixed larger cell radius (huge zoomed in); a faster rate
alone (still hidden under the finger); joining contour pieces into long lines, or stroking straight onto the screen
(measured: no faster, or slower).

### D-208 Evaporation by standing water, flow as a season average, water in the map sheet (Claude-led, PR 7)
Standing water loses a fixed depth a step (`EVAPORATION`, by season), water on the move hardly any, and every cell a
small share of what it holds (`FILM_EVAPORATION`): so a pond lasts only while its slopes bring in more than its surface
loses, while streams keep running. A river is a cell whose season-averaged net flow passes `RIVER_FLOW` (sloshing in
a lake cancels out). The water is painted into the same one-pixel-per-cell sheet as the land, so a frame scales one
image. Supersedes the "share of depth" evaporation line in `systems/water.md`. Not chosen: evaporation as a share of
depth (measured: half the valley turned to water, or every lake stayed shallow and wide); a fixed depth from every wet
cell (every thin film dried, no streams at all); a second scaled water image per frame (10× fell to 43 fps throttled).
