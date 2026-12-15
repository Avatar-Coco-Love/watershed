# Log, PR 73 (moved word for word from `LOG.md` in PR 75)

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
