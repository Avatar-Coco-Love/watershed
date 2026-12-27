# Roadmap archive: done items (moved word for word from ROADMAP.md in Audit 30)

## M0 Foundations (0.0.x)
- [x] Setup: CLAUDE.md, docs, tests, CI, start-up hook, a seeded topographic map on screen (PR 1)
- [x] Terrain toy: raise and lower land with a brush, contours redraw live; pause and speed, a season clock (PR 2)
- [x] Phone controls pass: pinch zoom, two-finger pan; PC: wheel zoom, middle-button or Alt drag pan; sharp vector contours (PR 3). Real-thumb check waits on the owner
- [x] Save and load one valley (SAVE_FORMAT 1, upgrade path in place) (PR 4). Starting over: New valley in the menu (D-106, Build 16)
- [x] Performance budget: `npm run perf`, budgets in `config.js`; the water step runs in a Web Worker (D-207); pinch
  scales the lines until the view rests; brush frames repaint only what changed (PR 6)

## Debt fixed
- ~~`?seed=` with a different seed replaces the saved valley at the next save (save.md).~~ Fixed in Build 16 (PR 16): the link asks first.
- ~~`yearForest` takes 2.9 ms once a year on a fully wooded 256² valley (PR 18).~~ Fixed in Build 24 (D-220): ~1.0 ms
  (Node, unthrottled), the valley the same. Still over 0.5 ms a season if a year's cost lands in one season. Claude: code
- ~~`src/main.js` is at 456 of 500 lines.~~ Fixed in Build 23 (D-219): 341 lines, § draw in `src/render/frame.js`.
- ~~Brush held: our work p95 23.4 ms on a 4× throttled CPU (Audit 20; 19.7 in Audit 10, budget 8).~~ Fixed in Build 22
  (D-218): 5.4–7.4 ms. On a phone with 3× pixels the drafts are a third of a CSS pixel: check they still read. Claude: code
- ~~`fireCounts` (sim/fire.js) is used nowhere yet: Fire 2's balance tool should use it, or remove it. Claude: code~~ PR 31: `tools/fire-run.cjs` uses it.
- ~~At 10× `drawImage` is the top self time (1158 ms in 10 s, Audit 30), and "10× with a fire front" work p95 is 30.6 ms
  (4×, this container): block blits. If a phone shows it: blit only the damaged box of the map sheet too. Claude: code~~
  Build 34 (D-225): `drawImage` 813 → 414 ms in 10 s; fire front work p95 37.0 → 11.3 ms (medians of 3 runs).
- ~~Erosion (PR 11): on the water sheet at 10× our work p95 is 8.5 ms (budget 8; was 7.1 in PR 9): the worn land's
  block redraws. If it matters: redraw a block only when on screen, or rebuild its lines in a quieter frame. Claude: code~~
  Build 34 (D-225): off-screen worn blocks no longer relined; water sheet at 10× work p95 17.3 → 4.6 ms.
- ~~At 10× the game's own work per frame is at its 8 ms budget (p95 8.1 ms, Audit 10); the water repaint every 0.2 s
  is the peak. If it creeps over: paint only the rows that changed, or skip the shore check. Claude: code~~
  Build 34 (D-225): the repaint in four bands, only the changed box; 10× work p95 15.9 → 7.3 ms, gap p95 57 → 24 ms.

## M2 Soil and forest (0.2.x): moved word for word from ROADMAP.md in Design 35
- [x] **Build 16: the main menu with New valley** (PR 16) (D-106, `systems/menu.md`): a Menu button and Esc/M; Continue; New
  valley with a confirm step; a fresh seed; the menu pauses; a `?seed=` link for another valley asks first. Title screen ⏳ Q-020
- [x] Forest 1 (PR 17, D-214): plant forests (the first player tool besides land): roots hold soil, shade keeps moisture, flooded
  woods drown; tree marks on the map; `SAVE_FORMAT` 4 (`systems/forest.md` § slices). Planting ⏳ Q-018, pace ⏳ Q-019
- [x] Forest 2 (PR 18, D-215): forests spread, age and die in patches; deadwood feeds the soil; the Forest sheet and F key

