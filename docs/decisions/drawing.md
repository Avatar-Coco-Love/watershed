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

### D-233 Every sheet is repainted once when the page is shown again (Claude-led, PR 52; B-013, Audit 50)
A canvas handed back blank at 1× pixels without `contextrestored` keeps scale 1, so the frame's scale check can't see
it. A phone most often takes canvases away while the page is hidden, so `visibilitychange` to shown now calls the same
`restored()` as the event: every sheet repainted from memory, the screen resized, the lines restroked. Measured ~22 ms
at 4× CPU, once per return (no frame-time cost). Not chosen: reading pixels back to test for a blank canvas (slow on a
phone, and a paused blank map can look like paper); a repaint on a timer (costs every few seconds for a rare case).

The water's drawing (D-225 to D-227, and new ones) moved word for word to `water-drawing.md` in Build 38 (size cap).

### D-234 The worn land lives in `ui/wornwork.js` (Claude-led, PR 53; D-229, D-232)
`src/main.js` was at 407 of 500 lines. `makeWornWork(terrain, { redraw })` now holds the land as last drawn, the count
of worn lands taken, the queue of blocks to redraw, `take` (the seq and stroke-in-hand guard), `mark` and `move` (one
frame's LAND_REDRAW_BLOCKS). `main.js` keeps `redraw` (it reads the map, the sheets and the view) and the loop's turn.
407 → 400 lines; no change in play (`wornwork.test`, headless, 9 checks). Not chosen: moving `redraw` too (it would
need half of `main.js` passed in); folding it into `ui/shorework.js` (one topic a file).

### D-235 Fire's marks live in `ui/firework.js` (Claude-led, PR 54; D-234, Build 43)
`src/main.js` was at 400 of 500 lines. `makeFireWork(forest, size, { clear, queue, setFire })` now holds `fireMark`,
the marks as last drawn and `take`, the one pass over a new burn map. `main.js` passes `clear(i)` (the drawn tree marks
and a stroke's copy, so a pinch can't bring burned trees back) and the tree queue it shares with grown trees.
400 → 385 lines; no change in play (`firework.test`, headless, 9 checks). Not chosen: moving the tree queue too (grown
trees and a Plant stroke feed it; one topic a file); folding fire into `ui/wornwork.js`.

### D-236 The tree marks live in `ui/treework.js` (Claude-led, PR 59; D-234, D-235)
`src/main.js` was at 388 of 500 lines. `makeTreeWork(forest, size, { onScreen, relines })` now holds `markStep`,
`marksOf`, the marks as last drawn and the queue of blocks: `take` (grown trees, on the worn land's terms), `add`
(fire's marks feed it), `clear`, `planted`, `reset`, `prune` and `move`. `main.js` keeps the loop's turn order.
388 → 377 lines; no change in play (`treework.test`, headless, 14 checks). Not chosen: moving the Plant dab itself
(it repaints the Forest sheet, which `main.js` owns); folding trees into `ui/firework.js` (one topic a file).
