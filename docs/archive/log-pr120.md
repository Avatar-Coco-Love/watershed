# Log, PR 120 (moved word for word from `LOG.md` in Build 123)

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
