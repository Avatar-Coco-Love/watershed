# Decisions: a frame on the screen while the view moves

How a pinch, pan or zoom reaches the screen within the frame budget. Split from `drawing.md` in Build 61 (that file
neared its cap); D-207 (`tech.md`) and D-204, D-218, D-219 (`drawing.md`) stand. New ones here (D-2xx numbers),
and the tree marks' queue at 10× (D-253). The wheel and a mouse pan glide too (D-274).

### D-274 The wheel and a mouse pan glide like the pinch (Claude-led, PR 94; extends D-237)
`ui/input.js` keeps a set of what is moving the view: two fingers, a middle-button (or Alt) pan, the wheel. The
frame's § glide starts with the first and ends with the last, so a wheel during a pinch keeps one glide. A wheel has
no lift: it ends `WHEEL_REST_MS` (150, the lines' settle) after the last notch, and the frame is drawn sharp.
Measured (`npm run perf` "wheel and mouse pan", 4×, 390×844 at 2×, 3 runs, medians): 42.2 → 59.0 fps, gap p95 42.6
→ 19.5 ms, work p95 11.4 → 6.7 ms. Not chosen: the + / − / 0 keys (one jump and one draw each; nothing to glide);
a longer wheel rest (a trackpad's lines stay soft longer); scaling the lines only, as before Build 61 (the sheet's
2× copy is most of the cost, D-237).

### D-253 Tree marks: blocks whose marks show as they are are passed over; a long queue relines 2×2 (Claude-led, PR 77)
A grown valley at 10× queues nearly every wooded block each season (a cell crossed `FOREST_MARK_STEP`), but most
blocks' marks come out the same. `ui/treework.js` now keeps, per block, a key of the marks last stroked there
(`render/forest.js` marksKey; forgotten when anything else strokes the block, all of them on a whole stroke) and
passes over blocks queued for the trees alone whose key is unchanged, for up to `TREE_CHECK_MS` (1) a frame. With
`TREE_JOIN_QUEUE` (32) or more queued, the blocks beside the head within `TREE_JOIN` (2) blocks a side that need it
are relined with it in one box. Measured (`npm run perf`, 4×, a valley wooded end to end growing 1/120 a season): a
block waits ~9.9 → ~2.8 s; work p95 there 14.8 → 14.5 ms (noise ±2). Not chosen: 3×3 joins (wait 1.3 s, but work
p95 19.3 ms); joins alone (work p95 11 → 17 ms with every block changed); relining several blocks far apart (one
wide box between them).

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

### D-320 Lines left thin by a held brush take every fourth free frame (Claude, Build 139; B-035, extends D-218)
D-218's drafts were stroked sharp only when no land, trees or shores waited: never, in a grown wood at 10×. `ui/thinwork.js` now keeps the blocks last
stroked as drafts, whoever drew them, and drops one when any full-width stroke covers it whole. Every `THIN_TURN_EVERY` (4) free frames is theirs, the
block nearest the brush first, with thin ones beside it (2 × 2 at most); none while a brush is held or the view moves. All sharp 2 to 3 s
after a lift at 4× throttle, for 1 to 2 ms more work p95 in those seconds. Not chosen: all at once on the lift (100 ms on a slow phone, D-218);
keeping the one-shot list (a second stroke lost the first's; it redrew blocks the trees had already put right); full-width trees under a held brush (B-001).
