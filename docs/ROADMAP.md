# Roadmap

Milestones set the version's minor number (M1 → 0.1.x). Each milestone ends with a **Learn** step (D-006): real people
play it, and the next milestone is checked against what they did. Items marked ⏳ wait on an owner question; the list always
keeps ready items above them.

## M0 Foundations (0.0.x)
Done (PRs 1 to 6); its list moved word for word to `archive/roadmap-done.md` in Audit 30.

## M1 Water (0.1.x): the first real system
Spec: `systems/water.md` (Design 5). Placeholders stand in for Q-007 to Q-009 until answered.
- [x] Water 1: rain falls by season; water flows downhill and pools; rivers and lakes appear on their own; saved
  (SAVE_FORMAT 2); driven by the clock in the Worker, drawn on the map (PR 7). Main river to the mouth ⏳ Q-010
- [x] Water 2: the water overlay (depth in four steps, flow arrows) as a survey sheet; Water button and W key (PR 9)
- [x] Rivers erode and deposit: fast water cuts its bed, slow water lays soil down; lakes silt up (PR 11,
  `systems/erosion.md`). Rate ⏳ Q-012, shaped land ⏳ Q-013
- [x] Floods: wet years from the seed; spring rain ×3, the plate says "Wet year" (PR 12, `systems/floods.md`). How
  often, how big ⏳ Q-014. Later: drought years, a flood sheet in the overlay group, floods laying silt (M2)
- [ ] Learn: 3+ people play the water toy on phones; note what they try first. Prepared in Learn 13 (`playtests/m1.md`,
  D-105). Closed by M2's share message instead (D-015); results via `inbox/`
- [ ] After Learn (or in M2): rivers swing sideways (meanders: cut the outer bank, build the inner); an erosion sheet
  in the overlay group. Moved behind Learn in PR 12 so the milestone can close on what is built. Design 45: the
  erosion sheet is Build 47 (Change); meanders specced as options ⏳ Q-029 (`systems/meanders.md`)

## M2 Soil and forest (0.2.x)
Drought and fire close M2 (D-108): the losses forests need (pillar 4), then the Learn step.
- [x] PRs 14 to 30 (soil to Audit 30): moved word for word to `archive/roadmap-done.md` in Audit 40
- [x] PRs 31 to 38 (Fire 2 to Shores 2): moved word for word to `archive/roadmap-done.md` in Audit 50
- [x] Build 39 (PR 39, D-113): a first-minute hint for Plant; the tool bar in one row on portrait phones (360 px and up)
- [x] Audit 40 (PR 40, D-016): the Menu button in the bar no longer starts a second save (B-012, the flaky menu test);
  `npm run profile` and `npm run touch` for the audits' sweeps
- [x] Build 41 (PR 41, D-114): the compact tool bar in one row at 320 px wide (its groups join into one plate)
- [x] Build 42 (PR 42, D-228): § save and the menu's address helpers moved out of `main.js` (462 → 440 lines)
- [x] Build 43 (PR 43): a fire reply that lands mid-stroke clears its scar's trees in the main thread's copy too (Debt)
- [x] Build 44 (PR 44, D-229): § shores' timing moved out of `main.js` into `ui/shorework.js` (441 → 420 lines)
- [x] Design 45 (PR 45, D-115): played 0.2.44 to Year 15 at 390×844; specs `sheets.md`, Shores 3 in `shores.md`,
  `meanders.md` (Q-029), `wetlands.md` (Q-030); M3's start put as Q-031
