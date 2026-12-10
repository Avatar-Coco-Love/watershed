# Roadmap

Milestones set the version's minor number (M1 → 0.1.x). Each milestone ends with a **Learn** step (D-006): real people
play it, and the next milestone is checked against what they did. Items marked ⏳ wait on an owner question; the list always
keeps ready items above them.

## M0 Foundations (0.0.x)
- [x] Setup: CLAUDE.md, docs, tests, CI, start-up hook, a seeded topographic map on screen (PR 1)
- [x] Terrain toy: raise and lower land with a brush, contours redraw live; pause and speed, a season clock (PR 2)
- [x] Phone controls pass: pinch zoom, two-finger pan; PC: wheel zoom, middle-button or Alt drag pan; sharp vector contours (PR 3). Real-thumb check waits on the owner
- [x] Save and load one valley (SAVE_FORMAT 1, upgrade path in place) (PR 4). Starting over: New valley in the menu (D-106, Build 16)
- [x] Performance budget: `npm run perf`, budgets in `config.js`; the water step runs in a Web Worker (D-207); pinch
  scales the lines until the view rests; brush frames repaint only what changed (PR 6)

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
- [ ] **Audit 30 (next)**, then **Build 31:** Fire 2 (`fire.md` § what a burn leaves): scars on the Forest sheet,
  regrowth on scars, the balance tool and its numbers
- [ ] **Build 32: each year shows on the map** (D-109): spring high water, autumn colour on woods, winter frost.
  Look details Claude-led; needs a short spec first (in Build 32 or Design 35)
- [x] **Build 16: the main menu with New valley** (PR 16) (D-106, `systems/menu.md`): a Menu button and Esc/M; Continue; New
  valley with a confirm step; a fresh seed; the menu pauses; a `?seed=` link for another valley asks first. Title screen ⏳ Q-020
- [x] Forest 1 (PR 17, D-214): plant forests (the first player tool besides land): roots hold soil, shade keeps moisture, flooded
  woods drown; tree marks on the map; `SAVE_FORMAT` 4 (`systems/forest.md` § slices). Planting ⏳ Q-018, pace ⏳ Q-019
- [x] Forest 2 (PR 18, D-215): forests spread, age and die in patches; deadwood feeds the soil; the Forest sheet and F key
- [ ] Learn step

## Later (order to be decided in Design PRs)
- Wetlands and beavers ⏳ Q-002 · Salmon and life in the river · Snowmelt (seasons on the map: Build 32; wildfire and drought: Builds 27 to 29)
- The first scenario ("heal a ruined valley") with a goal and a share card ⏳ Q-004
- Year-500 time-lapse and share image · Daily seeded scenario
- Sound: wind, rain, river (Web Audio)

## Debt
- A fire step with a 300-cell front: ~0.5 ms unthrottled (spec target 0.3; PR 28). Fine for now; a flat list and no
  closure if fires grow. Claude: performance
- Water is drawn one pixel per cell, scaled up: shores look soft and blocky when zoomed in. Vector shore lines and river
  lines that widen with flow (spec § drawing) when Water 2 or a look pass comes. Claude: visual details
- Water hugs the closed side edges in places (they act as walls, Q-007 a). Revisit with Q-007's answer.
- At 390×844 the tool bar wraps to two rows since the Water button (PR 9); the map keeps its size. Claude: UI layout
- Erosion (PR 11): on the water sheet at 10× our work p95 is 8.5 ms (budget 8; was 7.1 in PR 9): the worn land's
  block redraws. If it matters: redraw a block only when on screen, or rebuild its lines in a quieter frame. Claude: code
- At 10× the game's own work per frame is at its 8 ms budget (p95 8.1 ms, Audit 10); the water repaint every 0.2 s
  is the peak. If it creeps over: paint only the rows that changed, or skip the shore check. Claude: code
- ~~`?seed=` with a different seed replaces the saved valley at the next save (save.md).~~ Fixed in Build 16 (PR 16): the link asks first.
- ~~`yearForest` takes 2.9 ms once a year on a fully wooded 256² valley (PR 18).~~ Fixed in Build 24 (D-220): ~1.0 ms
  (Node, unthrottled), the valley the same. Still over 0.5 ms a season if a year's cost lands in one season. Claude: code
- Pinch and pan run ~40 fps at 2× pixels on a 4× throttled CPU in headless software drawing (60 at 1× pixels). Check on a
  real phone first; if it shows, stack the contour layer as its own canvas and move it with a CSS transform. Claude: code
- ~~`src/main.js` is at 456 of 500 lines.~~ Fixed in Build 23 (D-219): 341 lines, § draw in `src/render/frame.js`.
- ~~Brush held: our work p95 23.4 ms on a 4× throttled CPU (Audit 20; 19.7 in Audit 10, budget 8).~~ Fixed in Build 22
  (D-218): 5.4–7.4 ms. On a phone with 3× pixels the drafts are a third of a CSS pixel: check they still read. Claude: code
- The start soil reads the slope per cell, so test grids (64², 128²) start 23–36% bare against 4–7% at 256² (Audit
  20, D-013). If a smaller map ever ships (Q-003), scale the slope by `MAP_SIZE` / size. Claude: code
- Tree ages save in 8 bits: a stand older than 255 years loads as 255 (rare: old stands fall in gaps). Claude: code
