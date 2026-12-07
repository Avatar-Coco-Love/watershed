# Log, PR 14 (moved word for word from LOG.md in Build 17)

## PR 14 · v0.2.14 · Build: soil depth and moisture; bare slopes wash away (2026-12-07)
- **What:** spec `systems/soil.md` first, then `src/sim/soil.js`: soil is a depth inside the land, laid by slope on a
  new valley; every 15th water step rain washes it to lower neighbours (rain × drop, never more than held); rivers cut
  it first and lay down soil (`erosion.js`); moisture follows the water. The Worker sends soil and moisture once a
  season. Soil sheet (`src/render/soil.js`), Soil button and S key. `SAVE_FORMAT` 3 with a 2 → 3 upgrade (soil laid on
  the old land); D-213. Perf's water step now includes the soil. Tests: soil (27; the browser and Worker checks fail
  on the old code); budget's Worker-equals-main check now covers soil.
- **Observed:** seed 1, bare rock 3.6% → 13.6% in 30 years, 19.5% in 50; rivers and lakes as before. Unthrottled the
  step costs ~0.4 ms more on average (2.8–3.9 → 3.4–4.2 ms). `npm run perf` in this container is over budget on the same
  lines before and after (origin/main: 10× 53.6 fps, Worker 30 steps/s at 7.5 ms; now 51.3 fps, 30 steps/s at 7.7 ms):
  container noise, no change from soil. A first soil sheet with deep above 0.012 was a speckle of tan and brown at the
  terrain's own grain; at 0.008, thin soil traces the steep slopes and reads as a pattern.
- **Bugs:** none.
- **Claude-led picks (change any with one line):** `SOIL_START` 0.02, `SOIL_BARE_SLOPE` 0.02, wash every 15 steps,
  `SOIL_WASH_MAX_SHARE` 0.05, `SOIL_WET_DEPTH` 0.002; moisture not saved; sheet steps 0.002 / 0.008, grey rock, pale
  tan thin, brown deep, 35% darker when moist, water blue; button "Soil" beside Water, key S. Shared placeholders:
  `SOIL_WASH_RATE` 0.0012 (Q-015 a), a whole bare valley at the start (Q-016 a), the brush moves rock (Q-017 a).
