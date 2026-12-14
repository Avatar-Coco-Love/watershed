# Meanders: rivers that swing sideways (Design 45)

Status: **Confirmed: option (a), slow meanders: a bend moves about a cell in 25 years** (owner, D-122). Meanders 1
built in PR 64 (`src/sim/meander.js`, D-240; § built below): bends wear and shift, but not yet at that speed.
Meanders 2 aims at it (roadmap).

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
