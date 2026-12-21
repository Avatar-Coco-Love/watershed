# Upkeep: specs for the builds that keep the game light (Design 95, D-275)

Builds that change nothing the player is asked about: the cost of a step, the size of a file. Each spec says what to
measure before, what to change, how a test proves it, and what must not change. Claude: code (Reins).

## § Build 96: the autumn step's red rings cost less (built: PR 96, D-276)
**Why.** Each autumn the Worker works out the salmon run and the red rings (`sim/salmon.js` `yearSalmon`, then
`fishRings`). Debt since Audit 70 says the step reached 64 ms unthrottled. Design 95 measured it again (256², seeds
1 and 3, 60 years, 5 stream-side dabs a year for 30 years, this container, unthrottled):
- the autumn step 10 to 18 ms against 2.3 ms for an ordinary step; `fishRings` 3 to 7 ms of it, the largest part;
  the way up 0.1 to 0.2 ms, the gravel 0.2 to 1.2, feeding the banks 0.1 to 0.6, the season's forest step ~1 to 3;
- a CPU profile of 200 `fishRings` calls (seed 1, Year 40): 7 ms self time in `fishRings`, 5 ms in `salmonWay`.
  The self time is its whole-map loops: the gravel above a step, labelling the patches off the way, the
  SALMON_NEAR square round every way cell (4,400 way cells × 169 on seed 1), and one gain count per try over all
  65,536 cells. The tries' own climbs are cheap.
- A first cut, seeding each try's climb from the ring alone (the way is closed under the leap, so only the ring's
  near water is new), gave the same rings on 300 of 300 autumns (128², 6 seeds, 50 years, an invite every 7 years)
  but only 7% less time: the loops, not the climbs, are the cost.

**What to build.**
1. Each try climbs from its ring only (`salmonWay` takes the found way as a start set and only the ring to expand),
   and records the cells it adds; its gain counts gravel among those cells only, not the whole map.
2. The patches off the way: find each patch's nearest way cell by looking SALMON_NEAR round the patch's cells (they
   are few) instead of round every way cell; skip the pass when no patch exists.
3. The gravel above a step: count only over the cells `wide` added (keep a list as the climb adds them).
4. Anything else the profile then shows over 1 ms, if it keeps the result.

**What must not change.** The rings, their order and the invite kept first: a test runs the old `fishRings` (a copy
in the test, as `bendspeed.test` keeps the old count) and the new one on 6+ seeds at 128² over 50 years with
invites, and needs the same lists every autumn (it must fail on a deliberately wrong cut once, to prove it bites).
No save change, no config change.

**Measure and log.** The autumn step and `fishRings` alone, before and after, at 256² on seeds 1 to 4 (median of 5),
and one `npm run perf` run at 10× to show the frames did not move. Target: `fishRings` under 2 ms and the autumn
step at least a third faster. Update the Debt line with the new numbers (or move it word for word to
`archive/roadmap-done.md` if the step is within 2× of an ordinary season's end).

**Player-facing.** Nothing to see on a PC; on a slow phone at 10× the water should no longer pause a beat each autumn.
The changelog says so in one line.

## § Build 97: § sheets moves out of `src/main.js` (built: PR 97, D-277)
**Why.** `src/main.js` is at 429 of 500 lines (Debt, Audit 90); Scenarios, when the owner sets their story (Q-004),
will need room there. The Debt line names § sheets or the Plant dab as the next to move; § sheets is one block
(lines 121 to 159 at 0.3.94: which sheet shows, the arrows, `compose`), the Plant dab is spread through § input.

**What to build.** `src/ui/sheets.js` with `makeSheets({ terrain, image, landCtx, sheetCtx, land, waterSheet, ctx,
link, lapse, shores, sweeper, game, fr })` returning `show()`, `drawArrows(view)`, `compose(x, y, w, h)`,
`landFade()` and getters for the shown sheet, the arrows and the base height (the `__ws` debug handle keeps every
name it has now: `sheet`, `arrows`, `baseHeight`). `paintWater` stays in main.js and is passed in. Mark the file
`// § sheets` with its system docs as main.js does.

**What must not change.** Every existing test passes untouched (they read `__ws`), the frame count when switching
sheets (`budget.test`), and the pictures: one screenshot per sheet at 390×844 before and after, compared by eye.

**Test.** `docs.test` gains a soft cap: `src/main.js` under 400 lines (fails on 0.3.96 at 429). Target ~390.

**Player-facing.** Nothing changes; the changelog says the game is tidied for what comes next.

## § Build 98: the Plant dab moves out of `src/main.js` (Proposed, Build 97; built in PR 98, D-279)
**Why.** The Debt line's other half: main.js is 399 lines, the cap 400. `plant`, `takesAt` and the stroke's `dabs`
(§ input and § shaping) go to `src/ui/plant.js`; main.js keeps the stroke's start and end and calls in.
**What must not change.** Every test untouched (`forest*.test`, `invite`, `brush`), the Plant ring (dashed on a marsh),
and a stroke's dabs reaching the Worker on release. **Test.** Lower the `docs.test` cap to 390.

## § Build 104: § layout and § start view move out of `src/main.js` (Proposed, Build 103; built as Build 107, PR 107)
**Why.** main.js is 389 lines, the soft cap 390 (Build 98): any PR that adds to it fails, and Scenarios need room there.
`layout`, `tallBox` and `clearOfPlates` (~47 lines, § layout and § start view) are one job, placing the map among the
plates, and read only the page, `menu`, `hud`, `hint`, `key`, `cam` and `fr`. They go to `src/ui/layout.js` as
`makeLayout({ fr, cam, menu, hud, hint, key })`, returning `layout()`; main.js keeps `view` and `viewMoved` and calls in.
**What must not change.** Every test untouched (`startview`, `camera`, `bar`, `menu`, `hint`, `lostcanvas`), `npm run
touch` clean at all 7 sizes, the Menu button's place (top or bar, the bigger map; ties: the top).
**Test.** Lower the `docs.test` cap to 360. **Player-facing.** Nothing changes; the changelog says so.
