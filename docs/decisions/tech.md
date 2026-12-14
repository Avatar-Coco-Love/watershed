# Decisions: tech (D-200 to D-299)

The simulation's systems (water, erosion, weather) moved word for word to `sim.md` in PR 12 (this file neared its cap). Drawing decisions (D-204, D-209, D-210, D-218, D-219)
moved word for word to `drawing.md` in Audit 30.

### D-200 Plain JS + Canvas 2D, no build step, no runtime dependencies (owner, 2026-12-06)
The simulation runs in pure modules (`src/sim/`) that can move into a Web Worker. Not chosen: WebGL (kept as a later option if
drawing gets slow), Godot (heavy web builds on phones, a build step).

### D-201 Tests: Node's built-in runner style, Playwright for the browser
`npm test` runs `tests/run.cjs`: every `tests/*.test.cjs`, one dot each, detail only on failure (Gloamdeep D-981: full output
once put 436 KB into a conversation). Playwright is the only dev tool, installed in CI and already present in cloud sessions.

### D-202 The map is a seeded heightmap drawn as contour bands
`src/sim/terrain.js` makes the land from a seed (value noise, several octaves, a valley carved down the middle).
`src/render/map.js` draws elevation tints, hill shading and contour lines every `CONTOUR_STEP`. Not chosen: tiles, sprites.

### D-203 The clock and the brush run on real seconds, each frame capped
The season clock advances by real seconds × speed; the brush by real seconds only, so shaping works while paused. Each frame
counts at most 0.25 s, so a hidden tab or a stalled phone never jumps time. Not chosen: a fixed-step game tick for the clock
(comes with the water simulation in M1, when the sim needs equal steps); brush strength scaled by game speed (10× would
make the brush ten times harder to control).

### D-205 One valley saved in localStorage as SAVE_FORMAT 1 (Claude-led, PR 4)
`src/sim/save.js` (pure) writes JSON: format, version, seed, size, the clock, and the heights as base64 Uint16 (steps of
1/65535; 175 KB for 256²). `src/ui/store.js` wraps localStorage in try/catch. Saved after a stroke, button or key (at
most every 0.5 s), every 5 s while the clock runs, and when the page is hidden or closed. On start the save loads unless
`?seed=` names another valley. Older formats pass through `UPGRADES[n]` step by step; newer or broken saves are refused
and a fresh valley starts. Not chosen: Float32 heights (twice the size, no visible gain); only the seed plus a list of
brush strokes (replay grows without end and breaks when brush numbers change); IndexedDB (async, more code, not needed
at this size). Cost: ~10 ms per save on a 4× throttled CPU; move it into the sim worker if the budget PR needs it.

