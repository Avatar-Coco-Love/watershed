# Fire: lightning in a dry summer, and what a burn leaves

Status: **Proposed** (Design 25). Fire 1 built in PR 28 (0.2.28); Fire 2 in PR 31 (0.2.31). Wildfire is in the Confirmed pitch (D-100). Open: Q-024 (who starts fires,
and can the player act on them), Q-025 (how often and how far they run) in `QUESTIONS-FIRE.md`. Build on the
recommended options as placeholders in `config.js`. Needs dry years first (drought.md, Build 27).
Code: `src/sim/fire.js` (pure, in the Worker with the soil and forest, called from `advanceWater`); marks in `src/render/forest.js`.

## What the player sees (the goal)
Forests are the player's main work, so fire is pillar 4 at its sharpest: in a dry summer a strike of lightning lights
a wood, and a fire front crawls across the map (watchable at 1×, a flicker at 10×). It runs fast through old woods
heavy with deadwood after a dry spell, creeps through young or damp ones, and stops at rivers, lakes, bare rock and
wet ground. It leaves black scars where the trees were; the next wet year washes the soil off the burned slopes (no
new rule: soil.md's wash on bare cells). Then the woods around the scar seed it again. Pillar 5: tense to watch, never
game over: some woods always survive (water and rock break every valley up).

## § state (per cell; `SAVE_FORMAT` 5)
- `burn`: one byte. 0 never burned (or long ago), 1 burning now, 2 to 255 years since it burned + 1 (held at 255).
  Saved like tree ages (8 bits); a format-4 save upgrades with no fires and no scars (test).
- The list of burning cells is rebuilt from `burn` on load, so nothing else is saved.

## § lightning (Fire 1; Q-024 a, Q-025 a placeholders)
- Only in dry years (drought.md), once at the start of summer: `FIRE_STRIKES` (2) strikes at cells drawn from (seed, year,
  strike) with their own salt (901). A strike lights a cell with fuel ≥ `FIRE_LIGHT` (0.3); else nothing happens.
- Fuel = cover + `FIRE_DEAD_FUEL` (0.5) × deadwood / `FOREST_WOOD`, at most 1.5: an old wood that has dropped trees
  burns hotter than a young one.

## § spread and burning (Fire 1)
- A fire step every water step through summer and autumn (60 a year: ~20 s of play at 1×, 2 s at 10×). Each burning
  cell tries its 4 neighbours: a neighbour with fuel lights with chance `FIRE_SPREAD` (1.4) × fuel × (1 − moisture)²,
  drawn from (seed, step, cell), salt 902. Open water, bare rock and soaked ground never light.
- A cell burns for one step, then: cover → 0, deadwood → 0, `FIRE_ASH` (a quarter) of the deadwood's soil worth
  joins the soil (land rises with it, as rot does), `burn` → 2. The soil itself does not burn; what is lost is
  the roots' hold (forest.md § roots), so the rain wash takes over.
- Winter rain puts every fire out: at winter's first step every burning cell burns out. No fire survives a save as
  more than its cells' `burn` = 1 (a reload carries on).
- Fires never wrap the map's edge. The same seed, speed and batching give the same burn (test, as forest spread).

- **Measured (PR 28):** 0.35 gave 1 to 6 cells in a closed wood (its moisture never falls below the 0.4 shade floor).
  20 lights in a closed 55-year wood at 1.0 / 1.2 / 1.4 / 1.6: median 5 / 14 / 38 / 270 cells, largest 80 / 179 / 502 /
  1297. 1.4 meets Q-025 (a); a young wood's fires stay under 30. Ash counts the trees' wood with the deadwood.

## § on the map (Claude-led look, within D-101)
- Burning cells: small ember marks (a short red-orange flame stroke) in place of tree marks, redrawn by block as
  tree marks are; a thin grey smoke wash over the cell, drawn under the contours. The clock plate's second line says
  "Fire" in the ember colour while any cell burns (after "Dry year": "Dry year · Fire").
- Fresh scars (`burn` 2 to 11, under ten years): sparse black stumps (the tree mark's stem without a head). Older scars
  show only through the woods that come back.

## § what a burn leaves (Fire 2)
- **Scars on the Forest sheet** (no new sheet: the bar already wraps on a phone): burned in the last 10 years as charcoal
  hatching across the greens, 10 to 50 years as a fainter hatch (`FIRE_SCAR_FAINT`). A wood's history reads at a glance.
  Built: every third anti-diagonal of cells (deadwood hatches the other way), drawn over deadwood, under fire and water.
- **Regrowth:** a scar under 20 years (`FIRE_RESEED_YEARS`) takes seed from a neighbour at `FIRE_RESEED` (2) × the
  usual spread chance (ash and light: woods return faster than onto bare ground). Q-025 asks if that is too kind.
- **Balance runs** (in the Build, its own tool `tools/fire-run.cjs`): 10 seeds × 300 years with a novice bot that plants
  at random and an idle one: share of woods burned per century, the largest single fire, soil lost on burned slopes.
  Placeholder target (Q-025 a): a fire seldom takes more than a few hundred cells (a hillside), and a century burns
  a quarter to a half of the woods once.
- **Measured (PR 31, 256², 10 seeds × 300 years, `FIRE_RESEED` 2):** novice (5 random one-second plantings each spring
  of years 1 to 30; woods 58 → 73% of the valley): a century burns 3 / 5 / 11% of its woods (centuries 1 / 2 / 3; most
  20%); largest fire median 412 / 1119 / 1379 cells, at most 1727. Idle (one wood across the middle in Year 1; a valley
  with no trees never burns; woods 15 → 22%): 1 / 7 / 12% (most 28%); largest median 115 / 458 / 1024, at most 1626.
  A burned cell loses ~2–3e-4 of soil in the next two years, while wooded cells gain (rot). So fires are rarer and
  bigger than Q-025 (a)'s target once woods have grown old and joined up: queued in Q-025, not retuned (Shared).
- **Measured (Design 35, 256², 2 seeds × 200 years, century 2):** 10 strikes at spread 1.4 burn 25–28% of the woods,
  biggest ~900–970 cells; 10 at 1.2 burn 6–7%, biggest ~280–320. Less spread means less burned: Q-027.

## § cost
- Fire steps run only while a cell burns: a list of burning cells, 4 neighbours each. Target < 0.3 ms a step
  unthrottled with a 300-cell front; `npm run perf` gets a "fire at 10×" scenario.

## § tests (`tests/fire.test.cjs`)
- No fire outside dry years, none in winter; a strike on bare ground does nothing; fire stops at a river, a lake and
  a rock band; a damp wood burns less than a dry one over many seeds; deadwood makes fires bigger; the burn is the
  same for any batching and in the Worker; ash adds soil; a burned slope keeps less soil through a wet year than a
  wooded one; the save round-trips `burn` and a format-4 save loads with none; the plate says "Fire" only while burning.

## § slices
1. **Fire 1** (one Build): lightning, spread, burn, ash, embers and stumps on the map, the plate, `SAVE_FORMAT` 5.
   Playable end to end: plant a wood, pass a dry spell at 10×, watch it burn and stop at the river.
2. **Fire 2** (one Build): scars on the Forest sheet, regrowth on scars, the balance tool and its numbers in this page.
3. **Fire 3** (one Build, ⏳ Q-027): `FIRE_STRIKES` and `FIRE_SPREAD` set to the owner's pick, measured again with
   `tools/fire-run.cjs` at 256² (10 seeds × 300 years) and the numbers above replaced; tests unchanged unless a rule moves.

## § later
- Q-024 (b) a Burn tool for cleared firebreaks and controlled burns; (c) a wet brush that soaks a fire's path.
- Fire and the water table, fire-scarred soil that sheds water, smoke drifting with a wind.
