# Meanders: rivers that swing sideways (Design 45)

Status: **Confirmed: option (a), slow meanders: a bend moves about a cell in 25 years** (owner, D-122). Meanders 1
built in PR 64 (`src/sim/meander.js`, D-240; § built below): bends wear and shift, but not yet at that speed.
Meanders 2 built in PR 71 (D-247, § Meanders 2 at the end): near that speed for the first decades, then slower.

## Why
Today rivers only cut down and fill: a river keeps its course for centuries, so the valley floor never changes shape
on its own. Real lowland rivers wander: they eat the outside of each bend and build a beach on the inside, and a loop
that grows too tight is cut off and left as a still pond (an oxbow). That gives pillar 4 (nature pushes back: a wood
on a bank can be undercut) and pillar 3 (decades later the river is somewhere else) on the plain, where little moves now.

## The rule we would build (any option below; only the speed and reach differ)
- Each wearing step (every `EROSION_EVERY` water steps), for each river cell (season flow over `RIVER_FLOW`) on gentle
  ground (slope under `MEANDER_SLOPE`, so mountain streams stay in their cuts): find the bend from its flow
  direction and the next cell's (the eight ways, as Shores 2 does).
- The cell beside it on the **outside** of the bend loses soil: `MEANDER_RATE × flow × bend`, never below its rock
  (`ROCK_WEAR` as for cuts) and never more than the step of land between them. The same amount settles on the
  **inside** cell. Soil is kept exactly, as in all erosion.
- A wood on an undercut cell loses cover as its soil goes (its roots slow the loss, as `FOREST_HOLD` does on slopes).
- An oxbow needs nothing extra: when a loop's neck is cut through, the water takes the short way (it already flows
  downhill) and the old loop holds water as a pond.
- Cost: one pass over river cells (~5 to 8% of the valley), inside the wearing step. Nothing new to save.

## The choice (Q-029, answered (a), D-122)
- **(a, recommended) Slow wander:** a bend moves about one cell in 25 years on the plain; an oxbow in a few centuries
  on most seeds. The valley floor reshapes over a whole 500-year game; a single sitting sees banks creep.
- **(b) Lively:** about one cell in 5 years; bends visibly move in a sitting at 10×, oxbows within a century, and
  bank woods fall in often. More to watch, more loss; plains churn and may never settle.
- **(c) Not yet:** keep rivers as they are until M3's wetlands and beavers are in, since both need a stable channel
  to build on; revisit with the owner after M3.

## Before building (whichever is picked)
- Measure on seeds 1 to 4, 256², 300 years: bend speed (cells moved per century), oxbows formed, share of river
  cells that changed place, land and soil kept exactly, and that rivers never fill the plain (a novice bot too).
- The Change sheet (Build 46, `sheets.md`) is how a player would see it: red on the outer bank, brown on the inner.

## Built: Meanders 1 (PR 64, D-240; Proposed, Claude-led code)
The rule above, with what the measuring showed it needs. Every `MEANDER_EVERY` (9) water steps, after the wear:
- Only a river cell on the river's **edge** (a dry, higher bank beside it) acts. The bend is read between the
  heading `MEANDER_REACH` (3) cells upstream and downstream, each the summed flow of a 3×3 block, so a river 6 to 8
  cells wide reads as one; bend = sin of the turn, under `MEANDER_MIN_BEND` (0.1) none. Steep: the two ends differ by
  `MEANDER_SLOPE` (0.004) a cell or more.
- The bank across from the bend's centre loses `MEANDER_RATE` (0.05) × flow × bend a step, at most `MEANDER_SHARE`
  (0.5) of its height over a pool `MEANDER_POOL` (0.002) below the river bed; soil first, rock at `ROCK_WEAR`;
  roots × (1 − `FOREST_HOLD` × cover), and the wood loses cover in step with its soil (washed away, no deadwood).
- The same land settles on the river cell nearest the inner bank (across the river toward the centre): the beach.
- Cost: 1.2 ms a pass at 256² on this machine (the stream wear 1.1, a water step 1.7), every 9th step: ~5%.

