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
  in the overlay group. Moved behind Learn in PR 12 so the milestone can close on what is built

## M2 Soil and forest (0.2.x)
Drought and fire close M2 (D-108): the losses forests need (pillar 4), then the Learn step.
- [x] Soil depth and moisture; bare slopes wash away; the Soil sheet and S key; saved (SAVE_FORMAT 3) (PR 14,
  `systems/soil.md`). Rate ⏳ Q-015, the starting valley ⏳ Q-016, the brush and soil ⏳ Q-017
- [x] Rock wears more slowly than soil under rivers (PR 19, D-216, `erosion.md` § rock). How much ⏳ Q-021
- [x] Floods lay silt where they stand slow beside a river (PR 21, D-217, `floods.md` § silt). How much ⏳ Q-022
- [x] The held brush within budget: lines drawn as one-pixel drafts while held, inked sharp after the lift (PR 22,
  D-218): our work p95 23.4 → 5.4–7.4 ms at 256², 4× throttle (budget 8)
- [x] Drawing moves into `src/render/frame.js` (PR 23, D-219): `main.js` 456 → 341 lines; tests and perf the same
- [x] A forest year in less time (PR 24, D-220): 1.4–1.7 → 1.0 ms on a wooded 256², the valley bit for bit the same
- [x] Design 25 (PR 25): played 0.2.24 at 390×844; specs for the start view (`terrain.md`), dry years (`drought.md`)
  and fire (`fire.md`); new questions Q-023 to Q-025 (`QUESTIONS-FIRE.md`); order D-108
- [x] The map fills a tall phone (PR 26, D-107): 390×844 opens at 1.6×, the map on ~88% of the space (was ~55%)
- [x] Dry years (PR 27, Q-023 a): ~1 year in 11, in spells; a spell's last summer has ~20–50% less open water
- [x] Fire 1 (PR 28, Q-024 a, Q-025 a): lightning in dry summers, a front you can watch, embers, smoke and stumps,
  ash, `SAVE_FORMAT` 5; `FIRE_SPREAD` measured to 1.4 (a closed wood's fires: median ~40 cells, largest ~500)
- [x] Seasons on the map queued (PR 29, D-109, owner): a record-only PR; the clock stays at 10 s a season
- [x] Audit 30 (PR 30): the autosave in slices (~80 → ~10 ms a frame, D-222), season trees 23 → 1 ms, docs drift
- [x] Fire 2 (PR 31): scars hatched on the Forest sheet, scars reseed ×2 for 20 years, `tools/fire-run.cjs` (numbers in `fire.md`)
- [x] Seasons on the map 1 (PR 32, D-109, D-223, `systems/seasons.md`): autumn woods, winter frost and ice
- [x] Seasons on the map 2 (PR 33, D-224): spring greens the damp ground, following the water
- [x] Build 34 (PR 34, D-225): 10× back within its work budget: the water repaint in bands, only the changed box; worn land relined only on screen
- [x] Design 35 (PR 35, D-110): played the year round at 390×844; specs for Shores 1 and 2 (`systems/shores.md`); M2's
  Learn prepared (`playtests/m2.md`); fire balance put as Q-027, M3 as Q-028
- [x] Fire balance (PR 36, D-111, owner's pick Q-027 a): `FIRE_STRIKES` 2 → 10 at spread 1.4, measured in `fire.md`;
  Q-026 and Q-028 recorded (D-015, D-112)
- [ ] **Build 37 (next): Shores 1**: lake shores inked as smooth lines (`systems/shores.md`). Claude-led, ready
- [ ] Build 38: Shores 2: rivers as lines that widen with flow. Claude-led, ready
- [ ] A first-minute hint for Plant, and the tool bar in one row at 390×844 (Debt). Claude-led, ready
- [ ] Learn step: prepared in Design 35 (`playtests/m2.md`); the owner sends only this message, closing M1's Learn step too (D-015). ⏳ waiting on the owner to share it

## M3 Life in the river (0.3.x; D-112, owner)
Wetlands, beavers and salmon, in that order, after M2's Learn step and Shores 1 and 2. Specs come in a Design PR.
- [ ] Wetlands where water stands slow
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
  Check on a real phone before more work. Claude: code
- ~~A fire step with a 300-cell front: ~0.5 ms unthrottled (spec target 0.3; PR 28).~~ Audit 30: 0.04 ms warm (Node,
  256²); the perf tool was rebuilding the burning list each run. Claude: performance
- A fire reply that lands mid-stroke leaves the trees on its new scar in the main thread's copy until the season's
  trees arrive (a save on hide in that window keeps them). Rare; Claude: code
- Water is drawn one pixel per cell, scaled up: shores look soft and blocky when zoomed in. Vector shore lines and river
  lines that widen with flow: specified as Shores 1 and 2 (`systems/shores.md`, Builds 37 and 38). Claude: visual details
- Water hugs the closed side edges in places (they act as walls, Q-007 a). Revisit with Q-007's answer.
- At 390×844 the tool bar wraps to two rows since the Water button (PR 9); the map keeps its size. Claude: UI layout
- Pinch and pan run ~40 fps at 2× pixels on a 4× throttled CPU in headless software drawing (60 at 1× pixels). Check on a
  real phone first; if it shows, stack the contour layer as its own canvas and move it with a CSS transform. Claude: code
- The start soil reads the slope per cell, so test grids (64², 128²) start 23–36% bare against 4–7% at 256² (Audit
  20, D-013). If a smaller map ever ships (Q-003), scale the slope by `MAP_SIZE` / size. Claude: code
- Tree ages save in 8 bits: a stand older than 255 years loads as 255 (rare: old stands fall in gaps). Claude: code
