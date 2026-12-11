# Decisions: drawing (moved word for word from `tech.md` in Audit 30)

How the map and its lines are drawn and kept within the frame budget. New drawing decisions go here (D-2xx numbers).

### D-204 Contours are vector lines at screen resolution (Claude-led, PR 3)
`src/render/contours.js` traces each contour level with marching squares, caches segments in 16×16-cell chunks (a brush
stroke forgets only the chunks it touches), and strokes them with a fixed CSS-pixel width into a screen-sized layer. The
256 px image now holds only tints and shading. Not chosen: a larger contour image (memory grows with the square of zoom,
still blurs past it); redrawing contours per frame without a layer (about 35 ms a frame in headless software rendering).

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

### D-223 Seasons are a cached wash under the water, on the map sheet only (Claude-led, PR 32; D-109)
Autumn woods, winter frost and ice are painted by `renderWater` into the one-pixel-per-cell water layer, so they cost
no new layer, no restroke of lines or marks, and scale with the map. The dry-land wash is kept as 32-bit pixels and
rebuilt only when the look moves a ninth or the trees come back; a repaint copies it (renderWater p95 ~4 → ~5 ms at
4×, 256²; built every repaint it was ~8 ms). Not chosen: recolouring the tree marks (a full restroke of the line layer
each season change, the stutter Audit 30 removed); a separate season canvas (one more full-map blit a frame); tinting
the land image (`renderMapRegion` repaints, and would fight the overlay fade).

### D-224 Spring shows as a fresh green on damp ground, worked out each repaint (Claude-led, PR 33; D-109, D-223)
Open water in spring is only ~10–20% more than in summer, too little to read; damp ground swings more and is real
water the map already holds. So damp dry land takes a fresh green in spring, stronger where wetter, painted by
`renderWater` from the depth each repaint (not cached: it follows the water). +0.2 ms a repaint unthrottled. Not chosen:
rivers drawn wider in spring (shows water that is not there); a dotted high-water line kept through summer (a new
per-cell record and a line pass, for a ~10% swing); greening by the calendar alone (would not follow wet or dry years).

### D-225 The water repaint goes in bands, and only what changed reaches the screen (Claude-led, PR 34; D-207)
At 10× the water was repainted whole every 0.2 s: `renderWater` (~7 ms at 4×) and a full-screen redraw, mostly scaling
the map sheet up (~10 ms of the browser's work), in one frame. Now a repaint takes `WATER_SWEEP_BANDS` (4) frames, a
quarter of the rows each, all from the water taken when it starts (the season wash is built by rows too); each band
copies and redraws only the box of pixels that changed. Once the last band is down the sheet is exactly a whole
repaint (tested). Also: worn land off screen is no longer relined (it joined the next block on screen into a box as wide
as the valley), and a save slice never shares a frame with a band, a worn block or a tree block. Not chosen: one damaged
box for the whole repaint (measured: the changed pixels spread over the whole sheet in every repaint); the sheet as a
CSS-scaled canvas under a see-through line layer (the browser scales it for free on a GPU, but three stacked canvases
and a rewrite of every screen test); 8 bands (measured no better in this container).

### D-226 Lake shores are traced from the water's own steps, a few blocks every other free frame (Claude-led, PR 37; D-110)
Shores 1 (`systems/shores.md`): marching squares on the shown depth at `WATER_SHOW`, sharing the contours' square
tracer and 16-cell chunks, stroked in the contour layer. Blocks are found by comparing the depth, kept in
`SHORE_STEP` steps, with the last one traced, not from the repaint's changed box (a lake's wash barely changes colour
while its edge moves: the box missed moved shores). A 2×2 opening keeps one-cell rivers unlined. Shores take every
other frame free of a band, a save slice or a moving view while they have work (a reline mid-pinch restroked every
line each frame: pinch work p95 9 → 73 ms), taking a new water in row slices and at most once a second while blocks
wait (taking each repaint at 10× left no turns to retrace), retracing up to `SHORE_BLOCKS` and relining those within
`SHORE_JOIN` of the first changed (one block a frame fell behind at 10×). The
wash's darker shore pixels are dropped: under the line they read as the old blocky edge. Not chosen: the changed box
(above); retracing the whole valley each repaint (9–12 ms at 4×); shores after worn land and trees in the one-block
chain (starved for seconds after a catch-up: 77 worn blocks queued); a finer step (1/16: as many retraces, more
churn).
