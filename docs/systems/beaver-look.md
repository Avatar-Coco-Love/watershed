# Beavers you can see (spec for Build 132; D-317)

Status: the look is **Confirmed** by the owner from a mock-up (2026-12-26). Sizes on screen, movement, words and code are Claude-led. The beavers' rules
do not change (`beavers.md`). Until it is built, `beavers.md` § Look says what is drawn.

## § found (0.3.130; the owner's partner saw no beavers anywhere)
8 valleys, 60 years each. Nothing planted: no colony in any. Random planting (the novice bot): a colony in all 8, the first in Years 1 to 11, mostly 7 to 11.
One wood by a stream: all 8, first in Years 7 to 13. So the rules work and nothing there changes. The marks are the fault: the lodge is 6 px and the dam a
2 px bar, neither grows with zoom, and the note lasts about 5 s and does not say where.

## What the player sees
1. **A beaver**, small and brown with a pale outline, seen from the side, swimming slowly in its pond.
2. **A dam like a pile of logs** and **a domed lodge**, both growing with zoom.
3. **News that points to the spot:** when beavers come (and leave), the player can tell where on the map. How is open, Claude-led (a mark that pulses there, an
   arrow at the edge when it is off screen); not by moving the player's view unasked.

## § the drawing (from the approved mock-up; CSS px)
`k` is the CSS px a cell takes; `z` = k ÷ 5, kept between 1.2 and 2.4 (the approved picture is at z = 2.4). `u` is downstream, `p` along the dam, unit vectors as in
`damMarks` (`src/render/forest.js`; p = (−u.y, u.x)); its `lx, ly` is the lodge point just upstream of the dam. Ink: rgb(70, 52, 30). Round line ends.
- **Dam:** two logs along the dam's whole length, 1.5z either side of its middle line, 1.8z thick. Across them n + 1 sticks, z thick, evenly spaced, n = the length
  ÷ 5z, rounded, at least 3. Each runs from 3.5z upstream to 4z downstream and leans: its upstream end moved 2z along p and its downstream end 2z the other way,
  the sign turning at every stick, so they read as a zigzag.
- **Lodge:** a filled half-disc in the ink, radius 5z, flat side down, at the lodge point moved 3z upstream and 15z along p. On it three pale lines (#e9e2cf, 0.7z
  thick) fanning in to the top: for a = −2.5, 0, 2.5, from (a·z, −0.8z) to (0.35a·z, −3.8z), y down the page.
- **Beaver:** at the lodge point moved 5z upstream and 9z along −p. Drawn level whichever way the stream runs, facing right, in units of 1.25z (so 3 px at z = 2.4);
  about 19 units long, 57 px there. x to the nose, y down:
  - body: an ellipse at (0, 0), radii 5 × 2.7; head: at (5.2, −1.2), 2.4 × 2; tail: at (−7.6, 0.4), 3.2 × 1.4, turned 0.1 rad. All #6b4423;
  - under them the same three shapes stroked 1.4 wide in #f4eedd: the pale outline that lifts it off any ground;
  - the flat tail again in #3a2614 (3 × 1.2, same turn), an ear at (4.3, −3), radius 0.8, same brown; the eye white at (5.9, −1.7), radius 0.45;
  - the wake: rgba(50, 90, 120, 0.75), 0.7 thick: (9, 0) to (2, 4.4), and (−9, 3) to (−13, 4).
  Swimming the other way it is mirrored.

## To settle in the build (Claude-led)
- **Is there a pond to swim in?** In the valley photographed there was no clear open water behind the dam, only damp ground and marsh. Count over 8 to 16 valleys how often a
  colony has open drawn water within a few cells of its lodge, then choose where it swims when there is none (in the stream above the dam, among the marsh, or
  resting on the lodge). It never crosses dry land.
- **Frame cost.** It is the first thing on the map that moves by itself. Not through the tree marks' block redraw each frame: over the finished map, or as its own small
  layer. Three colonies at most. Measure at 10×, 4× throttled, before and after.
- **Paused** the beaver holds still. **Reduced motion** (the phone's setting): it is drawn and stays put. Page hidden: nothing runs. The swim's speed is in screen time, the same at 1× and 10×.
- **Far out** (the whole valley on a phone, k about 1.5): z stops at 1.2, so the marks cover about 15 cells; see that they hide no ring, and that two colonies 12 cells
  apart do not lie on each other.
- The brown invite ring once invited shows the lodge's half-disc: keep the two alike. The time-lapse and the share picture draw their own marks: leave them.
- The redraw box round a dam (`treework.js`) must hold the bigger marks. Every sheet shows dam and lodge as now; the beaver too, unless it hides the sheet's reading.

## Testing it needs
`npm test`, screenshots at 390×844 far out and close up, `npm run perf`; no big sweep. Tests: the marks grow with zoom between their limits; the beaver stays on water; paused and
reduced motion hold it still; the news names or marks the right place, on screen and off; a colony that leaves takes its beaver with it.