Debt fixed by Build 38 (PR 38, D-227), moved word for word from `ROADMAP.md`:
- Rivers are drawn one pixel per cell, scaled up: blocky when zoomed in (lake shores are lines since Build 37). River
  lines that widen with flow: Shores 2 (`systems/shores.md`, Build 38). Claude: visual details

Debt fixed by Build 39 (PR 39, D-113), moved word for word from `ROADMAP.md`:
- At 390×844 the tool bar wraps to two rows since the Water button (PR 9); the map keeps its size. Claude: UI layout

## M2 Soil and forest (0.2.x), PRs 14 to 30 (moved word for word from ROADMAP.md in Audit 40)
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

- Below 360 px wide (320×568) the compact tool bar still wraps to two rows (D-113); the map keeps its size. Claude: UI layout
  (Debt, fixed in Build 41, D-114)

- A fire reply that lands mid-stroke leaves the trees on its new scar in the main thread's copy until the season's
  trees arrive (a save on hide in that window keeps them). Rare; Claude: code
  (Debt, fixed in Build 43)

## M2 items, PRs 31 to 38 (moved word for word from `ROADMAP.md` in Audit 50)
- [x] Fire 2 (PR 31): scars hatched on the Forest sheet, scars reseed ×2 for 20 years, `tools/fire-run.cjs` (numbers in `fire.md`)
- [x] Seasons on the map 1 (PR 32, D-109, D-223, `systems/seasons.md`): autumn woods, winter frost and ice
- [x] Seasons on the map 2 (PR 33, D-224): spring greens the damp ground, following the water
- [x] Build 34 (PR 34, D-225): 10× back within its work budget: the water repaint in bands, only the changed box; worn land relined only on screen
- [x] Design 35 (PR 35, D-110): played the year round at 390×844; specs for Shores 1 and 2 (`systems/shores.md`); M2's
  Learn prepared (`playtests/m2.md`); fire balance put as Q-027, M3 as Q-028
