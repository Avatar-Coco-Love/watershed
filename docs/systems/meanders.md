# Meanders: rivers that swing sideways (Design 45)

Status: **Confirmed: option (a), slow meanders: a bend moves about a cell in 25 years** (owner, D-122). Meanders 1
built in PR 64 (`src/sim/meander.js`, D-240; § built below): bends wear and shift, but not yet at that speed.
Meanders 2 built in PR 71 (D-247, § Meanders 2 at the end): near that speed for the first decades, then slower.
Build 76 (D-250) tried two fixes for the slowing; neither kept bends travelling, both stay off (§ Build 76 at the end).
Build 83 (D-261) retried both on the flood-scoured beds: still no gain, both stay off (§ Build 83).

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

The choice (Q-029, answered (a), D-122) and "Before building": `archive/meanders-design45.md` (Build 76).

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

Measured, Meanders 1 (PR 64): `archive/meanders-design45.md` (moved in Build 76).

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

Why bends settle (Design 75 probe, D-249): `archive/meanders-design45.md` (moved in Build 83).

## Build 76: two tries, both off (D-250; `tools/meander-run.cjs`, 256², seeds 1 to 4, 300 years, novice and idle)
New in the tool: bend speed after Year 100 (moved since Year 100, over the Year-21 banks), river-bed soil, gravel cells.
- As built: 0.5+ cells in 25 years over Years 100 to 300 on 2 of 8 runs (−0.36 to 0.89).
- `MEANDER_BEACH` 1 (a beach stops `MEANDER_POOL` under its inner bank, the rest carried `MEANDER_REACH` cells down):
  0 of 8 (−0.11 to 0.44; better at Year 200 on 5 of 8); beds unchanged; rivers within 1.5 points.
- Plus `MEANDER_ALONG` 1 (the scour reads the bed up and down the river too): 2 of 8, rivers 2.8 points narrower
  (seed 4 novice), 300 to 1000 fewer gravel cells on 3 of 4 novice runs.
- Why: the before-valley's beds (no bends at all) fill as much (0.024 to 0.036 at Year 300 against 0.025 to 0.039):
  the wash fills every bed, and bends cannot carry it away. A flood that scours the beds (Q-042 b) is the way left.

## Links 2: floods scour the beds (D-255, Build 79; same tool and runs, against 0.3.78)
- Bed soil at Year 300 0.007 to 0.016 (was 0.025 to 0.038). Bend speed Years 100 to 300: mean 0.31 cells in 25 years
  (was 0.07), 0.5+ on 2 of 8 (was 1), still under D-122's ~1; by Year 200 about as before (0.47 against 0.59).

## Build 83: the two switches again, on scoured beds (D-261; same tool and runs, against 0.3.82)
Bend speed Years 100 to 300 (cells in 25 years), 0.5+ runs of 8, rivers against the before-valley:
- As built: −0.23 to 1.11, mean 0.40, 3 of 8; rivers 0.3 to 2.0 points fewer; bed soil 0.007 to 0.018.
- `MEANDER_BEACH` 1: −0.71 to 1.08, mean 0.26, 1 of 8; beds a little lower on 7 of 8; rivers within 0.6 of as built.
- Plus `MEANDER_ALONG` 1: −0.60 to 0.98, mean 0.30, 3 of 8; rivers up to 0.8 points narrower than as built; gravel
  cells 15 to 340 fewer on 3 of 4 novice runs. Neither reaches D-249's 6 of 8; soil kept (under 5e-15) in all.
