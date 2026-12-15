# Drought: dry years and dry spells

Status: **Proposed**, built in PR 27 (v0.2.27) on Q-023 (a). Droughts are in the Confirmed pitch (D-100: "live through droughts,
wildfires and hundred-year floods"); how often and how hard: Q-023 answered (a) (D-256). Build on the
recommended option as one-line placeholders in `config.js`, as wet years were (floods.md).
Code: `isDryYear`, `rainShare`, `evapShare` in `src/sim/weather.js`, read by `weatherOfStep` in `src/sim/water.js`; the
plate line in `src/ui/hud.js` (`#dry`). Tests: `tests/drought.test.cjs`. Measured in Build 27: `LOG.md` PR 27.

## What the player sees (the goal)
Wet years show where the water goes; dry years show what holds it. In a dry year the clock plate says "Dry year" (a
second line, in ochre, where "Wet year" sits). Spring rain is thin and summer rain nearly stops: small streams break
into pools, lakes shrink from their shores, the Soil sheet pales as the ground dries, and young woods grow slowly. Where
a forest stands, its shade keeps the ground damp (forest.md § shade), so on the Soil sheet the woods stay dark while
open slopes pale: pillar 3 made visible. Dry spells can last a few years. Later they are what makes fire (fire.md).

## § when (Q-023 a placeholder)
- Each year is dry or not from the seed and the year alone, so nothing new is saved and every speed sees the same weather.
- A spell starts in a year that is not wet with chance `DRY_START` (0.08, salt 304); each dry year, the next is dry
  too with chance `DRY_ON` (1/3, salt 305). A wet year never is dry and ends a spell. No dry year before Year 4
  (`FLOOD_FIRST_YEAR`), so a new valley's rivers form first. `isDryYear(seed, year)` looks back along the spell
  (a loop, at most a few years: no recursion).
- Measured (Design 25, the rule alone, 200 seeds × 500 years): 9.4% of years dry, about 1 in 11. Seeds 1 to 5 in their
  first century: 5 to 16 dry years; first ones seed 1 → Year 73, 2 → 31, 3 → 12, 4 → 23, 5 → 27. Seed 1's first spell
  comes late; acceptable (wet years too have long gaps), noted for Q-023.

## § what a dry year does (Q-023 a placeholder)
- Rain by season × `DRY_YEAR_RAIN` = spring 0.5, summer 0.2, autumn 0.6, winter 0.8; evaporation × `DRY_YEAR_EVAP`
  (1.3, all seasons). The water sim, soil moisture, wash and erosion need no rule of their own: less water does less.
- Measured (Build 27, seeds 1 to 3, first spell, 128², vs the same years ordinary, last summer): open water −18% (a
  one-year spell) to −51%, river cells −21% to −63%, open-ground moisture about halved, woods' near unchanged (0.4+).
- Forests: growth already slows on dry ground (`fit` = 0.5 + 0.5 × moisture). Build 27 had no die-off; Links 3 adds
  one (below). Q-023 answered (a) (D-256).

## § a long drought (Links 3, Build 81, D-257)
- As the summer of a second dry year in a row starts (`longDrought` in `sim/water.js`), `droughtForest`
  (`sim/forest.js`) kills young stands (under `DROUGHT_YOUNG`, 30 years) on ground drier than `DROUGHT_DRY` (0.2) with
  chance `DROUGHT_KILL` (0.3) × (1 − moisture / 0.2), one draw per 4 × 4 patch (salt 803). They stand dead
  (`DROUGHT_SNAG` × the deadwood: fuel, then soil). Shade spares closed and old woods. Seen: thinner tree marks and
  brown hatched patches on the Forest sheet after a spell. Tests: `tests/thin.test.cjs`. Measured: `links.md` § Links 3.
- The Build's test must show the plate line, and that a spell's last year leaves less water than an ordinary year.

## § the plate (Claude-led wording and look)
- "Dry year" in ochre (the soil sheet's thin-soil tan, darkened to pass 4.5:1 on the plate's paper), the same place and
  size as "Wet year"; never both. Tests as floods.md § tests: at 390 and 320 px it grows down, not wider.

## § cost, save, tests
- One hash per water step and a few on a year's turn: nothing measurable. No save change (`SAVE_FORMAT` stays).
- Tests (`tests/drought.test.cjs`, built): about `DRY_START` / (1 − `DRY_ON`) of years dry over many seeds; none before Year 4;
  never in a wet year; the same for any batching and in the Worker; less rain and more evaporation in a dry spring;
  open water falls through a spell; a wooded cell stays moister than a bare one beside it; the plate line.

## § later
- Q-023 (b, c) options; a dry year that drops the water table (no table yet).
- A drought sheet is not planned: the Soil sheet's moisture already shows it (pillar 2, one fewer button).
