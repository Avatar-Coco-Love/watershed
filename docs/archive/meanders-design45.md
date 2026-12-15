# Meanders: Design 45 sections and Meanders 1 measured (moved word for word from `systems/meanders.md` in Build 76)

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

<!-- Moved word for word from `systems/meanders.md` in Build 83. -->
## Why bends settle (Design 75, scratch probe, 256², seeds 1 to 4, no planting, 150 years)
- Not rock: banks cut down to rock stay 0.2 to 0.4 of cuts every decade. The bends keep cutting as hard (3 to 12
  units a decade on seed 1, swinging with wet years), but 70 to 95% of each decade's cut is back on those cells by
  its end (wash, beaches, other bends), and 11 to 37% of cut cells are cut again the next decade.
- The beds fill: mean river-bed soil doubles (0.013 to 0.025) on all 4 seeds, so the river rides level with its
  banks: gentle bend edges with no higher outer bank to cut rise from 0.91 to 0.96. Nothing ever takes bed soil out.
- Build 76 fixes it (D-249); a flood that scours the beds is the other way, `links.md` Links 2 (Q-042).
