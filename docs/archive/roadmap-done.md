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
