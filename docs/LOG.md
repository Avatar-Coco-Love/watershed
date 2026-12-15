# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`; PR 66: `archive/log-pr66.md`; PR 67: `archive/log-pr67.md`; PR 68: `archive/log-pr68.md`; PR 69: `archive/log-pr69.md`; PR 70: `archive/log-pr70.md`; PR 71: `archive/log-pr71.md`; PR 72: `archive/log-pr72.md`; PR 73: `archive/log-pr73.md`; PR 74: `archive/log-pr74.md`; PR 75: `archive/log-pr75.md`; PR 76: `archive/log-pr76.md`.

## PR 77 · v0.3.77 · Build: tree marks keep up at 10× (2026-12-15)
- **What:** `ui/treework.js` passes over blocks queued for the trees alone whose marks show as they are (a key per
  block, `render/forest.js` marksKey, kept from the last stroke over it; `render/frame.js` reports each stroke), for up
  to `TREE_CHECK_MS` a frame; with `TREE_JOIN_QUEUE` queued, blocks beside the head within `TREE_JOIN` a side join its
  box (D-253). `npm run perf` gains "10× in a growing wood" and the on-screen tree queue. Owner's run of 6 recorded
  (D-251); Q-042 (a: a, b, c) and Q-043 (a) answered (D-252), Confirmed in `links.md` and `scenarios.md`.
- **Measured** (`npm run perf`, 4×, one run each, valley wooded end to end growing 1/120 a season; before → after):
  blocks cleared 17.7 → 56.3 a second, a block waits ~9.9 → ~2.8 s; that scenario's work p95 14.8 → 14.5 ms, 10× 11.6
  → 9.5 (runs vary ±2 ms). 3×3 joins: wait 1.3 s, work p95 19.3. Joins alone, all changed: work p95 11 → 17. One block
  costs ~3.9 ms of work at 4× (2×2: 7.6), most of it `drawImage` (profile).
- **Tests:** `treework.test` +11 (one block with a short queue; known once stroked; passed over; changed relined;
  anything else queued is a must; a part stroke forgets; a 2×2 join; joins shrink to changed blocks; new trees forget
  unstroked keys; marksKey). They fail on 0.3.76. 1209 tests in all.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** pass over unchanged blocks and join 2×2 (D-253) over 3×3 or joins
  alone; `TREE_CHECK_MS` 1, `TREE_JOIN` 2, `TREE_JOIN_QUEUE` 32; new `decisions/links.md` (life.md at its cap); Q-023
  stays open until Links 3 (PR 81) takes its (a) with the thinning the owner asked for; LOG PR 75 and the Debt line
  archived word for word; Next up Build 78, Links 1.

## PR 78 · v0.3.78 · Build: Links 1, woods soak the rain (2026-12-15)
- **What:** `sim/water.js` soakRain, called after each step in advanceWater when trees exist: a wooded cell takes
  `FOREST_SOAK` × cover of the step's rain off its surface into `water.soak` and lets 1 / (`SOAK_SEASONS` × 30) of the
  store seep back each step onto the cell (D-254). `waterTotal` counts the store. Save shape unchanged. New
  `tools/soak-run.cjs`. `links.md`: open loop A closed, a trees → water row, measured line. CHANGELOG 0.3.68 to 0.3.71
  archived word for word (`archive/changelog-0.3.68-71.md`).
- **Measured first** (`soak-run.cjs`, 128², seeds 1 to 4, one headwater stream, wooded end to end against bare): in
  ordinary years the swing is tiny either way (peak ×0.98, late summer ×1.01: lakes above already even it out); over
  60 years of real weather, wet-spring peak ×0.96 / ×0.91 / ×0.90 and dry late summer ×1.08 / ×1.13 / ×1.15 at 0.5
  for a season / 0.9 for a season / 0.9 for two. Seed 1's stream dries out in dry summers wooded or not. About 83% of
  the rain dries off before it leaves (seed 1, Year 5), so the woods steady streams but cannot fill them. Cost:
  0.8 ms a 256² step at full cover (a water step ~4.3 ms); seeping to the lowest neighbour cost 1.7 ms.
- **Tests:** `soak.test` +9 (peak lower, stream runs on, every drop kept, bare holds nothing, nothing negative, any
  batching the same, soaks only under trees, no trees = as before, config). They fail on 0.3.77. 1218 tests in all.
- **Bugs:** none new.
- **Picks (change any with one line):** Shared, taken as recommended (D-251): `FOREST_SOAK` 0.9, `SOAK_SEASONS` 1.
  Claude-led: seep onto the cell, not the lowest neighbour (half the cost); store not saved (refills in a season);
  the soak runs after the step, not in its hot loop; Next up Build 79, Links 2.

## PR 79 · v0.3.79 · Build: Links 2, floods scour the beds (2026-12-15)
- **What:** new `sim/scour.js` scourBeds, called in advanceWater beside the silt at each wash of a wet year (with
  `erode`): every river cell gives up a share of its bed soil (never rock), about `SCOUR_RATE` a wet year; it follows
  the flow (the most-flowing of the three cells ahead) to the first slow cell or out at the mouth (D-255). Save shape
  unchanged. `meander-run.cjs` reports the soil scoured and the share out at the mouth. `links.md`: loop B closed.
  LOG PR 76 archived word for word.
- **Measured** (`meander-run.cjs`, 256², seeds 1 to 4, 300 years, novice and idle; 0.3.78 → 0.3.79): bed soil
  0.025–0.038 → 0.007–0.016; novice gravel cells 1616–2298 → 2450–3248; bend speed Years 100 to 300 mean 0.07 → 0.31
  cells in 25 years (0.5+ on 1 → 2 of 8; by Year 200 0.59 → 0.47); river cells 7.3–10.6% → 5.6–8.0%, open water
  about the same. Probe: at `SCOUR_FLOW` 6 (the spec) no cell is fast enough in 63 years (seed 1); straight down the
  heading put 40% of the soil on banks (12% with three-ahead). Cost: ~2.8 ms a call at 256², 4 calls a wet year.
- **Tests:** `scour.test` +16 (moves down a fast river; out at the mouth; kept exactly; rock untouched; banks kept;
  settles at a slack pool; nothing past it; diagonal river stays in its channel; ordinary year, slow stream, bare rock
  do nothing; closed edge and a loop keep soil; a real wet year scours; any batching alike; config). They fail on
  0.3.78 (no `sim/scour.js`). 1234 tests in all.
- **Bugs:** none new.
- **Picks (change any with one line):** Shared, taken as recommended (D-251): `SCOUR_FLOW` 1, `SCOUR_RATE` 0.5.
  Claude-led: the three-ahead path; settle at the first slow cell, not cell by cell; scour only with `erode`; narrower
  rivers left as they come; Debt line rewritten (retry D-250's switches); Next up Audit 80.