- [x] Fire balance (PR 36, D-111, owner's pick Q-027 a): `FIRE_STRIKES` 2 → 10 at spread 1.4, measured in `fire.md`;
  Q-026 and Q-028 recorded (D-015, D-112)
- [x] Build 37 (PR 37, D-226): Shores 1, lake shores inked as smooth lines (`systems/shores.md`)
- [x] Build 38 (PR 38, D-227): Shores 2, rivers as smooth lines that widen with flow (`systems/shores.md`)
- A canvas handed back blank at 1× pixels without `contextrestored` is not noticed: its scale is 1 either way, so the
  scale check in `render/frame.js` (B-013) can't see it, and only the next whole redraw paints it (Audit 50). Rare: a
  1× phone short of graphics memory on a browser without the event. Claude: code
  (Fixed in Build 52, PR 52, D-233: every sheet repainted when the page is shown again.)

## M2, PRs 39 to 49 (moved word for word from ROADMAP.md in Design 55)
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

## M2, PRs 50 to 54 (moved word for word from ROADMAP.md in Audit 60)
- [x] Audit 50 (PR 50, D-017): the map draws again in Firefox at a 110% or 175% screen scale (B-014); PRs 41 to 49
  cost no frame time (measured beside Audit 40's build)
- [x] Build 51 (PR 51, D-232): § water sweep moved out of `main.js` into `ui/sweep.js` (434 → 405 lines)
- [x] Build 52 (PR 52, D-233): every sheet repainted when the page is shown again (a 1× canvas wiped without the event)
- [x] Build 53 (PR 53, D-234): § worn land moved out of `main.js` into `ui/wornwork.js` (407 → 400 lines)
- [x] Build 54 (PR 54, D-235): § fire's marks moved out of `main.js` into `ui/firework.js` (400 → 385 lines)

## Debt fixed in Build 61 (moved word for word)
- Pinch and pan run ~40 fps at 2× pixels on a 4× throttled CPU in headless software drawing (60 at 1× pixels). Check on a
  real phone first; if it shows, stack the contour layer as its own canvas and move it with a CSS transform. Claude: code
  Audit 60: 37 fps, gap p95 57 ms, the worst measured miss two audits running: Build 61 takes it.

## M2, PRs 55 to 58 (moved word for word from ROADMAP.md in Build 64)
- [x] Design 55 (PR 55, D-117): played 0.2.54 to Year 11 at 390×844 (and 844×390, 1280×800, 320×568); specs: the
  sheet key (`sheets.md`), How to play and the hints again (`help.md`). No answers in: no question became a decision
- [x] Build 56 (PR 56, D-118): a key for the shown sheet in the hint's place, swatches in the sheet's own colours,
  yielding to the hints; the start view keeps its band for every player
- [x] Build 57 (PR 57, D-117): **How to play** in the menu, key H or ?: touch, mouse and keys, the device's own first
- [x] Build 58 (PR 58, D-117): **Show the first hints again** at the foot of How to play; the save untouched

## M2, PRs 59 to 61 (moved from ROADMAP.md in Build 69)
- [x] Build 59 (PR 59, D-236): § the tree queue moved out of `main.js` into `ui/treework.js` (388 → 377 lines)
- [x] Audit 60 (PR 60, D-119): How to play names the buttons the screen shows (a landscape phone's full bar has no
  sheet or speed step); PRs 51 to 59 cost no frame time (measured beside Audit 50's build)
- [x] Build 61 (PR 61, D-237): smoother pinch and pan: the drawn frame moved by a CSS transform while two fingers are
  down, the bare sheet behind it, drawn sharp at rest or lift (pinch 39 → 60 fps, gap p95 53 → 19 ms); B-016 fixed
- ~~A fire step with a 300-cell front: ~0.5 ms unthrottled (spec target 0.3; PR 28).~~ Audit 30: 0.04 ms warm (Node,
  256²); the perf tool was rebuilding the burning list each run. Claude: performance

## M3, PRs 62 to 65 (moved from ROADMAP.md in Build 71)
- [x] Wetlands 1 (PR 62, D-121, D-238): wetlands form where water stands shallow and slow on soaked ground for 3 years
  (1.9 to 4.4% of a valley, mostly by lakes and streams), drawn as marsh tufts over a faint wash; saved (format 6)
- [x] Wetlands 2 (PR 63, D-239): a sponge (dries half as fast; dry summers keep 11 to 14% more water), twice the
  flood silt, a firebreak (no wetland burns), no new trees; trees already there: Q-032
- [x] Meanders 1 (PR 64, D-240): on the plain a bend's outer bank wears and the river lays it by the inner bank;
  soil kept exactly. Bends shift about a cell off their old course and hold there (the stream's own wear refills the cut)
- [x] Design 65 (D-241): specs `systems/beavers.md` and `salmon.md`; Shared picks Q-033 to Q-037

## M3, PRs 66 to 69 (moved from ROADMAP.md in Build 71)
- [x] Beavers 1 (PR 66, D-242): up to 3 colonies come to wooded gentle streams (8 to 26 years after a wood is
  planted) and keep a dam; marsh grows round most ponds; format 7. A dam that leaks: Q-038
- [x] Beavers 2 (PR 67, D-243): they eat the wood, leave after 14 to 61 years, rings and Invite; format 8. Q-039
- [x] Salmon 1 (PR 68, D-244): the run from the mouth to shaded clean gravel, red chevrons in autumn; format 9. Q-040
- [x] Salmon 2 (PR 69, D-245): red rings where salmon nearly reach gravel, Invite brings them over; spawned fish feed
  the banks (soil, faster woods), shown as red dots; format 10

## From Later, replaced by the Scenarios item in M3 (moved from ROADMAP.md in Build 71, D-126)
- The first scenario ("heal a ruined valley") with a goal and a share card ⏳ Q-004

Moved from `ROADMAP.md` in Design 75:
- [x] Audit 70 (D-246): a reload keeps the flow, the red rings and fed banks (format 11); rings and dots read at 320 px

Moved from `ROADMAP.md` in Build 76:
- [x] Meanders 2 (PR 71, D-247): the outer edge is scoured as well as the bank: bends travel near D-122's speed for
  the first decades, then settle (2.6 to 3.5 cells off by Year 300, was 1.2 to 1.7); more oxbows and marsh in them
- [x] A dam leaks a little (PR 74, D-248): 0.05 of the water above each dam cell seeps below each step
- [x] Sound 1 (PR 72, D-127): wind in the trees and over the heights, rain and river read from the map; mute (menu, N)
- [x] Sound 2 (PR 73, D-128): fire, flood, beaver and salmon sounds, rate-limited and pooled; volume in the menu

## Debt fixed in Build 77 (PR 77, D-253; moved word for word)
- At 10× on a grown, planted valley the tree-mark queue holds ~150 blocks (one a frame, so marks lag ~2.5 s) while
  seasons pass each second (Audit 70, No. 1 Year 20). Reline more than one block a frame when the queue is long, or
  only blocks whose marks changed by a step. Claude: code

## M3, PRs 75 to 77 (moved word for word in Audit 80)
- [x] Design 75 (D-126): the links mapped (`systems/links.md`): 7 loops close, 5 open; Links 1 to 3 specced (order:
  Q-042); Scenarios specced (`systems/scenarios.md`; frame Q-043, story Q-004); why bends settle (D-249)
- [x] Build 76 (D-250): two tries (a capped beach; the scour reading the bed along the river) kept bends no faster;
  both off. The wash fills every bed: Links 2 (floods scour the beds, Q-042 b) is the way left
- [x] Build 77 (D-253): tree marks keep up at 10× (Debt): unchanged blocks passed over, a long queue relines 2×2

## Debt partly fixed in Audit 80 (moved word for word; the main plate is now in `npm run touch`)
- `npm run touch` opens no menu plate; How to play's sizes are checked in `help.test`, the confirm plate by hand
  (Audit 60). Add the menu's three plates to the tool if a plate ever changes size. Claude: tools

## Moved in Build 83 (M3, PRs 78 to 82)
- [ ] Links 1 to 3 (`links.md`, order Confirmed D-252): 78 woods soak the rain (built); 79 floods scour the beds (built); 81 a long
  drought thins young woods (built, D-257)
- [x] Snowmelt 1 (PR 82, D-258): snow on the heights melts into the streams through spring (`systems/snowmelt.md`)

## Debt closed in Build 83 (moved word for word; D-261: both switches retried, still off)
- Bends slow after about Year 100 (D-247): the beds filled. Links 2 (D-255) halves the beds; travel Years 100 to 300
  mean 0.07 → 0.31 cells in 25 years, still under D-122's ~1. Retry D-250's two switches on the scoured beds. Claude: code

## Moved in Design 85 (word for word)
- [x] Build 83: retry D-250's two bend switches on the scoured beds (D-255; Debt's bends line, moved word for word to `archive/roadmap-done.md`): neither helps, both stay off (D-261)
- [ ] Snowmelt 2 (PR 84, Q-044 a, D-260): woods shade the snow, it melts later under a closed wood (`systems/snowmelt.md`)
(Snowmelt 2 was built and merged in PR 84, 0.3.84, D-262.)

## Moved in Build 89 (word for word)
- [x] PRs 83 and 84 (bends retry, Snowmelt 2): moved word for word to `archive/roadmap-done.md` in Design 85
- [x] Design 85: specs for 86 to 88; 88 is Time-lapse 2 (D-263 to D-265)
- [x] Snowmelt 3 (PR 86, D-266, Q-044's b, D-263): a wet spring pulls the thaw forward, the melt floods at once (`systems/snowmelt.md` § Snowmelt 3)
- [x] Time-lapse 1 and the share picture (PR 87, D-264): frames every 10 years, the lapse at Year 500 (`systems/timelapse.md`)
- [x] Time-lapse 2 (PR 88, D-265, D-268): the years that mattered on the scrub bar (`systems/timelapse.md`)
- [ ] Time-lapse 3 (PR 89, D-268): Map / Forest / Water in the lapse. PR 90 is an Audit.
(Time-lapse 3 was built in PR 89, 0.3.89, D-270.)
From Later:
- Snowy and thin winters from the seed (Q-044 c, not picked first) · Daily seeded scenario
- Bends after Year 100 travel ~0.4 cells in 25 years, under D-122's ~1 (D-261): a Design PR could look for the cause

## Debt fixed in Build 92 (PR 92, D-272; moved word for word)
- How to play reads the bar once per opening: a phone turned while the page shows keeps the other bar's two touch
  rows until it is opened again (Audit 60, D-119). Claude: wording

## Debt fixed in Build 94 (PR 94, D-274; moved word for word)
- The wheel and a mouse pan still redraw each frame (lines scaled, D-207); the pinch glides (D-237). If a PC trackpad
  shows a hitch, give them the same glide. Claude: code

## M3 lines done in PRs 90 to 94 (moved word for word in Design 95)
- [x] Audit 90: four sweeps (LOG)
- [x] Snowy and thin winters from the seed (PR 91, Q-044 c, D-271): Snowmelt 4 in `systems/snowmelt.md`
- [x] How to play follows a turned phone (PR 92, D-272; its Debt line moved word for word to `archive/roadmap-done.md`)
- [x] Bends' cause (PR 93, D-273): the count, not the bends; per 25-year window they keep ~1.5 cells after Year 100
- [x] The wheel and mouse pan glide like the pinch (PR 94, D-274; its Debt line moved word for word to `archive/roadmap-done.md`)

## Debt fixed in Build 96 (PR 96, D-276; moved word for word)
- The Worker's autumn step reaches 64 ms unthrottled (Audit 70, 256²: `fishRings` tries up to `SALMON_RING_TRY` ways),
  ~250 ms on a 4× phone: the water lags a beat, the frames don't. The main-thread stand-in would hitch. Claude: code.
  Design 95 measured 10 to 18 ms (fishRings 3 to 7 of it); Build 96 takes it

## M3 lines done in PRs 75 to 98 (moved word for word in Build 98)
- [x] PRs 75 to 77 (Design 75 to Build 77): moved word for word to `archive/roadmap-done.md` in Audit 80
- [x] PRs 78 to 82 (Links 1 to Snowmelt 1): moved word for word to `archive/roadmap-done.md` in Build 83
- [x] PRs 83 to 89 (bends retry to Time-lapse 3): moved word for word to `archive/roadmap-done.md` in Build 89
- [x] PRs 90 to 94 (Audit 90 to the wheel's glide): moved word for word to `archive/roadmap-done.md` in Design 95
- [x] Design 95: picks Builds 96 and 97 from Debt, both Claude-led, needing nothing from the owner (D-275, `systems/upkeep.md`)
- [x] Build 96: the autumn step's red rings cost less (PR 96, D-276; its Debt line moved word for word to `archive/roadmap-done.md`)
- [x] Build 97: § sheets moves out of `src/main.js` into `src/ui/sheets.js` (PR 97, D-277)
- [ ] Build 98: the Plant dab moves out of `src/main.js` (`systems/upkeep.md` § Build 98). Ready, Claude: code

## Debt fixed in Build 98 (PR 98, D-279; moved word for word)
- `src/main.js` is at 399 of 500 lines (Build 97; 429 at Audit 90; Build 42 moved § save and the menu's address helpers out, Build 44 § shores'
  timing, Build 51 § water sweep, Build 53 § worn land, Build 54 § fire's marks, Build 59 § the tree queue). Next near
  the cap: the Plant dab into `src/ui/` (Build 98); § sheets moved in Build 97. Claude: code

## Debt fixed in Build 99 (PR 99, D-280; moved word for word)
- The autosave's largest slice is the storage write itself: 13–16 ms at 4× (Audit 40; the encoding slices are 1–8 ms,
  JSON text ~10 ms); 28 ms at 1.41 MB once the flow is saved (Audit 70, D-246). It can't be sliced; if a phone shows a hitch every 5 s, save less often at 10× or only on change.
  Claude: code

## Debt fixed in Build 101 (PR 101, D-281; moved word for word)
- Tree ages save in 8 bits: a stand older than 255 years loads as 255 (rare: old stands fall in gaps). Claude: code

## Debt fixed in Build 103 (PR 103, D-283; moved word for word)
- `npm run touch` opens the menu's main plate (Audit 80) and the time-lapse plate (Audit 90), and shows every line of the clock plate (Audit 100, checked); How to play's sizes are checked in `help.test`, the confirm
  plate by hand. Add those two to the tool if a plate ever changes size. Claude: tools

## Moved in Build 104 (word for word from ROADMAP M3)
- [x] Build 98: the Plant dab moves out of `src/main.js` into `src/ui/plant.js` (PR 98, D-279; its Debt line moved word for word)
- [x] Build 99: the autosave saves only when something changed, and less often at 10× (PR 99, D-280; its Debt line moved word for word)
- [x] Audit 100: four sweeps of PRs 91 to 99; the touch tool shows the winter line, now checked (PR 100)
- [x] Build 101: tree ages beyond 255 years survive a save (PR 101, D-281, `SAVE_FORMAT` 13; its Debt line moved word for word)
- [x] Build 102: Today's valley, a daily seed everyone shares (PR 102, D-282, `systems/today.md`; Q-046, Q-047 queued)
- [x] Build 103: `npm run touch` also checks How to play and the confirm plate (PR 103, D-283; its Debt line moved word for word)
- `src/main.js` is 389 lines, one under the `docs.test` soft cap (390): the next PR that grows it fails. The layout
  move (Build 107) takes § layout out (`systems/upkeep.md`). Claude: code

## Moved in Build 112 (word for word from ROADMAP M3 and Debt)
- [x] Build 104: the first time each sheet shows, a plate says what it shows and how to get back to the map
  (PR 104, D-284, D-285, `systems/views.md`). From the owner's playtest of 0.3.103 (D-284, owner: build them now):
- [x] Design 105: specs for the sea arrows (`systems/views.md`, D-286), the salmon "what's missing" notes
  (`systems/salmon-notes.md`, D-287) and sea-reaching start valleys (`systems/sea.md`, D-288, Q-048), measured with
  `tools/sea-run.cjs` (PR 105). Build order (Claude-led pick, D-288):
- [x] Build 106: the sea arrows: strong ink on rivers whose water reaches the mouth, faded on those that end in a
  lake (`systems/views.md` § the sea arrows; PR 106)
- [x] Build 107: § layout and § start view move out of `src/main.js` into `src/ui/layout.js` (PR 107; main.js 347
  lines, cap 360; its Debt line moved word for word)
- A note told while a sheet's first-time plate shows can be missed at 10× (Audit 110): Build 112. Claude: UI
- B-025: after a mouse click on a bar button, Space presses it again instead of pausing (Build 112). Claude: UI

## Moved in Design 115 (word for word from ROADMAP M3)
- [x] Build 108: salmon "what's missing" notes, one need now and then (`systems/salmon-notes.md`; PR 108,
  `ui/needs.js`)
- [x] Build 109: sea-reaching start valleys (`systems/sea.md`; `SAVE_FORMAT` 14 keeps old valleys' start land;
  PR 109: 24 of 32 at Year 10, D-290, Q-049)
- [x] Audit 110: PRs 101 to 109; the salmon note told last year's need (B-023), notes lasted 1 s at 10× (B-024); PR 110
- [x] Build 111: the goals' machinery, `src/sim/goals.js` (`systems/scenarios.md` § checking, D-292; PR 111)
- [x] Build 112: a note waits for a sheet's first-time plate (`systems/views.md`, last section, D-293; PR 112)

## Moved in Build 117 (word for word from ROADMAP M3)
- [x] Build 114: Space always pauses, also after a click on the bar (B-025, `systems/help.md`, last section; PR 114)
- [x] Design 115: played 0.3.115 as a new player; picked and specced 116 to 119 (D-298). None needs the owner
- [x] Build 116: bots on the stocked salmon's numbers, 32 seeds (`systems/stocked.md`; D-295)

## Moved in Build 119 (word for word from ROADMAP M3)
- [x] Build 117: every tap gets an answer: replies and news show over the first-minute hints (B-027), Plant says why
  no tree took, Plant always starts on Planting (`systems/replies.md`, D-300; PR 117)
- [x] Build 118: your salmon tell you how they fare: a true reply for each lake, news when they dwindle, fill the lake
  or leave for the run, paler fish where it does not suit them (`systems/stocked.md`, D-301; PR 118)

## Moved in Audit 120 (word for word from ROADMAP M3 and Debt)
- [x] Build 119: lake salmon feed the trees on their shore, not the soil, which shrank the lakes (D-299, D-303;
  `systems/stocked.md`, last section; PR 119). The run is done
- **For Audit 120:** placing the fish (`stockSpots`) takes 11 to 33 ms with all 24 stocks in (LOG PR 118), and it runs on
  the main thread at each tap that puts salmon in: a dropped frame or two on a phone. Once a season it runs in the Worker. Claude: code
- **For Audit 120:** `npm run perf` has no scene with stocked fish, so drawing them has never been measured. Claude: tools

## Moved in Build 121 (word for word from ROADMAP M3)
- [x] Audit 120: PRs 111 to 119 (B-029 to B-031 fixed, B-032 found; PR 120)
- [ ] Build 121: meadows that look like land: the filled lake beds lose their straight 45° contour lines (land 3;
  `systems/meadows.md`)

## Moved in Build 122 (word for word from ROADMAP M3; 122 was built, off: D-308)
- [x] Build 121: curved meadows (land 3): built, off, missed its river gate; Q-059 (`systems/meadows.md`; PR 121)
- [ ] Build 122: no more towers by the lakes (B-032; Claude: a bug; needs nothing from the owner). `scourBeds` (`sim/scour.js`) drops all
  the soil a flood picks up on the one cell where the channel slows. Lay it over the slack cells there instead, lowest first, never above the
  lowest dry bank; every grain kept, `SCOUR_RATE` as it is. Ship if, on 32 untouched valleys to Year 60, no cell stands half
  a contour line (0.02) over all four neighbours (now 6 of 8 valleys by Year 14), and rivers to the sea, the first run and bends moved stay within a tenth
  (new valleys are still land 2; today's novice numbers: `systems/meadows.md`);
  else report. A saved valley's towers: worn down over some years, or left; say which. A test that fails on 0.3.121

## Moved in Build 124 (word for word from ROADMAP M3)
- [x] Build 123: curved meadows (land 3) at 6e-4, on for new valleys (Q-059 a, D-309; `systems/meadows.md`; PR 123)
- [ ] Build 124: the towers' fix, second try (B-032; Claude: a bug; needs nothing from the owner; `systems/erosion.md` § towers).
  What finds no room in the slack water stays on the river's bed today (36% less is scoured). Send it on down the river to the next
  slack water, or out at the mouth, instead. Measure on the new land (land 3; `tower-run.cjs` runs it by default). Judge it on seeds 129 to 256, not looked at yet, today against new, to Year 60, both bots:
  no towers (a cell over 0.02 above all four neighbours) in any valley; rivers to the sea at Years 10, 30 and 60, the first run and the
  cells rivers moved onto each within a tenth. Then switch it on; else keep it off and report (the owner's choice, D-310)
- [x] Build 125: faster valley testing (the owner asked, D-312; Claude: tools; needs nothing from the owner). Build 124 took hours, most of it
  waiting for valleys. Big sweeps run on GitHub Actions (split over machines, results as a file); a small screening run first (stop a poor
  version early); saved baseline results, so today's game is not run again each time; a 60-minute limit per PR; tests sized to what is
  at stake, written into `ORCHESTRATION.md`. Tools to start from: `tools/tower-run.cjs`, `tools/tower-gates.cjs`, `tools/sea-run.cjs`

## Moved in Design 126 (word for word from ROADMAP M3)
- [x] Build 125: moved word for word to `archive/roadmap-done.md`. Built: `systems/sweeps.md`
- [ ] Design 126: the Design turn moved from 125 (D-312): specs for the next 3 to 5 items (each says what testing it needs; `ORCHESTRATION.md`)

## Moved in Build 127 (word for word from ROADMAP M3)
- [ ] Build 127: rivers there when a paused valley opens (B-033), and smooth up close (`systems/river-lines.md`). `npm test`, one `npm run perf`; no sweep

## Moved in Build 128 (word for word from ROADMAP M3)
- [ ] Build 128: salmon notes that agree, and say when a run ends (`systems/salmon-notes.md` § Build 128). `npm test`, a screen of 8 seeds

## Moved in Build 129 (word for word from ROADMAP M3)
- [ ] Build 129: a line the first time a flood, dry year, fire, marsh or snow comes (`systems/happenings.md`). `npm test`; no sweep

## Moved in Audit 130 (word for word from ROADMAP M3)
- [ ] ⏳ The towers' fix on, or a third try (B-032; the owner's go-ahead, Q-062; `systems/erosion.md` § towers)
- [ ] Audit 130 (`ORCHESTRATION.md`)

## Moved in Build 131 (word for word from ROADMAP M3)
- [x] Audit 130: the map keeps up at 10× (B-034, D-315)
- [ ] Build 131: the towers' fix on (B-032; the owner's yes to Q-062; `systems/erosion.md` § towers)
- [ ] Build 132: the map's signs, in How to play (`systems/happenings.md` § Build 131). `npm test`, `npm run touch`; no sweep
- The seventh run of 6 (D-297), PRs 114 to 119 (done):
- [x] PRs 117 and 118: moved word for word to `archive/roadmap-done.md` in Build 119
- [x] Build 119: moved word for word to `archive/roadmap-done.md` in Audit 120. The run is done

## Moved in Build 132 (word for word from ROADMAP M3)
- [ ] Build 132: beavers you can see: a swimming beaver, a bigger dam and lodge, news that points (D-317; `systems/beaver-look.md`)

## Moved in Build 133 (word for word from ROADMAP M3)
- [ ] Build 133: the Animals button, Salmon | Beavers above it (D-318; `systems/animals.md`)

## Moved in Build 134 (word for word from ROADMAP M3)
- [ ] Build 134: the map's signs, in How to play (`systems/happenings.md` § Build 134). `npm test`, `npm run touch`; no sweep

## Moved in Design 135 (word for word from ROADMAP M3)
- [x] Build 132: moved word for word to `archive/roadmap-done.md`. Built: `systems/beaver-look.md`
- [x] Build 133: moved word for word to `archive/roadmap-done.md`. Built: `systems/animals.md`
- [x] Build 134: moved word for word to `archive/roadmap-done.md`. Built: `systems/happenings.md`
- [ ] Design 135 (`ORCHESTRATION.md`)

## Moved in Build 136 (word for word from ROADMAP M3)
- [ ] Build 136: fire and salmon news show you where (`systems/news.md`)

## Moved in Build 137 (word for word from ROADMAP M3)
- [x] Build 128: moved word for word to `archive/roadmap-done.md`. Built: `systems/salmon-notes.md`
- [x] Build 129: moved word for word to `archive/roadmap-done.md`. Built: `systems/happenings.md`
- [x] Build 136: moved word for word to `archive/roadmap-done.md`. Built: `systems/news.md`
- [ ] Build 137: the time-lapse ends today (`systems/valley-now.md` § Build 137)
- [ ] Build 138: how the valley fares, in the Menu (`systems/valley-now.md` § Build 138)
- [ ] Build 139: B-035, thin lines after a stroke (Debt, below); then Audit 140
- **B-035** (Audit 130): in a grown wood at 10×, lines round a finished stroke can stay thin for many seconds: `main.js` § loop gives
  `sharpQueue` a turn only when no land, trees or shores wait. A pause, or the block's next redraw, puts them right. Build 139: `sharpQueue` gets every fourth free frame; `npm run perf` before and after. Claude: code

## Moved in Audit 140 (word for word from ROADMAP M3 and Debt)
- [ ] Audit 140
- **B-036** (Build 137): two news marks off the screen the same way stand on one spot at the edge; the later hides the other (`ui/points.js`). Claude: code
- `src/config.js` is at 499 of its 500 lines (Build 139): the next PR that adds a number splits it by topic. Claude: code
- [x] PRs 62 to 65 (Wetlands 1 to Design 65): moved word for word to `archive/roadmap-done.md` in Build 71
- [x] PRs 66 to 69 (Beavers 1 to Salmon 2): moved word for word to `archive/roadmap-done.md` in Build 71
- [x] Audit 70: moved word for word to `archive/roadmap-done.md` in Design 75
- [x] PRs 71 to 74 (Meanders 2 to a leaking dam): moved word for word to `archive/roadmap-done.md` in Build 76
- [x] PRs 75 to 97 (Design 75 to Build 97): moved word for word to `archive/roadmap-done.md` (the last in Build 98)
- [x] PRs 98 to 112 (Build 98 to Build 112): moved word for word to `archive/roadmap-done.md` in Builds 104 and 112 and Design 115
- [x] PRs 114 to 116 (Build 114 to Build 116): moved word for word to `archive/roadmap-done.md` in Build 117

Moved from `ROADMAP.md` in Build 143, word for word:
- [x] Audit 140 (B-036 to B-038; D-321)
- [x] Build 141: the beavers' circles stay put, and only yours count (playtest; `systems/beaver-rings.md`, D-322, D-323)
- [x] Build 142: a year at 1× lasts 2 minutes, and a 30× speed (playtest; `systems/time.md`, D-324)
