# Decisions: tech (D-200 to D-299)

The simulation's systems (water, erosion, weather) moved word for word to `sim.md` in PR 12 (this file neared its cap).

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

### D-220 A forest year visits only living cells and hashes each draw's shared start once (Claude-led, PR 24)
`yearForest` took 2.9 ms on a wooded 256² (PR 18, Debt). Age, death and rot now run only on cells with trees or
deadwood, listed in the spread pass (a cell seeded from bare ground needs none of them that year); the 4 neighbours
are unrolled; `hashStart`/`hashMore` split `hash32` so (seed, salt, year) is hashed once. The valley is bit for bit the
same, checked against the plain version kept in `tests/forest-plain.cjs`. Measured 1.4–1.7 → 1.0 ms (wooded 256²).
Not chosen: a list of living cells kept up to date by planting, growth and loading (more state to save and keep right
for a pass that already reads every cell); a cheaper draw per cell (changes every valley); running the year less often.

### D-219 Drawing a frame lives in `render/frame.js` (Claude-led, PR 23)
`main.js` neared the 500-line cap (456). Drawing the screen moved out as `makeFrame`, which owns the contour layer and
the damage box; `main.js` reports changes to it. Not chosen: splitting input or the sim link out first (smaller, and
draw is the most self-contained); a class with public fields (the frame's state stays private behind a few calls).

### D-218 A held brush draws its lines as one-pixel drafts, inked sharp after the lift (Claude-led, PR 22; extends D-209)
Audit 20 measured the held brush at p95 23.4 ms of our work a frame (budget 8). The cost was stroking full-width lines
over a steep brushed hill every `BRUSH_LINES_MS`. While held, the lines are now stroked one device pixel wide (the
canvas's fast hairline path, about 5× cheaper), under the finger where they are hidden anyway; on release the drafted
cells are restroked at full width, one block a frame. Measured p95 5.4–7.4 ms (256², 4× throttle). Not chosen: dropping
crowded minor lines on steep ground (changes the map at rest); a longer `BRUSH_LINES_MS` (lines lag visibly); stroking
in smaller paths or batches (measured slower); culling alone (10% faster: kept as well).