## Measured (PR 64, `tools/meander-run.cjs`: 256², seeds 1 to 4, 300 years, novice and idle, against the same valley with MEANDER_RATE 0)
- Bends do move: by Year 300, 3.4 to 11.6% of the river cells on gentle ground lie off the before-river, by 1.2 to
  1.7 cells on average; 370 to 1000 banks cut right through. But the shift holds at about a cell rather than growing
  (0.4 to 0.6 cells a century): the stream's own wear and the soil wash fill an undercut bank back in (seed 1, 40 years,
  before the pool: cut-through banks lost 1.5 of land to the bends and gained 1.9 back). No new oxbows (equal to the before).
- Soil kept exactly: the bends made or lost 1e-15 of 8 to 23 units moved. Rivers never fill the plain: river cells
  and open water within 0.2 points of the before on every seed and bot.
- Tried first: the bend from one cell to the next (8 ways): on wide sheet rivers it read noise, and moved no river.
  Without the pool (cut only to the bed), rates 0.02 to 1 held near a cell too; with it, 0.05 and 0.2 both hold at
  1.2 to 1.5 cells over 100 years, 0.2 shifting more cells. 0.05 is the gentler pick (Proposed).

## Built: Meanders 2 (PR 71, D-247; Proposed, Claude-led code)
Why Meanders 1 held: measured over 10 years (seed 1, from Year 20) the soil wash put back 1.08 of the 1.07 the bends
cut, sliding the bank above and the bed beside into each cut. Two changes:
- **The scour** (`MEANDER_SCOUR` 1): each pass also lowers the river's outer-edge cell to `MEANDER_POOL` below the
  lowest bed across the river (soil first, rock at `ROCK_WEAR`), onto the same beach. What slumps in is carried over.
- **Harder cuts:** `MEANDER_RATE` 0.05 → 1, `MEANDER_SHARE` 0.5 → 1, `MEANDER_POOL` 0.002 → 0.004.
- Cost: unchanged (2.77 against 2.74 ms a pass at 256², side by side, busy machine). Nothing new to save.

## Measured: Meanders 2 (`tools/meander-run.cjs`, 256², seeds 1 to 4, 300 years, novice and idle, against MEANDER_RATE 0)
- Bend speed (new in the tool: cells the rivers moved onto since Year 20, the fewer of gained and left, beyond the
  before's, over the banks cut in Year 21): 0.4 to 3.7 cells in 25 years by Year 50, −1 to 1 by Year 100 (wet and dry years swing
  it), about 0 after. Bends travel near D-122's speed for the first decades, then settle. By Year 300 the moved river cells lie 2.6
  to 3.5 cells off the before (Meanders 1: 1.2 to 1.7); 10 to 35% of the plain's river cells moved (3 to 12%).
- Oxbows: 0 to 5 a valley (before 0 to 2). Wetland in old channels: more on 5 of 8 runs (up to +186 cells, seed 3
  idle; 452 against 327 seed 1 novice), a little less on 3 (−19 to −24). The novice's bends took 900 to 2200 cells of
  wood cover in 300 years (undercut trees fall in).
- Soil kept: land made or lost under 3e-15 of 100 to 290 moved. Rivers never fill the plain: river cells 0.2 to 1.4
  points fewer than the before (narrower, deeper bends), open water within 0.8 points.
- Tried: pool 0.008 (seed 1 4.2 cells a century by Year 100, rivers 1.2 points fewer on seed 3); rate 2 (little
  more); the scour alone at Meanders 1's rate (barely moved). A first scour measured its bed after the beach's
  deposit and so did nothing on narrow rivers (caught by the ring test before the numbers above).

## Why bends settle (Design 75, scratch probe, 256², seeds 1 to 4, no planting, 150 years)
- Not rock: banks cut down to rock stay 0.2 to 0.4 of cuts every decade. The bends keep cutting as hard (3 to 12
  units a decade on seed 1, swinging with wet years), but 70 to 95% of each decade's cut is back on those cells by
  its end (wash, beaches, other bends), and 11 to 37% of cut cells are cut again the next decade.
- The beds fill: mean river-bed soil doubles (0.013 to 0.025) on all 4 seeds, so the river rides level with its
  banks: gentle bend edges with no higher outer bank to cut rise from 0.91 to 0.96. Nothing ever takes bed soil out.
- Build 76 fixes it (D-249); a flood that scours the beds is the other way, `links.md` Links 2 (Q-042).
