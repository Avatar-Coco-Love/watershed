# Log, PR 131 (moved word for word from `LOG.md` in Build 134)

## PR 131 · v0.3.132 · Build: the towers' fix on (2026-12-26)
- **What:** `SCOUR_LAY` 1 and `MEANDER_HEAP` 0.015 (D-316, the owner's yes to Q-062), nothing retuned. `sim/lay.js` measures a delta's cells only in its own water: the same land
  to the last bit (3 valleys, 3 years), a little sooner. Docs only: the visible beaver (D-317, `systems/beaver-look.md`) and the Animals button (D-318, `systems/animals.md`).
- **Screen** (seeds 129 to 136, both bots, 60 years): the config switch gives Build 124's 16 lines to the last character. Off → on: valleys with a tower 16 → 0 of 16;
  to the sea at Year 60, idle 4 → 5, novice 6 → 6.
- **Old saves** (0.3.131, Year 24, seeds 2 and 8): 14 and 30 towers at load, 0 within two seasons.
- **Frames** (390×844, 10×, the page 4× throttled and the Worker made 4× slower, Years 24 to 27, wet in 24 to 26; nothing else running; seeds 8 and 11, 10 runs before, 7 after, in turn):
  48 to 54 a second → 50 to 55; gap p95 30 to 41 → 29 to 37 ms. The water's updates pause longer at a flood step (the longest 0.2 to 0.8 → 0.4 to 0.9 s) and it runs further behind
  the clock (at worst 1.7 → 2.1 s, then catches up). Not visible in the frames, so left.
- **Looked at** No. 8, Year 25, 390×844, one save in both versions, far out and close: 161 towers against none; rivers, woods and lakes otherwise alike.
- **Tests:** `tower.test` now compares the game with a copy that has the switches off (it was the other way round), 2 of its checks fail with the old config; `sweeptool.test` changes the same number from 1 to 0. 2070 in all, green.
- **Not checked:** a real phone or player.
- **Picks (Claude-led, change any with one line):** the two specs' open points are listed in each; order 132 beaver, 133 Animals, 134 the map's signs, Design 135.
- **Moved word for word:** LOG PR 128, D-244, D-245, Q-062, six ROADMAP lines.
