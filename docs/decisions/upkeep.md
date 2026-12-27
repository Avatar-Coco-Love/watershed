# Decisions: upkeep (the cost of a step, the size of a file)

### D-275 Design 95 picks Builds 96 and 97 from Debt (Claude: code, Design 95)
The fifth run of 6 is done (D-269) and no owner answer has come in since; Scenarios (Q-004), the share picture's line
(Q-045) and the M2 share step still wait on the owner. The next two PRs must need nothing from the owner, so both come
from Debt, both Claude-led: Build 96 makes the autumn step's red rings cheaper (measured: `fishRings` is the largest
part of a 10 to 18 ms step, its whole-map loops not its climbs); Build 97 moves § sheets out of `src/main.js` (429 of
500 lines) to leave room for Scenarios, with a 400-line check. Specs: `systems/upkeep.md`.
Not chosen: the autosave's write slice (Debt says act only if a phone shows a hitch: no report yet); tree ages past
255 years (rare, needs a save format bump for little); `npm run touch` gaining How to play and the confirm plate (only
needed if a plate changes size); a daily seeded valley from Later (its goals are Scenarios', owner-led, Q-004);
another bends try (D-273 found nothing to fix).

### D-276 Build 96: the red rings' search cut, same rings (Claude: code, Build 96)
`fishRings` keeps its result and drops its whole-map loops: each try climbs from its ring alone (`salmonWay`'s
`starts`; the way is closed under the leap) and counts gravel only among the cells it adds (`added`); the gravel above
a step counts only the cells the wider climb added; patches of water off the way are labelled only if a cell lies
within SALMON_NEAR of the way (a mask from two sliding passes), and only their edge cells in reach look round them
(the nearest pair always has an edge cell; ties go to the lowest way cell, as before). Proof: `ringspeed.test` against
Build 95's copy (`tests/rings-plain.cjs`), 300 of 300 autumns; timing: `tools/ring-time.cjs`.
Not chosen: looking round every way cell (the old way: 4,400 way cells on seed 1), or round every patch cell (worse on
valleys with big lakes and a short way, seed 4: 12,000 patch cells); a cache of the way between autumns (the land
changes every step); sharing `yearSalmon`'s way with `fishRings` (only when nothing is invited; under 0.1 ms).

### D-277 Build 97: § sheets in `src/ui/sheets.js` (Claude: code, Build 97)
`makeSheets` owns the shown sheet, the arrows and the start land; main.js passes `water`, `sweeper`, `fr` and the
time-lapse's `gotBase` as getters, since they are made after it, and keeps `paintWater`. main.js is 399 lines; a
`docs.test` soft cap keeps it under 400 (lines counted as `wc -l` does).
Not chosen: moving `paintWater` too (it reads the water clock's state, kept in main.js by the spec); making the sheets
before the sweep (the sweep would still need a getter); a cap at 390 (the spec's target, not its test).

### D-279 Build 98: the Plant dab in `src/ui/plant.js` (Claude: code, Build 98)
`makePlant` owns the stroke's dabs: `dab` plants at once (the marks, the Forest sheet if it shows, the lines), `send`
gives them to the Worker on release, `clear` drops them when a pinch takes the stroke back, `takesAt` reads a screen
point for the Plant ring. main.js passes `soil` (its depth is replaced each season), `water` as a getter and the
Forest sheet's repaint; it keeps the stroke's box. main.js 399 → 389 lines; the `docs.test` cap is now 390. New
headless `plant.test`.
Not chosen: moving the stroke itself (`press`, `release`, `cancel`) too (it is the land's stroke as much as the
Plant tool's); the Forest repaint inside the module (it would need the water canvas and `compose`).

### D-280 Build 99: the autosave saves less (Claude: code, Build 99)
`ui/saver.js` writes a save only when its text differs from the last one written (`last`, `writes`); at the fastest
speed the running clock saves every `AUTOSAVE_FAST_SECONDS` = 15 (5 at 1× and 3×). Measured at 4× throttle, seed 1:
10× 12 → 4 writes a minute; paused with a key a second 60 → 2. Hide and close still save at once.
Not chosen: a hash of the text (cheaper to keep, a collision could skip a real save); only saving once the clock has
moved (a stroke while paused is a change too); slicing the write itself (storage has no partial write).

### D-281 Build 101: tree ages saved in 16 bits (Claude: code, Build 101)
`SAVE_FORMAT` 13 saves `forest.age` as whole years in a Uint16 each (to 65535, base64, as the heights), so a stand
past 255 years keeps its age. `UPGRADES[12]` widens a format-12 save's 8-bit ages (255 at most) to 16 bits; ages it
can't read pass through and the load drops only the trees, as before. ~87 KB more for a 256² save.
Not chosen: a separate high-byte field beside the 8-bit ages (two fields for one number); reading both shapes in
`readSave` without an upgrade step (against the save rules); a cap at 1000 years in 10 bits (no real saving in base64).

### D-283 Build 103: `npm run touch` opens every step of the menu (Claude: tools, Build 103)
The tool opens each menu step in turn (main, How to play, and the confirm plate as New valley, Today's valley and a
link ask it) through `window.__ws.menu`, at all 7 sizes, and reports per step: the plate off screen, a line past its
edge, a button under 44 px, or one the plate can't scroll to. `docs.test` reads the steps from `show()` in
`ui/menu.js` and fails if the tool's `STEPS` lacks one, so a new step can't be left out (a rule broken twice: the
clock line in Audit 100, the confirm plate here). Next up Build 104 moves § layout out of main.js (389 of 390 lines).
Not chosen: tapping through the menu's buttons (the link step has no button; `help.test` already taps); a separate
test that runs the tool in `npm test` (two minutes more per run; the tool stays an Audit sweep).

### D-313 Sweeps: GitHub's machines, a pushed request, results read from the log (Claude: tools, Build 125; the owner's five points, D-312)
`tools/sweep.cjs` and `sweep.yml` (`systems/sweeps.md`). Saved by a key of the rules, the numbers, the tool and the settings, 90 days on GitHub.
Not chosen: results committed to a branch (needs a token that may write); artifact files (this container cannot download them); starting
by hand only (possible once on `main`); saving each valley by itself (finer, but no sweep yet asked for half of another); rewriting every tool now.

### D-315 Worn land is redrawn the longest waiting first; audits compare a valley with itself reloaded (Claude: code, Audit 130; B-034)
At 10× more blocks of land move each season than frames can redraw. The queue was made anew each season from the top row, so the lower
two thirds of the map never got a turn. Blocks that wait now keep their place (`ui/wornwork.js`), one on screen and one off it a frame. An audit
now also pauses an old valley, saves, opens it again and compares the two pictures: that is how this was seen; the queue
dates from Build 11. Not chosen: more blocks a frame (each strokes lines: the frame's cost); the biggest change first (a slow change may never come).

### D-321 The sound's numbers in a file of their own; a paused map is brought up to date (Claude: code, Audit 140; B-036 to B-038)
`src/config.js` was at 499 of 500 lines. Its sound sections are now `src/config-sound.js`, passed on by `config.js`, so nothing that reads a number changed; no valley
reads them, so changing one no longer makes saved sweeps stale. `config.js`: 458 lines. Not chosen: the look's numbers first (many sections, more to keep in step);
the salmon's (the sweep tools set numbers in `config.js` by name). Paused, the last water is painted and river ink takes every shore turn; a load finds the
brown rings itself. Not chosen: saving the rings (a new save format for what 1 to 5 ms finds again); faster ink at 10× too (dearer frames).
