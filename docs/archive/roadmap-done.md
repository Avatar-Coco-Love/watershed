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
