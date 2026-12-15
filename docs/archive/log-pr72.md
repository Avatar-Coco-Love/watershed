# Log: PR 72 (moved word for word from LOG.md in PR 74)

## PR 72 · v0.3.72 · Build: Sound 1 (2026-12-14)
- **What:** `src/audio/levels.js` (pure: a survey of every 4th cell each way, the levels of four voices, gusts,
  showers, gains) and `src/audio/sound.js` (Web Audio: looped pink, white and brown noise through filters, made in
  code). Wind in the trees from age-weighted wood, wind over open heights, rain from the season and the year's weather
  in seeded showers, the river from river cells, a flood against the river's own usual (a slow mean, not saved).
  Starts on the first tap, click or key; silent when paused, in the menu or hidden (suspended after 0.6 s off).
  Mute: the menu's **Sound: on / off** (48 px) and key **N**, kept under `watershed.sound`. `tools/sound-run.cjs`
  measures the levels on a headless valley. Spec `systems/sound.md`, decision D-127. Save shape unchanged.
- **Observed:** first tuning had the heights at the top 40% of the height range: 0.28 to 0.51 of every valley, the
  ridge wind always full; now the top quarter (0.08 to 0.18). The first flood measure (now ÷ season mean) was always 1:
  the Worker's `flow` is the season-long mean itself; replaced by the river against its slow usual. A young valley's
  first rivers read as a flood until the usual got a floor. Now (60 years, seeds 1 and 3): flood sound in every
  wet-year season, 20 of 224 others (spring swells, ≤ 0.16); trees 0 → 0.67 as the novice's woods age.
- **Measured (4× throttle, 390×844, one run each, gap / work p95 ms):** this build idle 18.0 / 2.7, brush 21.0 /
  10.0, pinch 19.4 / 6.7, 10× 24.4 / 10.8, water sheet 22.6 / 12.5, fire front 21.6 / 11.6; origin/main the same hour
  18.0 / 2.5, 18.9 / 8.4, 18.7 / 6.8, 23.8 / 11.4, 26.3 / 12.1, 29.2 / 13.5: within run-to-run noise (sound runs from
  the brush scenario on). Survey + levels 0.07 ms unthrottled (Node), once a second; the audio itself runs off the
  main thread.
- **Tests:** new `sound.test` (37: wind, rain, river and flood mapping; gains silent when off and quiet when on; no
  sound before a gesture; paused, menu and hidden silent; mute by tap, Enter and N, kept across a reload; blocked
  storage). All fail on 0.3.71 (no module). 1146 tests in all. `menu.test`'s Tab order and `help.test`'s key list take the new button
  and N.
- **Claude-led picks (change any with one line):** the four voices, filters and mix (master 0.2); on by default; mute
  in the menu and on N, not in the bar (no room at 320 px); 8 showers a season, a quarter of the rain between; snow
  hushes winter rain to 0.4; winter woods at 0.6; flood from 1.3 to 2.5 times the usual over 8 seasons; changelog
  wording; LOG PR 70 and CHANGELOG 0.3.62 to 0.3.64 archived word for word; next up Build 73, Sound 2.
