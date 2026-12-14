# Decisions: a frame on the screen while the view moves

How a pinch, pan or zoom reaches the screen within the frame budget. Split from `drawing.md` in Build 61 (that file
neared its cap); D-207 (`tech.md`) and D-204, D-218, D-219 (`drawing.md`) stand. New ones here (D-2xx numbers).

### D-237 Two fingers move the drawn frame by a CSS transform (Claude-led, PR 61; extends D-207)
While two fingers are down (`ui/input.js` calls `pinch(on)`), `render/frame.js` § glide draws nothing: it sets a CSS
`translate() scale()` on the screen canvas that takes the frame as last drawn to the current view, and the browser's
compositor moves it. Behind it, `under`, a copy of the map sheet at one pixel a cell made when the fingers land, is
moved the same way, so land the frame uncovers shows tints without lines, not paper. The canvas now clears round the
map (the page is paper) so that sheet shows there too. A real draw, which clears the transform, comes when the
fingers lift, when they rest `CONTOUR_SETTLE_MS`, or when the canvas was emptied (a resize, the page shown again);
damage from the running valley waits for it. Measured (4×, 390×844 at 2×, 3 runs, medians): pinch 38.7 → 60.0 fps,
gap p95 53.2 → 19.3 ms, work p95 7.2 → 5.6 ms. Not chosen: the contour layer as its own stacked canvas moved by CSS
with the sheet still drawn each frame (the sheet's 2× copy is most of the cost); the wheel and mouse pan too (a PC has
the headroom; Debt if one shows a hitch); a lower-resolution canvas while moving (a blur, and a resize clears it).
Same PR (B-016): a frame whose lines are stroked whole after a scaled frame copies them whole, not just its damaged box.