- [x] Build 46 (PR 46, B-013): a canvas the phone hands back blank (low graphics memory) is repainted whole
- [x] Build 47 (PR 47, D-116): the Change sheet, land lost and gained since Year 1, key C; steps tuned to 17 to 23% at Year 15
- [x] Build 48 (PR 48, D-230): this year's high water as a dashed line on the Water sheet (`systems/sheets.md`)
- [x] Build 49 (PR 49, D-231): Shores 3, lone river squiggles under 10 cells dropped (`systems/shores.md`)
- [x] Audit 50 (PR 50, D-017): the map draws again in Firefox at a 110% or 175% screen scale (B-014); PRs 41 to 49
  cost no frame time (measured beside Audit 40's build)
- [x] Build 51 (PR 51, D-232): § water sweep moved out of `main.js` into `ui/sweep.js` (434 → 405 lines)
- [ ] **Build 52 (next):** a 1× canvas handed back blank without `contextrestored` is noticed when the page is shown again
  (Debt, Audit 50; nothing else changes in play). Claude-led, ready
- [ ] Learn step: prepared in Design 35 (`playtests/m2.md`); the owner sends only this message, closing M1's Learn step too (D-015). ⏳ waiting on the owner to share it

## M3 Life in the river (0.3.x; D-112, owner)
Wetlands, beavers and salmon, in that order, after M2's Learn step and Shores 1 and 2. Specs come in a Design PR.
- [ ] Wetlands where water stands slow (options `systems/wetlands.md`) ⏳ Q-030; starting before M2's results ⏳ Q-031
- [ ] Beavers (how they come ⏳ Q-002)
- [ ] Salmon

## Later (order to be decided in Design PRs)
- Snowmelt (seasons on the map: Build 32; wildfire and drought: Builds 27 and 28)
- The first scenario ("heal a ruined valley") with a goal and a share card ⏳ Q-004
- Year-500 time-lapse and share image · Daily seeded scenario
- Sound: wind, rain, river (Web Audio)

## Debt
Fixed items move word for word to `archive/roadmap-done.md`.
- At 10× (4×, this container, 3 runs, medians) our work p95 is 7.3 ms (ok) but the frame gap p95 is 24 ms (budget 20;
  idle is 18 here); "10× with a fire front" work p95 11.3 ms. Next costs: autosave slices (5–10 ms), tree-mark blocks.
  Check on a real phone before more work. Audit 40 (3 runs, medians, work / gap p95 ms): 10× 7.5 / 20.6, water sheet
  8.1 / 19.5, fire front 9.9 / 23.7, pinch 6.2 / 50.4. Audit 50 (3 runs): 10× 9.2 / 25.3, water sheet 9.9 / 26.5, fire
  front 13.4 / 35.2, pinch 8.1 / 57.0; Audit 40's build the same hour (2 runs): 10× 10.1–10.8 / 25.5–28.7, water sheet
  10.5–13.6, fire front 12.5–14.4: the container is slower, not the game (D-017). Claude: code
- ~~A fire step with a 300-cell front: ~0.5 ms unthrottled (spec target 0.3; PR 28).~~ Audit 30: 0.04 ms warm (Node,
  256²); the perf tool was rebuilding the burning list each run. Claude: performance
- Water hugs the closed side edges in places (they act as walls, Q-007 a). Revisit with Q-007's answer.
- The autosave's largest slice is the storage write itself: 13–16 ms at 4× (Audit 40; the encoding slices are 1–8 ms,
  JSON text ~10 ms). It can't be sliced; if a phone shows a hitch every 5 s, save less often at 10× or only on change.
  Claude: code
- `src/main.js` is at 405 of 500 lines (Build 42 moved § save and the menu's address helpers out, Build 44 § shores'
  timing, Build 51 § water sweep). Next near the cap: § fire's marks or § worn land into `src/ui/`. Claude: code
- Pinch and pan run ~40 fps at 2× pixels on a 4× throttled CPU in headless software drawing (60 at 1× pixels). Check on a
  real phone first; if it shows, stack the contour layer as its own canvas and move it with a CSS transform. Claude: code
- The start soil reads the slope per cell, so test grids (64², 128²) start 23–36% bare against 4–7% at 256² (Audit
  20, D-013). If a smaller map ever ships (Q-003), scale the slope by `MAP_SIZE` / size. Claude: code
- Tree ages save in 8 bits: a stand older than 255 years loads as 255 (rare: old stands fall in gaps). Claude: code
- A canvas handed back blank at 1× pixels without `contextrestored` is not noticed: its scale is 1 either way, so the
  scale check in `render/frame.js` (B-013) can't see it, and only the next whole redraw paints it (Audit 50). Rare: a
  1× phone short of graphics memory on a browser without the event. Claude: code
