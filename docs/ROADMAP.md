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
- [ ] Learn: 3+ people play the water toy on phones; note what they try first. Prepared in Learn 13 (share message,
  what to watch for: `playtests/m1.md`; first-minute hints, D-105). ⏳ waiting on the owner to share it; results via `inbox/`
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
- [ ] **Build 34 (next): 10× back within budget** (Debt: `drawImage` block blits, the water repaint peak). Claude: code
- [ ] Design 35: play the year round at 390×844; specs for the next items; the Learn step for M2
- [x] **Build 16: the main menu with New valley** (PR 16) (D-106, `systems/menu.md`): a Menu button and Esc/M; Continue; New
  valley with a confirm step; a fresh seed; the menu pauses; a `?seed=` link for another valley asks first. Title screen ⏳ Q-020
- [x] Forest 1 (PR 17, D-214): plant forests (the first player tool besides land): roots hold soil, shade keeps moisture, flooded
  woods drown; tree marks on the map; `SAVE_FORMAT` 4 (`systems/forest.md` § slices). Planting ⏳ Q-018, pace ⏳ Q-019
- [x] Forest 2 (PR 18, D-215): forests spread, age and die in patches; deadwood feeds the soil; the Forest sheet and F key
- [ ] Learn step

## Later (order to be decided in Design PRs)
- Wetlands and beavers ⏳ Q-002 · Salmon and life in the river · Snowmelt (seasons on the map: Build 32; wildfire and drought: Builds 27 and 28)
- The first scenario ("heal a ruined valley") with a goal and a share card ⏳ Q-004
- Year-500 time-lapse and share image · Daily seeded scenario
- Sound: wind, rain, river (Web Audio)

## Debt
Fixed items move word for word to `archive/roadmap-done.md`.
- ~~A fire step with a 300-cell front: ~0.5 ms unthrottled (spec target 0.3; PR 28).~~ Audit 30: 0.04 ms warm (Node,
  256²); the perf tool was rebuilding the burning list each run. Claude: performance
- At 10× `drawImage` is the top self time (1158 ms in 10 s, Audit 30), and "10× with a fire front" work p95 is 30.6 ms
  (4×, this container): block blits. If a phone shows it: blit only the damaged box of the map sheet too. Claude: code
- A fire reply that lands mid-stroke leaves the trees on its new scar in the main thread's copy until the season's
  trees arrive (a save on hide in that window keeps them). Rare; Claude: code
- Water is drawn one pixel per cell, scaled up: shores look soft and blocky when zoomed in. Vector shore lines and river
  lines that widen with flow (spec § drawing) when Water 2 or a look pass comes. Claude: visual details
- Water hugs the closed side edges in places (they act as walls, Q-007 a). Revisit with Q-007's answer.
- At 390×844 the tool bar wraps to two rows since the Water button (PR 9); the map keeps its size. Claude: UI layout
- Erosion (PR 11): on the water sheet at 10× our work p95 is 8.5 ms (budget 8; was 7.1 in PR 9): the worn land's
  block redraws. If it matters: redraw a block only when on screen, or rebuild its lines in a quieter frame. Claude: code
- At 10× the game's own work per frame is at its 8 ms budget (p95 8.1 ms, Audit 10); the water repaint every 0.2 s
  is the peak. If it creeps over: paint only the rows that changed, or skip the shore check. Claude: code
- Pinch and pan run ~40 fps at 2× pixels on a 4× throttled CPU in headless software drawing (60 at 1× pixels). Check on a
  real phone first; if it shows, stack the contour layer as its own canvas and move it with a CSS transform. Claude: code
- The start soil reads the slope per cell, so test grids (64², 128²) start 23–36% bare against 4–7% at 256² (Audit
  20, D-013). If a smaller map ever ships (Q-003), scale the slope by `MAP_SIZE` / size. Claude: code
- Tree ages save in 8 bits: a stand older than 255 years loads as 255 (rare: old stands fall in gaps). Claude: code
