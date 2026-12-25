# Shores and rivers as lines: spec (Design 35)

Status: **Proposed**, Claude-led (visual details and code, within D-101's living survey map). Closes the Debt line
"water is drawn one pixel per cell, scaled up". Two slices: Shores 1 (Build 37, **built**, D-226), Shores 2 (Build 38, **built**, D-227).

## Why
At the opening zoom on a phone (1.6×) every lake and river has stepped, blocky edges, while the contours beside them
are smooth ink (seen in Design 35, 390×844, valley No. 14). A survey sheet inks its shorelines; ours should too, and
pinching in should make them sharper, not blockier (pillar 2, read the land).

## What the player sees
- **Shores 1:** every lake and pond gets a thin, smooth shoreline in deep survey blue, drawn at screen resolution like
  the contours (the same width at every zoom). The blue wash stays under it, so nothing about where water is changes:
  only its edge reads clean. Rivers narrower than a cell get no shore line (they are ink already).
- **Shores 2:** rivers are drawn as smooth lines along their course, wider where more water runs (a brook a hairline,
  the main river a firm stroke), tapering where they join. The pixel ink stays under them as a soft bed.
- In winter the shore line stays (the ice is inside it). On the overlay sheets (Water, Soil, Forest) the lines show
  too, since every sheet keeps the water.

## How (Shores 1, as built: `render/shores.js`, D-226)
- **Tracing:** marching squares at one level on the shown water depth, kept as one byte a cell in steps of
  `SHORE_STEP` × `WATER_SHOW` either side of `WATER_SHOW` (open water three times that deep is one step), the crossing
  placed by the steps either side (smooth lines, not cell steps). The contours and shores share one square-tracer
  (`square` in `render/contours.js`). A cell counts as open water only inside a 2×2 block of open water (an opening),
  so a river one cell wide gets no line. Cached in the contours' 16-cell chunks.
- **When:** the water last swept on is taken `SHORE_TAKE_ROWS` rows a frame, in frames free of a band, a save slice
  or a moving view; blocks where a step changed, and that had a shore or have water in or beside them, are queued.
  While blocks wait, a new water is taken at most every `SHORE_TAKE_GAP_MS`. Shores take every other free frame while
  they have work: up to `SHORE_BLOCKS` retraced, and those that changed within `SHORE_JOIN` blocks of the first are
  relined together.
  The water repaint's changed box (as first planned) is not used: a lake's wash barely changes colour while its edge
  moves, so the box missed shores that moved.
- **Drawing:** stroked into the contour layer after the contours, `SHORE_LINE` { color, width } in `config.js`; while
  the view moves the layer is scaled like the contours and re-stroked sharp when it rests. The darker shore pixels
  of the wash are gone: the line inks the edge.
- **Measured (Design 35, Node, 256², Year 7 in spring):** a whole-valley retrace of a threshold field is 2.3 ms
  (valley No. 3, 5.6% open water, ~1,650 segments) to 4.1 ms (No. 14, 2.5%, ~960 segments) unthrottled: about 10 to
  16 ms at 4× throttle, so retracing everything each repaint is out (budget 8 ms of our work a frame).
- **Measured (Build 37, browser, 4× throttle, Year 7 spring):** whole valley 9 to 12 ms (No. 14: 66 blocks with
  shore, 810 segments; No. 3: 97 blocks, 1,369); one block under 1 ms; taking a new water about 2 ms whole, so it is
  taken in four slices. At 10× (unthrottled) the queue holds up to ~200 blocks early in a valley's life (water
  everywhere is changing): the shore trails the wash by a second or two there; at 1× it keeps up.

## How (Shores 2, as built: `render/rivers.js`, D-227)
- **Which cells:** season-long flow over `RIVER_LINE.min` (0.0009, under `RIVER_FLOW`: brooks with no ink get a
  hairline), the strongest across their course (one line down a channel three cells wide, not three), and not inside
  a lake's shore (the 2×2 opening of Shores 1: the river ends at the shore). Each runs to the strongest such cell of
  the three ahead along its flow (fx, fy in eight ways). Lines of three cells or fewer are dropped (they read as dashes).
- **Shape:** a piece per joined pair, the curve from the middle of (upstream, cell) through the cell to the middle of
  (cell, downstream): points joined, rounded at the joins; a point is half the cell's centre, a quarter the cell
  above's and a quarter the one below's (Build 127, `river-lines.md`); a line's ends keep their centre. Width `hair` 0.6 to `max`
  2.4 CSS px at every zoom, by the square root of the flow over `min` (full at `top`), in `widths` steps, one path each;
  drawn before the shores in the contour layer. The river pixel ink stays under as a softer bed (alpha 0.35–0.65).
- **When:** taken with the water (`takeWater`), retraced in the same blocks and queue. Only a change in a cell's width
  step or way queues (`REACH` 6 cells around); the step holds within `hold` of a step, a river until `off` × `min`.
  Flow ebbs and swells within a season: retracing at every flow step doubled the blocks. A block where only a river
  changed waits in `stale` and is relined every `RIVER_RELINE_EVERY` shore turns; stepping stops after
  `SHORE_BUDGET_MS`.
- **Measured (Build 38):** Node, 256², No. 14 Year 7: whole-valley river trace 3.6 ms unthrottled, ~1,100 pieces in 95
  blocks. `npm run perf` (4×, 3 runs, medians), work p95 0.2.37 → 0.2.38: 10× 8.4 → 8.7, water sheet 7.3 → 7.7,
  Worker 7.6 → 7.8, fire 11.9 → 9.7 (noise ±2 here). Relining each river change at once had cost 10× +2 ms (35% more
  copying).

## Tests (`tests/shores.test.cjs` for Shores 1, `tests/rivers.test.cjs` for Shores 2; each fails without its module)
- A round pond in a test field gives one closed shore line within half a cell of the true circle; a dry field gives
  none; a river one cell wide gives no shore line (Shores 1).
- Changing the water in one corner retraces only the chunks under the changed box; the others stay cached.
- The shore is the same traced whole or chunk by chunk (no gaps at chunk edges).
- Browser at 390×844: no errors; a screenshot at the opening zoom shows smooth shores; 10× work p95 within D-225's
  numbers (`npm run perf`, 3 runs, medians), and the same with Shores 2.
- Shores 2: a straight channel gives one line along it; doubling the flow widens it; a dry bed gives none.

## Slices
1. **Build 37, Shores 1:** shore lines on lakes and ponds, chunked, retraced from the changed box.
2. **Build 38, Shores 2:** rivers as lines that widen with flow.
3. **Build 49, Shores 3 (built in PR 49, D-231; `alone` 10, `join` 2):** stray brooks. At Year 10 (No. 21, 390×844) the high flats show short
   squiggles of 4 to 8 cells that start and end on open ground, joined to no river or lake: they read as stray pen
   marks, not water (pillar 2). Rule: a line that joins nothing downstream (no river, lake or map edge within its
   last `REACH` cells) is kept only if it runs at least `RIVER_LINE.alone` cells (start at 10; tune by eye at
   390×844 on Nos. 3, 14, 21 at Years 5 and 15); joined lines keep today's 4-cell floor. Count the pieces dropped per
   valley in the log. Test: a lone 6-cell brook on a flat draws nothing; the same brook running into a lake draws.

## Later
- A dotted high-water line where water stood this year: built in Build 48 (`sheets.md`, Water sheet only).
- Rivers that swing sideways (meanders, `erosion.md` § later) will move these lines; nothing extra needed.
