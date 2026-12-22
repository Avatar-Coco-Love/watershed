# Forest: trees the player plants, that hold the soil and spread, age and die

Status: **Proposed** (Design 15). Forest 1 built (PR 17, D-214); Forest 2 built (PR 18, D-215). Open choices: Q-018 (how planting
works), Q-019 (how fast forests grow, spread and die); the recommended options stand in as placeholders in `config.js`.
Code: `src/sim/forest.js` (pure), run in the Worker with the soil; tree marks and the Plant ring `src/render/forest.js`.

## What the player sees (the goal)
Forests are M2's answer to the soil sheet's grey creep (soil.md): the first tool that is life, not land. You plant on a
bare slope; over the years the woodland marks thicken, and on the Soil sheet the grey stops spreading there while the
slope beside it keeps losing. Decades later the stand creeps onto the soil around it, grows old, and its dead trees
feed the soil. Pillar 3 (slow cause, visible effect) in one tool.

## § state (per cell)
- `cover` 0 (none) to 1 (closed canopy). `age` of the stand in years (a cover-weighted average when stands mix).
- `dead`: deadwood on the ground, in soil-depth units, waiting to rot into soil.
- A new valley has no trees (Q-016 a: whole and bare). Saved as `SAVE_FORMAT` 4 (cover and age to the nearest year as 8 bits each, dead as
  16 bits √): about +350 KB on a 256² save (measured; ~875 KB in all). A format-3 save upgrades with no trees.

## § planting (Forest 1; Q-018 a placeholder)
- A third land tool, **Plant** (key P). Build 113 (D-294): the ring fills at once with full saplings (`FOREST_SAPLING`,
  0.15) right to its edge; its smallest size is one cell, one tree. New growth is age 0 (a cover-weighted mix where
  trees stood). Free and unlimited. Every map square with trees shows a mark, bigger as the cover grows.
- **Clear** (Build 114, D-296): Plant's second button takes every tree in the ring away, with no deadwood. Choosing Plant starts on Planting.
- Saplings take only on soil (depth ≥ `SOIL_BARE`) and not under open water; on rock or in a lake the brush does nothing
  there (the ring shows it: a dashed edge where nothing will take). Raise and Lower never clear trees; land lowered
  under water drowns them in time (below).

## § growth, roots and shade (Forest 1)
- Measured (Design 15, seed 1, years 1 to 6): ~70% of the land reads dry (moisture < 0.2); only rivers, lakes and their
  edges are damp. So growth must not need wet ground, or forests could only line the rivers.
- **Grow:** once a season, `cover += FOREST_GROW × cover × (1 − cover) × fit`, where `fit` = (0.5 + 0.5 × moisture) ×
  min(1, soil / `SOIL_DEEP`): thin, dry soil grows half as fast. With Q-019 a a sapling closes its canopy in ~30 years
  on deep soil (`FOREST_GROW` 0.055: 0.9 in 30 years measured, 59 on thin soil). `age` adds one a year.
- **Roots hold soil:** the rain wash out of a cell (soil.md § the rule) is × (1 − `FOREST_HOLD` × cover); `FOREST_HOLD`
  0.9, so a closed canopy loses a tenth of a bare slope's soil. Rivers still cut wooded banks (erosion is unchanged).
- **Shade keeps moisture:** moisture eases toward max(wetness of the water, `FOREST_SHADE` × cover) instead of the
  water alone; `FOREST_SHADE` 0.4, so a forest floor stays damp through a dry summer (and grows a little faster).
- **Drowning:** a cell under open water (depth ≥ `SOIL_WET_DEPTH` × 4) loses `FOREST_DROWN` (a quarter) of its cover a
  season: a flooded wood thins within a few years and leaves deadwood (pillar 4).

## § spread, age and death (Forest 2)
- **Spread:** once a year a cell with cover ≥ `FOREST_SEED_COVER` (0.25; 0.6 measured a cell in ~20 years) seeds each of its 4 neighbours that has soil and no water, with
  chance `FOREST_SPREAD` × its cover (a seeded draw from (seed, year, cell), own salt): a seeded neighbour gets cover
  `FOREST_SAPLING` if it had less. Q-019 a: a wood's edge moves about one cell in 10 years onto good ground.
- **Age and death:** past `FOREST_OLD` (120 years) a stand loses on average `FOREST_DIE` × age / `FOREST_OLD` of its
  cover a year, as falls of `FOREST_FALL` (half) by a seeded draw; what falls becomes `dead` (cover × `FOREST_WOOD`) and
  young trees take the gap (age × 0.5), so an old wood renews itself in patches rather than all at once (D-215).
- **Deadwood feeds the soil:** each year a share `FOREST_ROT` (1/20) of `dead` becomes soil depth (a wood adds about a
  third of `SOIL_DEEP` a century) on that cell (land
  height rises with it, as soil does). Later: deadwood is what fire burns (Wildfire, roadmap).
- **Drought (Links 3, D-257):** as the summer of a second dry year in a row starts, young stands (under
  `DROUGHT_YOUNG`, 30 years) on dry ground die in patches; they stand dead (`DROUGHT_SNAG` × the deadwood) and burn
  or rot. Spec: `drought.md` § a long drought.

## § drawing (Claude-led look, within D-101)
- **Map:** woodland as on a survey sheet: small tree marks (a short stem and a round head, ink green-grey) scattered
  on a fixed pattern (spots on a grid ~7 px apart on screen, a power-of-two number of cells, each kept by its own
  fixed draw against the cover), more marks the higher the cover; none below 0.1. Drawn above the contour bands, under
  the water; marks are vector at screen size like the contours, redrawn by block when cover changes a step
  (a block whose marks come out the same is passed over; a long queue relines 2×2 blocks at once, D-253).
- **Forest sheet** (Forest 2; button "Forest", key F; one sheet at a time with Water and Soil): the land fades to pale
  paper; cover in three greens (young < `FOREST_YOUNG` 30 years, grown, old ≥ `FOREST_OLD`), deadwood as brown
  hatching (every third diagonal, from `FOREST_DEAD_SHOW`), bare rock grey, water blue; tree marks stay on top.

## § the Worker, cost, tests
- The Worker owns the forest with the soil; once a season its reply carries cover, age and dead. A Plant stroke is sent
  like a land stroke (`{ type: 'plant' }`), so no stroke ever waits on the Worker. All of it runs once a season or once
  a year: target < 0.5 ms a season unthrottled; `npm run perf` times it. A year on a wooded 256² takes ~1.0 ms
  (Build 24, D-220: only cells with trees or deadwood age and rot); `node tools/forest-time.cjs` times it.
- Tests (`tests/forest.test.cjs`): planting takes on soil, not on rock or water; growth is logistic and slower on thin,
  dry soil; a wooded slope keeps more soil than a bare one over 30 years (seeds 1 to 3); shade keeps moisture; a lake
  drowns trees into deadwood; spread is the same for any batching and for the same seed; old stands thin and leave
  deadwood that becomes soil, kept exactly; the save round-trips and a format-3 save loads bare; a novice bot that
  plants at random keeps the valley sound; in the browser: Plant button and P, cover survives a reload.
  `tests/forest3.test.cjs`: the fast year leaves a wooded valley bit for bit as the plain one (`tests/forest-plain.cjs`).

## § slices
1. **Forest 1** (one Build): Plant tool, growth, roots hold soil, shade keeps moisture, drowning, the map's tree
   marks, `SAVE_FORMAT` 4. Playable end to end: plant a slope, watch the grey stop at its edge on the Soil sheet.
2. **Forest 2** (one Build): spread, age, death, deadwood into soil, the Forest sheet.
