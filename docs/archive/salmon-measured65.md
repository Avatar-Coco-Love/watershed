# Salmon, measured before writing (Design 65; moved word for word from systems/salmon.md, Build 114)

## Measured before writing (256², seeds 1 to 4, 30 to 60 years, scratch rules below)
- **Water that reaches the mouth** (the open bottom edge, `OPEN_EDGES`): following each river cell down its water
  surface (steepest of 8 ways), seed 1 sends 59% of its river cells to the mouth; seeds 2, 3 and 4 only 1, 9 and 0%.
  The rest (41 to 97%) ends in a lake with no outlet, whose water leaves by drying. Waterfalls are not the block: a
  climb limit from 0.005 to none changes the reach by 1 to 9 points.
- **Gravel** (a reached stream cell with wood within 4 cells summing 6+, under 1e-4 silt laid that year, soil under
  0.02): idle none (no shade); novice seed 1 550 to 1540 cells, seeds 2 to 4 0 to 75.
- So on most valleys the run is closed until the player opens a way from a lake to the mouth (Q-037).

