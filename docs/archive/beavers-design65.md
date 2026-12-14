# Beavers spec, Design 65's play and measurements (moved word for word from `systems/beavers.md` in PR 66)

## Played first (0.3.64, 390×844, No. 21, 10× to Year 21, no planting)
Marsh tufts gather at the lake heads and where streams meet the flats (1.8% of the valley). Streams are thin, one to
three cells wide, and gentle on the floor. No woods stand anywhere: valleys start bare. The Change sheet shows brown
fans where streams enter lakes, rust speckle on the bare slopes. So a dam's best place is a gentle stream on the floor,
and only the player's woods can make one ready.

## Measured before writing (256², seeds 1 to 4, 60 years, scratch rule below, end of each decade)
- **idle** (plants nothing): no ready site ever, on any seed. Beavers need the player's woods.
- **novice** (plants at random for 30 years): 13 to 32 ready sites 12+ cells apart at Year 10, 33 to 77 at Year 20,
  51 to 112 at Year 60; another 86 to 604 stream cells "close". So a cap and a slow arrival are needed (Q-034).
- Rivers here are small: the median river cell carries 1.3 to 1.6× `RIVER_FLOW`, the 90th percentile 1.9 to 3×.

## Before building Beavers 1 (`tools/beaver-run.cjs`, 256², seeds 1 to 4, 100 years, novice and idle)
- The year of the first colony (aim: 5 to 15 years after a stream's wood is ready); colonies by decade.
- Each dam's pond: cells under open water behind it (aim 8 to 40); wetland within 6 cells of a dam 10 years on,
  against the same valley with `BEAVER_MAX` 0 under the same weather (aim: more, by a ring); dry-summer river cells
  below a dam (should rise, the sponge); a wet year's peak flow below it (should fall).
- Land: `forest.built` tallied and every other move still exact; rivers never fill the plain; bends near a dam.
- Cost: under 0.5 ms a year at 256². The arrival, dam and look tested on a 64² valley (below).
