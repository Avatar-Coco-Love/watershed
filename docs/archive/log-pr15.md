# Log, PR 15 (moved word for word from LOG.md in Build 18)

## PR 15 · v0.2.15 · Design: forest specs, the main menu, New valley (2026-12-07)
- **What:** no gameplay code. Played v0.2.14 with Playwright at 390×844 (touch): Soil sheet, 10×, to Year 31. Specs:
  `systems/forest.md` (Forest 1: Plant tool, growth, roots hold soil, shade keeps moisture, drowning, tree marks,
  SAVE_FORMAT 4; Forest 2: spread, age, death, deadwood into soil, Forest sheet) and `systems/menu.md` (Menu button
  and Esc/M, Continue, New valley with a confirm step, a random seed, pause while open, a `?seed=` link asks first).
  The owner's note answers Q-006 (a): D-106; Q-006 moved to `archive/QUESTIONS-ANSWERED.md`. QUESTIONS.md neared its
  cap: sim questions split to `QUESTIONS-SIM.md`; the docs test now checks IDs across both and that an answered
  question is not still open (fails with Q-006 put back). New: Q-018, Q-019 (forest), Q-020 (title screen). LOG PR 11
  to 12 archived. Roadmap: Build 16 menu, then Forest 1 and 2.
- **Observed:** seed 1 bare rock 3.6% → 6.2% (Year 10) → 10.0% (20) → 13.6% (30), as soil.md says; the grey reads
  plainly along the steep walls on the sheet. Moisture (seed 1, years 1 to 6): ~70% of the land below 0.2, ~13% soaked:
  so forest growth must not need wet ground (forest.md § growth). The title and clock plates leave ~65 px between
  them at 390 px: room for a 48 px Menu button. No errors.
- **Bugs:** none.
- **Claude-led picks (change any with one line):** menu layout and wording (menu.md: button right of the title plate,
  into the bar at 320 px; Continue / New valley; confirm "Keep this one" first and focused; 25% paper wash; plate ≤
  320 px); a random seed 1 to 99 999 (not the next number); a new valley at 1×, on the map; menu pauses and restores;
  tree marks and Forest sheet look (forest.md § drawing); forest rule shapes and placeholders `FOREST_SAPLING` 0.15,
  `FOREST_HOLD` 0.9, `FOREST_SHADE` 0.4, drowning ¼ a season, `FOREST_OLD` 120, `FOREST_ROT` 1/20. Shared
  placeholders: planting (Q-018 a), pace (Q-019 a), no title screen (Q-020 a).
