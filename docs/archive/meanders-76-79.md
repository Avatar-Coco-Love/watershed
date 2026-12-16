# Meanders: Build 76 and Links 2 measurements (moved word for word from systems/meanders.md in Build 93)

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
