# Decisions: drawing the water (moved word for word from `drawing.md` in Build 38)

How the water, its shores and rivers reach the map within the frame budget. New water-drawing decisions go here (D-2xx numbers).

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

### D-227 Rivers are drawn down their strongest line, retraced only when a width step or a course changes (Claude-led, PR 38; D-110)
Shores 2 (`systems/shores.md`): cells with season-long flow over 0.0009 that are the strongest across their course and
outside a lake's shore, each joined to the strongest such cell ahead, as curves through cell centres; 0.6 to 2.4 CSS
px by the square root of the flow, in six steps; lines of three cells or fewer dropped. Kept in the shore blocks and
queue. Only a width step (held half a step) or a way change queues a retrace; a block whose river alone changed is
relined every fourth shore turn (relining at once cost 35% more copying at 10×). Not chosen: every cell over the flow
line (three parallel lines down a wide river); `RIVER_FLOW` as the line's start (dashed brooks: 0.0015 left gaps);
each cell to its lowest neighbour (the flow's own way is already a season-long mean); retracing at every flow step.

### D-230 The year's high water is traced from a kept highest step, joined into lines (Claude-led, PR 48; D-115, D-226)
`systems/sheets.md`: each cell's highest shore step this year (`render/shores.js` `high`, one byte a cell) is raised in
the shore take, on every sheet, and cleared when a water of a new year (from spring) is taken. Traced with the shore
tracer and opening at the same level, in the shore blocks: a block is marked only when its high step rises near some
high water; while the Water sheet shows it is retraced in the shore queue and turn, else dropped and traced when next
drawn. The pieces are joined end to end into lines (`render/highwater.js`), since a dash pattern starts again with each
line and a piece is under a cell long: unjoined, the dashes read as a solid line. Drawn under the shore line, so where
the water stands at its highest now only the solid shore shows. Perf (3 runs each, 4×, 10× on the Water sheet): work p95
8.3 to 9.0 ms before, 8.3 to 9.0 after: within the noise, so no every-other-turn trace. Not chosen: tracing it on every
sheet (work for a line not drawn); a dash offset from the cell's position (dashes jumped at block edges as segments
turn); clearing on the clock rather than the water taken (the line would vanish before the spring water is drawn).

### D-231 A lone river line under 10 cells is dropped; one ending by water, an edge or a stronger river keeps 4 (Claude-led, PR 49; D-115)
A line's end is found by walking down it up to `RIVER_LINE.alone` (10) cells; if the end has no open water, map edge
or stronger drawn river (higher flow level) within `RIVER_LINE.join` (2) cells, the line needs 10 cells to draw.
`REACH` grows from 6 to 15 so a far change still retraces the block (19% more blocks queued, ~5% more shore time,
headless on Nos. 3, 14, 21). Dropped: 9 to 82 pieces of 1368 to 3042 per valley at Years 5 and 15. Not chosen: no
join ring (460 to 1003 more pieces gone: tributaries that stop a cell short of a wide river's drawn line); `alone` 16
(0 to 30 more); the far reach only where a river cell comes or goes (saved little, two reaches to keep straight).
