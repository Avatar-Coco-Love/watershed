# News shows you where: fire and salmon point, as beavers do (built, Build 136; D-319)

Status: **built** (PR 136). Claude-led (UI, look, wording). No new story, no rule of the valley changes, no save change.
Code: `src/ui/points.js` (the marks), `src/ui/firework.js` (a new fire's spots, the plate's "Fire"); `tests/news.test.cjs`.

## Why
Beaver news marks its spot with a pulsing ring, or an arrow at the screen's edge (`beaver-look.md` § Built). Fire and salmon news do not.
**Measured in Design 135:** a fire is almost impossible to see at 10×. On No. 4 (390×844, a light planter, Year 23) the plate said "Fire" for
0.12 s, and the fire was one orange dot about 3 px wide. Over 8 valleys (seeds 1 to 8, 60 years, the novice's planting) there were 0 to 11 fire years a
valley (38 in all), each 0.2 to 2 seasons long (0.2 to 2 s at 10×), lit as 1 to 8 single cells apart, at most 44 cells burning at once. On No. 4 the "dry year" line was up when
the fire lit, so the fire's own first-time line never came: fire gives way to the 2-year gap, and is out by then.
A mock-up with today's ring on the burning cell reads at once (seen at 390×844).

## What the player sees
- **Fire:** where lightning lights a wood, an ember-coloured ring pulses on the spot (`FIRE_EMBER`); off screen, an arrow at the edge with a small flame.
  It outlasts the fire: `POINT_SECONDS` (10 real seconds), so at 10× you still see where to look for the stumps.
- **Salmon:** with "Salmon are running up the river" and "Salmon are back in the river", a ring in the salmon's red pulses on their gravel;
  off screen, an arrow with a small fish.
- Beavers as now. The view never moves by itself.

## Rules
1. **Which cells are a new fire.** In `fireWork.take(now)`: a cell that is 1 or 2 now and was neither before. 2 counts too: a small fire can light and go out between
   two replies from the Worker. Only the first reply of a fire year marks (the fire spreading is not news). A valley opened with a cell at 1 has had its news for that year.
   As built: a fire is new when no cell was 1 or 2 before (a scar turns 3 with the year), so nothing keeps the year.
2. **How many rings.** The new cells in groups 24 cells apart; the 3 biggest groups at most (a tie: the lower cell), the ring on the group's first cell.
3. **Words.** Later fires bring no words (a line each fire nags: up to 11 in 60 years). The first fire ever keeps its first-time line, and now gets it:
   the fire line is free of `FIRST_GAP_YEARS`, and counts as there to be seen while a fire's mark is up, not only while it burns. It still waits for any note or reply that is up.
4. **The clock plate** keeps "Fire" while a fire's mark is up, within its dry year (its place is inside the dry year's line). As built: not into a second dry year in a row.
5. **Salmon's spot:** the gravel cell nearest the mean of `forest.gravel` (pairs: cell, way), read in `ran()`; no gravel, no mark. "Salmon feed the banks" gets none (the same place).
6. Marks stand still with reduced motion, run in real time, also while paused, and go on every sheet, as the beavers' do. A mark takes no taps.
**Where:** `ui/swim.js` `news(cell, which)` gets a kind (its colour and badge). The marks half may move out to `ui/points.js`: `swim.js` then keeps the beavers.
`main.js` is at 359 of 360 lines: wiring on the lines there already, or move a block out first. Badges by the map's own drawing (`render/forest.js`, `render/salmon.js`), as the signs are.
**Testing it needs:** `npm test`, one screenshot of each at 390×844, `npm run touch`; **no sweep** (the simulation is untouched). A new `news.test`: a cell that goes 0 → 1, and one 0 → 2,
marks once; the next reply of the same year does not; 5 groups give 3 rings; a save opened mid-fire marks nothing; the fire line comes 5 s after a dry line; off screen gives
the arrow; the ring stays when the fire is out; the first run marks a gravel cell. It must fail on 0.3.136.

**Side by side (B-036, Audit 140):** marks of two kinds off the screen the same way stand `POINT_APART` 52 px apart along the edge; two of one kind may share a spot.

## Not chosen
Moving the view to the fire (the view is the player's, D-317); slowing or pausing the clock at a fire (mechanics, Shared); bigger flames at the
widest view (the marks are to scale, and the fire is gone before the eye finds it); a ring on the red-circle note (it is a ring already).
