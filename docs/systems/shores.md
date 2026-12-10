# Shores and rivers as lines: spec (Design 35)

Status: **Proposed**, Claude-led (visual details and code, within D-101's living survey map). Closes the Debt line
"water is drawn one pixel per cell, scaled up". Two slices: Shores 1 (Build 37), Shores 2 (Build 38; renumbered in PR 36).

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

## How (Shores 1)
- **Tracing:** marching squares on the shown water depth at one level, `WATER_SHOW`, with the crossing placed by the
  depth on each side (smooth lines, not cell steps). The contour tracer (`render/contours.js`) gains a level and a
  field, so both share one tracer; shore segments are cached in the same 16-cell chunks.
- **When:** the water repaint already knows its changed box (`changedBox`, D-225); only chunks under that box are
  forgotten and retraced, a few per frame (like the worn blocks), never in a frame with a band or a save slice.
- **Drawing:** stroked into the contour layer after the contours, `SHORE_LINE` { colour, width } in `config.js`;
  while the view moves the layer is scaled like the contours and re-stroked sharp when it rests.
- **Measured (Design 35, Node, 256², Year 7 in spring):** a whole-valley retrace of a threshold field is 2.3 ms
  (valley No. 3, 5.6% open water, ~1,650 segments) to 4.1 ms (No. 14, 2.5%, ~960 segments) unthrottled: about 10 to
  16 ms at 4× throttle, so retracing everything each repaint is out (budget 8 ms of our work a frame). A repaint's
  changed box is usually a few chunks: target under 1 ms of tracing per frame at 4×.

## How (Shores 2)
- A river line follows cells whose season-long flow passes `RIVER_LINE_MIN`, from each cell to its strongest
  downhill neighbour, smoothed (a cell centre to the next, rounded at the joins); width from a little over a hairline
  to `RIVER_LINE_MAX` CSS px, rising with the square root of the flow. Kept in the same chunks; retraced with them.
- Rivers do not move each repaint as lakes do (flow is a season-long mean), so most repaints retrace none.

## Tests (to write with the build; each must fail on 0.2.35)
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

## Later
- A dotted high-water line where spring water stood (an option left from seasons slice 2).
- Rivers that swing sideways (meanders, `erosion.md` § later) will move these lines; nothing extra needed.