### D-207 A performance budget, the water step in a Web Worker, lines scaled while the view moves (Claude-led, PR 6)
`npm run perf` (`tools/perf.cjs`) measures the game at 390×844, 2× pixels, on a 4× throttled CPU: idle, brush held,
pinch and pan, 10×, and 10× with the water step. Budgets live in `config.js`: frame gap p95 ≤ 20 ms, the game's own
JavaScript p95 ≤ 8 ms a frame, one 256² water step ≤ 16 ms. Measured: a step costs 8 to 12 ms there, so 30 a second at
10× on the main thread puts our work p95 at 13 ms; in a module Worker (`src/sim/worker.js`) the main thread stays at
0.8 ms and the Worker keeps up. So the water step runs in the Worker; the clock and brush stay on the main thread.
While a pinch, pan or wheel moves the view, the contour layer is scaled as an image and re-stroked sharp 150 ms after the
view rests; brush frames repaint only the damaged screen box. Frame timing is a tool, not a CI test. Not chosen: water
on the main thread with fewer steps (changes the valley with speed, breaks D-206); a smaller valley (Q-003 is the
owner's); re-stroking contours every pinch frame (184 ms p95 throttled); a timing test in CI (runners vary too much).

### D-220 A forest year visits only living cells and hashes each draw's shared start once (Claude-led, PR 24)
`yearForest` took 2.9 ms on a wooded 256² (PR 18, Debt). Age, death and rot now run only on cells with trees or
deadwood, listed in the spread pass (a cell seeded from bare ground needs none of them that year); the 4 neighbours
are unrolled; `hashStart`/`hashMore` split `hash32` so (seed, salt, year) is hashed once. The valley is bit for bit the
same, checked against the plain version kept in `tests/forest-plain.cjs`. Measured 1.4–1.7 → 1.0 ms (wooded 256²).
Not chosen: a list of living cells kept up to date by planting, growth and loading (more state to save and keep right
for a pass that already reads every cell); a cheaper draw per cell (changes every valley); running the year less often.

### D-222 The autosave runs in slices, one a frame (Claude-led, Audit 30)
Audit 30 found each save took ~75–85 ms on a 4× throttled phone (256², all five layers encoded, then written): a
visible hitch every `AUTOSAVE_SECONDS` while the clock runs. `saveSteps` (sim/save.js) copies the valley, then
encodes one layer, its base64 and the JSON a slice at a time (13 slices, the largest ~10 ms); the game runs one slice a
frame and writes on the last. Hiding, closing and the menu still save at once (`makeSave` runs every slice). The save
is byte for byte the same (test). Not chosen: encoding in the Worker (it has the freshest valley, but the save on
hide must stay synchronous, so two paths); a longer autosave gap (the same hitch, less often); a Uint16Array view in
place of the DataView (endianness; the sqrt is most of the cost).

### D-228 Save timing lives in `ui/saver.js`; the menu's address helpers in `ui/menu.js` (Claude-led, PR 42; D-222)
`src/main.js` was at 463 of 500 lines (Audit 40). `makeSaver(parts)` now holds the save state (`changed`, `since`,
the sliced `saving`) and its rules: `save()` at once, `slice()` one a frame, `due(idle, paused)` for the loop. The
menu's `start` (reload on a new seed) and `kept` (tidy the address) became defaults inside `makeMenu`, and
`tidyAddress` is exported for the start-up link check. `opened()` stays in `main.js`: it ends a held brush or stroke,
which only `main.js` owns. 462 → 440 lines; no change in play (`saver.test`, headless, 9 checks). Not chosen: moving
`opened()` too (it would need the brush, stroke and frame passed in, more wiring than it saves); one `ui/keep.js` for
both (two topics in one file).

### D-229 Shore timing lives in `ui/shorework.js` (Claude-led, PR 44; D-226, D-228)
`src/main.js` was at 441 of 500 lines. `makeShoreWork(shores, { onScreen, relines, full })` now holds the water waiting
to be taken, the take in rows, the turn that gives shores every other free frame, and the river relining every
`RIVER_RELINE_EVERY` turns: `give(water)` when a sweep ends, `setNow(water)` for a whole repaint, `due`, `turn()` and
`move()` for the loop. The loop's choice of what each frame does stays in `main.js`. 441 → 420 lines; no change in play
(`shorework.test`, headless with a fake clock, 9 checks). Not chosen: moving § water sweep first (it shares the water
canvas, sheet and frame with half of `main.js`, more wiring); folding the timing into `render/shores.js` (that file
traces lines; when to do so is the game loop's business, as with `ui/saver.js`).

### D-232 The water sweep lives in `ui/sweep.js` (Claude-led, PR 51; D-229)
`src/main.js` was at 434 of 500 lines. `makeSweep` now holds the sweep under way, the painting of a band on each sheet,
the pixels last copied to the water canvas and `put`; `main.js` says what a sheet is painted from (`paintWater`) and
turns the damaged cells into a screen box. 434 → 405 lines; no change in play (`sweepwork.test`, headless, 10 checks).
Not chosen: moving the screen box in too (it would need the view); moving `paintWater` (it reads half of `main.js`).
