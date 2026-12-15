# Log: PR 77 (archived word for word from LOG.md, Audit 80)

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
