# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`.

## PR 17 · v0.2.17 · Build: Forest 1, the Plant tool (2026-12-07)
- **What:** `src/sim/forest.js` (cover, age, deadwood; plant dabs; a season's growth and drowning), grown in the Worker
  at each season's end inside `advanceWater`; `stepWash` takes the cover (roots hold soil, shade keeps moisture). Plant
  button and P; plant strokes go to the Worker as dabs (`link.plant`); trees come back once a season. Tree marks and the
  Plant ring (`src/render/forest.js`), stroked into the contour layer, redrawn by block. `SAVE_FORMAT` 4 with a 3 → 4
  upgrade; D-214. Tests: forest (37, new; fail on the old code: no forest module); soil's format check now `>= 3`.
- **Observed:** sapling to 0.9 cover in 29.75 years on deep soil, 59 on thin. 64² valleys over 30 years, planted end to
  end vs bare: bare rock 47.0 → 45.9%, 48.7 → 47.7%, 41.9 → 41.0% (seeds 1 to 3); seed 1 at 256², a 14-cell disk on a
  slope: 6.4% bare unplanted vs 5.7% planted after 30 years. Saplings hold little until grown, and rivers still cut:
  a modest effect at Q-019 a pace. `stepForest` 0.12 ms a season at 256². Perf (container, over budget on the same lines as main): pinch 47.9 →
  43.4 fps with the marks hashing every spot of an empty valley; a cell scan first brought it to 49.4. Save 524 → 874 KB. The tenth button wrapped the
  bar at 568×320 (map 172 px, controls test): a tighter bar under 600 px keeps one row (map 226 px).
- **Bugs:** none shipped (in progress: a plant that approached the sapling cover by a share never reached it; linear now).
- **Claude-led picks (change any with one line):** `PLANT_TAP` 0.5, `PLANT_RATE` 2, `FOREST_GROW` 0.055 (to meet Q-019 a),
  `FOREST_WOOD` 0.004, `FOREST_GONE` 0.01; marks ~7 px apart (`FOREST_MARK_PX`), head 2.3 px, stem 2.6 px, ink
  rgba(62,78,58,.85), density 25% at cover 0.1 to 100% closed, none on open water, marks on every sheet; ring dashed in
  parts over rock or water, a small tree at its centre; Plant ignores right button/Shift; bar gap 6 px, padding 8 px
  under 600 px; growth in every season. Shared placeholders: planting (Q-018 a), pace (Q-019 a).

## PR 18 · v0.2.18 · Build: Forest 2, spread, age and death, the Forest sheet (2026-12-07)
- **What:** `yearForest` in `src/sim/forest.js`, run at each year's end inside `advanceWater`: woods seed their 4
  neighbours (seeded draw per cell, year and side, salt 801), old stands fall in gaps (salt 802) and young trees take
  the gap (age mixed down), deadwood rots into soil and land height. The Forest sheet (`renderForestSheet`, button and
  F): three greens by age, deadwood hatched, rock grey, water blue; planting repaints it at once, even paused. D-215.
  Tests: forest2 (22, new; fail on the old code: no `yearForest`).
- **Observed:** with the spec's seed cover 0.6 the edge moved a cell in ~20 years (saplings take ~16 years to 0.6 on
  dry ground, fit ≈ 0.6); 0.25 and a chance of 0.5 × cover give ~10 (seeds 1 to 3). Death as a steady thinning pinned
  every old cell at age 120, cover 0.88, uniform: no patches, no old green; falls of half the canopy give patches (age
  61 to 217 over 600 years, cover 0.5 to 1, mean 0.9). A 16² wood adds ~2.6e-5 soil a year (a third of `SOIL_DEEP` a
  century). `yearForest` 2.9 ms a year at 256², fully wooded worst case (unthrottled, in the Worker; 0.7 ms a season
  averaged, over the 0.5 ms target: logged, not fixed). The eleventh button wrapped the bar at 568×320 (controls and
  hint tests): buttons 44 px min, padding 5 px, 14 px text under 600 px keeps one row.
- **Bugs:** none shipped.
- **Claude-led picks (change any with one line):** `FOREST_FALL` 0.5 (gaps, not thinning); `FOREST_YOUNG` 30 and
  `FOREST_OLD` for the sheet's greens; greens rgb(150,178,104) / (84,128,70) / (44,82,52), alpha by cover; deadwood
  brown every third diagonal from 0.0005 (`FOREST_DEAD_SHOW`); rock grey; tree marks stay on the Forest sheet; bar
  under 600 px as above. Shared placeholders (Q-019 a): `FOREST_SEED_COVER` 0.25, `FOREST_SPREAD` 0.5, `FOREST_OLD`
  120, `FOREST_DIE` 0.03, `FOREST_ROT` 1/20.

## PR 19 · v0.2.19 · Build: rock wears more slowly than soil (2026-12-07)
- **What:** `stepErosion` counts each cell's cut against its soil: the soil goes at the full rate, the rest from the
  rock at `ROCK_WEAR` (Q-021 placeholder a: 0.25). Deposits stay soil; no save change. Spec `erosion.md` § rock, D-216.
  Tests: erosion +4 (two fail on the old code: bare rock cut as fast as soil). PR 16's log entry moved to `archive/`.
- **Observed (seeds 1 to 4, 128², rain and wash):** deepest 30-year cut 0.05–0.08 → 0.016–0.036; rock worn a quarter
  or less; 100 years 0.08–0.13 → 0.05–0.08; river-moved soil ~25% less; bare-rock share within 2 points. (b) 0.5 and
  (c) 0.1 measured for Q-021. Note: in this run bare rock reaches 32–45% in 30 years at 128² with no forest, above
  `soil.md`'s 14% (seed 1, other setup); for the Audit to re-measure.
- **Bugs:** none.
- **Claude-led picks (change any with one line):** the cut is counted per cell before the slump spread (a slump can
  move a touch of rock at full rate); no soil layer means all land wears alike; `ROCK_WEAR` 0.25 placeholder (Shared).
