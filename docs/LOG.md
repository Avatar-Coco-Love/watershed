# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`; PR 66: `archive/log-pr66.md`; PR 67: `archive/log-pr67.md`; PR 68: `archive/log-pr68.md`; PR 69: `archive/log-pr69.md`; PR 70: `archive/log-pr70.md`; PR 71: `archive/log-pr71.md`.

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

## PR 73 · v0.3.73 · Build: Sound 2 (2026-12-14)
- **What:** `src/audio/events.js` (pure: a look at the valley once a real second, what is new since the last one, the
  rate limits, the pool's slots, each happening's sound) and `src/audio/shots.js` (Web Audio: five short sounds of
  shaped noise made once, played through a pool of 3 players, each a filter, gain and stereo pan). Fire crackle
  (`burn`, sampled), a flood's surge (the river voice's flood level rising past 0.5, once until under 0.2), a new
  dam's slap, a colony's gnaw (not in winter), the salmon run's splash (autumn, on its gravel); panned by the cell's
  column. Volume: Quieter and Louder in the menu under Sound (56 × 48 px), five steps under `watershed.volume`.
  `tools/sound-run.cjs` counts event sounds as if at `--speed`. Spec `systems/sound.md`, decision D-128. Save shape unchanged.
- **Observed:** first limits let 11.3 event sounds a real minute through at 10× (seed 3, novice, 60 years: salmon
  and gnaws most); salmon gap 3 → 6 s and gnaw 14 → 20 s: 9.5 a minute at 10× in the tool (it looks 3.3 times a
  second; the game once), 1.6 to 2.3 at 1×. A busy test valley (a new dam every second, a fire, a flood every 4 s):
  at most 30 a minute by the limits.
- **Measured (4× throttle, 390×844, one run each, gap / work p95 ms):** this build idle 18.2 / 1.7, brush 20.5 /
  9.6, pinch 20.1 / 7.6, 10× 28.1 / 10.3, water sheet 19.8 / 8.6, fire front 23.4 / 11.5; origin/main the same hour
  18.3 / 1.2, 20.2 / 10.6, 19.2 / 7.5, 27.4 / 10.3, 21.3 / 9.6, 26.6 / 12.9: within run-to-run noise. A look plus
  noticing 0.02 ms unthrottled (Node), once a second; the sounds themselves play off the main thread.
- **Tests:** new `sound2.test` (42: each happening's sound, the first look only learning, the surge's once-a-flood,
  pan by side, the limits and pool, a busy minute at most 30, 10× no busier; the volume's steps and storage; a dam on
  the map heard while running, not while paused nor after; Quieter and Louder ≥ 44 px by tap, click and Enter, kept
  across a reload, blocked storage harmless). All fail on 0.3.72 (no module). 1188 tests in all. `menu.test`'s Tab order takes the two
  new buttons.
- **Claude-led picks (change any with one line):** the five sounds; the limits (3 in 6 s, 3 at once, gaps surge 30,
  dam 8, salmon 6, gnaw 20, crackle 2.5 s); chances a second (crackle 0.7, salmon 0.6, gnaw 0.12); pan 0.6 by column;
  events dropped while off, not queued; volume as − and + buttons (not a slider: the menu's keys and Tab are
  buttons-only), five steps 0.1 to 1, first visit at 4 (0.7); no sound when the volume changes (the menu is paused);
  LOG PR 71 and CHANGELOG 0.3.65 to 0.3.67 archived word for word; next up Build 74, a dam leaks (Q-038 a).
