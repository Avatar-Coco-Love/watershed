# Salmon: a run up the river from the mouth (spec, Design 65; Salmon 1 built in Build 68)

Status: **Confirmed:** salmon come on their own when the land is ready, and the player can invite them when it is
close (owner, D-123); the pitch says "open salmon runs" (D-100). Everything else is **Proposed**: rule and numbers
(Shared) use the recommended options of Q-036, Q-037 and Q-040 until answered; look and code are Claude-led (D-241, D-244). No
names or story; "salmon", "run" and "mouth" are plain words for what the map shows.

## Why
A salmon run is the valley's report card: fish need water that reaches the sea, clean gravel (little silt, so held
slopes upstream), cool shaded streams (woods on the banks) and pools to grow in (beaver ponds, wetlands). Every
system already built feeds it (pillar 1), and a bare, eroding valley has none (pillar 3: plant now, fish in decades).
Salmon come after beavers (D-112), so the ponds are there to help them.

## Measured before writing (256², seeds 1 to 4, 30 to 60 years, scratch rules below)
- **Water that reaches the mouth** (the open bottom edge, `OPEN_EDGES`): following each river cell down its water
  surface (steepest of 8 ways), seed 1 sends 59% of its river cells to the mouth; seeds 2, 3 and 4 only 1, 9 and 0%.
  The rest (41 to 97%) ends in a lake with no outlet, whose water leaves by drying. Waterfalls are not the block: a
  climb limit from 0.005 to none changes the reach by 1 to 9 points.
- **Gravel** (a reached stream cell with wood within 4 cells summing 6+, under 1e-4 silt laid that year, soil under
  0.02): idle none (no shade); novice seed 1 550 to 1540 cells, seeds 2 to 4 0 to 75.
- So on most valleys the run is closed until the player opens a way from a lake to the mouth (Q-037).

## The rule (Salmon 1)
- **The way up:** once a year (autumn), from the mouth's water cells upstream through cells whose water runs down to
  the mouth, climbing no single step of water surface over `SALMON_LEAP` (0.02). The reached cells are the run's water.
- **Gravel:** a reached stream cell (flow `RIVER_FLOW` to `BEAVER_FLOW` × it) with silt laid this year under
  `SALMON_SILT` (1e-4), soil under `SALMON_SOIL` (0.02: the bed is stones) and shade: wood within `SALMON_SHADE` (4)
  cells summing 6 or more. Counted, not stored.
- **The run:** one number a year, the fish that come up (a count, not animals on the map). Spawners = the run, at most
  `SALMON_PER_CELL` (4) per gravel cell; their young come back `SALMON_RETURN` (4) years later: run(y + 4) =
  spawners(y) × `SALMON_GROW` (3) × (1 − `SALMON_FLOOD` (0.5) in a wet year: floods scour the eggs). The gravel sets
  the most a valley holds; the 4-year echo makes good and bad years show again.
- **Coming on their own:** a valley with gravel and no run gets `SALMON_STRAY` (20) fish a year with chance 0.2 (a
  seeded draw with its own salt): a run starts within a few years of the gravel being there.
- **Dams (Q-036 a):** salmon leap a beaver dam; a beaver pond or wetland on the run counts as `SALMON_POND` (2) gravel
  cells each, for the young that grow there. Silt that buries gravel and bare banks that warm it shrink the run
  through the gravel count: no extra rule.

## Look (Claude-led, within D-101)
- In autumn, on the gravel cells only, small upstream-pointing chevrons in the survey's red ink, one per gravel cell
  up to a share set by the run (a run filling its gravel draws them all); none in other seasons. On every sheet.
- The first run: a one-season plate in the hint's place, "Salmon are running up the river" (as the beavers' note).
- The number itself shows on the Water sheet's key line in autumn ("salmon: 120"), so no hidden number decides
  anything (pillar 2). A Life sheet can come later.

## Saved
`salmon`: the last `SALMON_RETURN` years' spawners (4 numbers) with the trees (D-238's path). `SAVE_FORMAT` 8 → 9 (8 is Beavers 2's invite),
upgrade to no run, plus a test. Nothing per cell: the way and the gravel are worked out each autumn.

## Built (Salmon 1, Build 68, D-244)
- `src/sim/salmon.js`, at the start of each autumn. The way climbs 4 ways (as the pipes) to water (open, river or
  wetland) standing no lower than here (less 1e-4) and at most `SALMON_LEAP` higher; `BEAVER_DAM` more at a dam. Silt
  "this year" is `soil.siltYear` (zeroed at each year's end). Ponds: each colony whose dam is on the way and each
  wetland patch on it, counted only where there is gravel (spawning needs gravel). The flood halves the young when the
  spring after spawning is a wet year's. Saved as 5 numbers (4 years' spawners, this year's run).
- Chevrons: one per 16 px square on screen, the square root of the run's share of its gravel of them, at least 6;
  8 px, red with a pale edge. Cleared at the start of winter. The Water key's note ends "· salmon: N" in autumn.
- **Measured** (`tools/salmon-run.cjs`, 256², seeds 1 to 8, 200 years): reach of river cells 0 to 76% (seeds 2, 4,
  5: 0 to 1%: Q-037). Idle: no gravel, no run. Novice and streamside: first run Year 6 to 24 (seed 5 novice 44;
  streamside never), settles by Year 40 to 50 at 200 to 24,000 fish by seed; wet years' mud empties a year-class and
  the empty autumn echoes every 4 years (1 to 35 empty autumns: Q-040). Cost 0.3 to 1.5 ms an autumn. Browser
  390×844, No. 1, woods along the lower streams in Year 8: first run Year 13 (20 fish), note and 6 chevrons shown.
  Not yet: a valley opened by hand (Salmon 2's measure, with the ring).

## Tests (Salmon 1)
No run without gravel or without a way to the mouth; a step over `SALMON_LEAP` stops the way; silt or no shade
removes gravel; the run returns 4 years later and a wet year halves it; strays start a run; the same seed gives
the same run; save round-trip and the 8 → 9 upgrade; chevrons in autumn only (`tests/salmon.test.cjs`, 39).

## Salmon 2 (after Salmon 1)
- **Invite (D-123; Q-035's tool):** when the way reaches within a few cells of gravel, or gravel waits above a step
  just over the leap, a dotted ring there; an invite starts the run the next autumn (strays at once).
- **Feeding the land (Proposed):** spawned-out fish feed the banks: soil a little deeper and woods a little faster
  within 2 cells of gravel (real streams' forests grow on salmon), so a run pays back pillar 1.
- **Measure:** the run on seeds 1 to 8 with and without beavers; that a fire or a bare slope upstream shows in the run.

## Not chosen (D-241)
Fish as moving dots each frame (cost on a phone for no more reading of the land); a run per stream (one valley-wide
number reads plainly and the gravel already says where); salmon from any lake (Q-037 b, open to the owner).
