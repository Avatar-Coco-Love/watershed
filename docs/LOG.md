# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Older entries move word for word to `archive/log-pr<number>.md` (the first PRs a few to a file: `log-pr17-18.md`).

## PR 120 · v0.3.121 · Audit: four sweeps of PRs 111 to 119 (2026-12-23)
- **How:** no subagent tool in this run: the four sweeps in turn, performance with nothing else running, from git worktrees.
- **Correctness**, each seen first. **B-029:** with Invite chosen, a pinch put 20 salmon in (or an invite) under its first finger, whichever
  came next, a grace or not: since Build 114 any water takes a tap. Invite now acts on the lift (D-305). **B-030:** a held letter key repeated: W
  flipped map and water, M the menu, G the speed. Each acts once now. **B-031:** one fish shows a 16 px square, so a fish that stays can show
  or hide with one that left; only the other's block was redrawn (118 of 1,081 such fish cut). Both are now, and which one shows no longer hangs on the stocks' order.
- **Found, not fixed: B-032.** One-cell towers by the lakes (up to 0.7 of the land's whole height: No. 2, Year 14), with nobody
  playing. `scourBeds` (`sim/scour.js`, Build 79) drops all the soil a river picked up on one cell. 6 of 8 valleys have cells
  over half a contour line above all four neighbours; with `SCOUR_RATE` 0, 1 of the 4 worst has one. It moves rivers and fish, so it gets bots: Build 122.
- **Performance.** Placing the fish: each water once, its cells sorted once: 24 stocks 2.4 to 13.6 → 0.6 to 1.2 ms (Node, 4 valleys), the same cells to the last one.
  A tap (4×): 70 to 82 → 8 to 10 ms. New in `npm run perf`: fish in 24 waters at 10×, and that tap. Drawing 230 fish adds about 1 ms
  to work p95 (8.5 to 9.7). Against Audit 110's build: no change (ROADMAP Debt). Profile (10 s, 10×, 4×), top self time: `drawImage` 558 ms (Audit 110's 607), `renderWater` 140 (149), garbage collector 94 (100).
- **Touch:** clean at all 7 sizes. **Docs drift fixed:** `salmon.md` (fed banks "drawn as red dots"), `scenarios.md` (its format number, out of date a second
  time: now no number), `help.md`. Dead code: none. With and without a Worker, the same 14 years give the same stocks.
- **Tests:** new `fishtap.test`, 11; 8 fail on 0.3.120. 1930 in all, green.
- **Not checked:** a real phone or player.
- **Picks (Claude-led, change any with one line):** Invite on the lift, none off the map; of fish too close on screen the northernmost shows; held
  keys once; Build 122 is B-032. **Moved word for word:** LOG PRs 117 and 118 and this file's old head, ROADMAP 119 and two Debt items, Audit 110's perf line.
- **Workflow review:** too much: this file's head was half of it, a list of file names (D-306). Too little: nobody pinched with each
  tool in hand, nor looked at an untouched valley past Year 10 up close: B-032 is 41 PRs old. Next audits do both (D-306).

## PR 121 · v0.3.122 · Build: curved meadows, built but off (2026-12-23)
- **What:** land 3 (`floodRound`, `sim/terrain.js`): filled beds whose contours curve. `makeTerrain`, the save's `land` and the Worker take 3. No
  save format change. **New valleys are still land 2**, so the player sees nothing new.
- **Gates (32 seeds):** sea at Year 10 **22, needed 24: failed**. Novice, land 2 then land 3: sea at Year 30 23, 24; first run Year 7, **8: failed**
  (more than a tenth); run 10,300, 10,700. Raised 8,105, 8,042. On 96 more valleys: sea 76, 69. All in `systems/meadows.md`.
- **Observed:** 45° contour pieces on the beds 99% → 4.6% (hills 4.7%); looked at No. 2, 3, 5, 7, 11 at 390×844: it reads as land. The spec's 25 was
  one lucky draw of the noise: seven draws gave 19 to 23. A design number from one draw needs a few more before it is a gate.
- **Tried after the failure, not built in:** `FILL_DROP` 6e-4 meets every river gate and raises 5% more cells: Q-059 (a).
- **Tests:** `land.test`: land 3 pinned, curved, only in lakes, no pits, under 100 ms, saved, made by the Worker. The contour measure gives land 2 99%, so it
  fails on the old beds.
- **Not checked:** a real phone or player; land 3 past Year 60.
- **Picks (Claude-led, change any with one line):** the code stays in, off, so an answer is a small build; a page of before and after pictures for Q-059.
- **Moved word for word:** LOG PR 119, changelog 0.3.103, ROADMAP 120 and 121.

## PR 122 · v0.3.123 · Build: the towers' fix, built but off (2026-12-23)
- **What:** `scourBeds` can spread what it lays (`layOver`, `SCOUR_LAY`), a bend's lone heap can slide (`MEANDER_HEAP`). Both 0: the land is
  today's to the last bit (two valleys, 12 years). No save change. The player sees nothing new.
- **Gates (32 seeds to Year 60, fresh runs of both):** towers 32 → 0 valleys, idle and novice: met. First run Year 7, 7: met. Sea: idle met; novice
  Year 30 23 → **20: failed**. Cells rivers moved onto 23,185 → **18,712: failed** (soil the bends moved, −8%, is within). All: `systems/erosion.md` § towers.
- **Observed:** B-032 is every valley, not 6 of 8, and has a second cause, the beaches: with `SCOUR_RATE` 0 all 32 still had one (up to 0.09).
  The gate never said which look or which count of "bends moved": all of them were held to it. Looked at No. 2, 9 and 16 at 390×844: clear lakes.
- **Tried on the way** (idle, 32 seeds): the river's edge as a limit too (bends −20%); the scour alone (towers to 0.08 left, from beaches); beaches slid only
  where laid (5 valleys left). Four versions on the same 32 seeds, so Build 123 is judged on seeds nobody has looked at.
- **Tests:** `tower.test`, 10; 6 fail on 0.3.122. Today's towers in a saved valley wear down once it is on. 1949 in all, green.
- **Not checked:** a real phone or player; the fix past Year 60; the wash's 8 ms (Node) on a throttled phone.
- **Picks (Claude-led, change any with one line):** the code stays in, off; slack water is `SILT_MIN_DEPTH` deep or more; a heap may stand 0.01.
- **Moved word for word:** ROADMAP 121 and 122, changelog 0.3.104 and 0.3.105.
