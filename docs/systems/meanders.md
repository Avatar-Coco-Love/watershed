# Meanders: rivers that swing sideways (options, Design 45)

Status: **Open** (Shared: mechanics and balance). The choice is Q-029 in `QUESTIONS-SIM.md`; nothing is built until
the owner picks or says "build on the recommendation". Roadmap: "rivers swing sideways" (M1's after-Learn line, and
D-112's option c). Code would sit in `src/sim/erosion.js` beside the stream-power rule (`erosion.md`).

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

## The choice (Q-029)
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
