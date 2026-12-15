# Links 1 and 2 as built (moved word for word from `systems/links.md` in Build 81)

- **Links 1, woods soak the rain (A):** under cover, a share `FOREST_SOAK` of each step's rain goes into the soil's
  moisture and comes out over a season as a trickle to the lowest neighbour (built: back onto the cell itself, D-254). Seen: a wooded catchment's stream runs
  steadier (smaller spring flood, longer summer flow) on the Water sheet. Measure first: the spring peak and the
  late-summer flow of one stream, wooded against bare, seeds 1 to 4. Save shape unchanged. **Built 78; measured**
  (`tools/soak-run.cjs`, 128², 60 years, one headwater stream, valley wooded end to end against bare): wet-spring peak
  ×0.91, dry late summer ×1.13 (at 0.5 soaked: ×0.96, ×1.08; two seasons: ×0.90, ×1.15). In ordinary years ×0.98
  and ×1.01: the lakes above even the swing out already.
- **Links 2, floods scour the beds (B):** in a wet year, river cells over `BEAVER_FLOW` × `RIVER_FLOW` lose a share of
  their bed soil downstream (kept exactly, the mouth takes the rest). Seen: the bends move again after a big flood;
  gravel comes back after a flood washes it. Measure: bed soil, gravel cells and bend speed by Year 300. **Built 79;
  measured** (`meander-run.cjs`, 256², seeds 1 to 4, 300 years, novice and idle, against 0.3.78): bed soil 0.025 to
  0.038 → 0.007 to 0.016; novice gravel cells +41 to +100%; bend speed Years 100 to 300 mean 0.07 → 0.31 cells in 25
  years (0.5+ on 2 of 8, was 1); rivers 0.6 to 3.5 points fewer cells (deeper channels). Every river scours
  (`SCOUR_FLOW` 1): at `BEAVER_FLOW` no cell ran fast enough.
