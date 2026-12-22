# Scenarios: valleys with goals (spec, Design 75; D-104, D-126)

Status: **Proposed** machinery. Each scenario's name, story, start and goals are the **owner's** (Q-004); the frame
(how a scenario starts, ends and is checked) is **Shared**. Nothing here names or writes a scenario.
**Confirmed** (D-252, Q-043 a): no clock against you. Goals tick as the valley changes, a broken Keep is marked but
play goes on, and when every goal is done a completed screen offers Share or Keep playing.
Mock-up of the goal card, list and completed screen: https://claude.ai/artifact/FGEvyF2UijEjMrCathbKK8.

## Why
The free valley has no ending. A scenario gives a reason to play a valley for a set time and a moment to share
(pillar 7). Its goals read the same layers the links run through (`links.md`), so a goal is met by growing the
connected valley, never by one tool.

## A scenario is data
`src/scenarios.js` (a list, no code per scenario), each entry:
- `id` and the owner's `title` and `story` (one or two sentences);
- `start`: a valley `seed` and a **start recipe** built from what the sim already has: soil depth scaled (a worn
  valley), trees cleared or planted in given places, a dam or a colony placed, the year to start on;
- `goals`: a list of { `kind`, `reading`, `op` (≥ or ≤), `value`, `span` (Hold only), `by` (optional year) };
- optional `years`: a span the story names; no clock runs against the player (D-252).

## Goal kinds (Proposed, D-126)
- **Reach:** ticks the moment the reading meets the value; stamped with the year. Stays ticked.
- **Hold:** must stay met for `span` years; a bar fills while it holds and empties when it fails; full = ticked.
- **Keep:** met from the start; breaks the first time it fails (crossed out, the year noted). The rest can still be done.
A scenario is complete when every Reach and Hold has ticked and no Keep has broken (a broken Keep marks the
completed screen, it does not end the game: pillar 5, calm to hold).

## Readings a goal can use (all exist today; no new sim)
| Reading | From |
| --- | --- |
| woods share, closed canopy share | `forestShares` (`forest.js`) |
| bare rock, thin, deep soil shares | `soilShares` (`soil.js`) |
| soil lost out of the valley (total) | `soil.out` |
| open water share, river share | `waterShare` (`water.js`) |
| wetland cells | `countWet` (`wetland.js`) |
| beaver colonies | `forest.beavers.length / 3` |
| salmon run, share of gravel filled | `forest.salmon[4]`, `forest.share` |
| cells burning now, fresh scars | `fireCounts` (`fire.js`) |
Each is read once a season; Scenarios 1 sends the few numbers the Worker does not already send the page (never
an extra copy of the layers).

## Checking (pure, testable)
`src/sim/goals.js`: `stepGoals(goals, state, readings, year)` returns the new state; no DOM, no randomness, so a bot
can play a scenario headless and tests can drive it season by season. State per goal: ticked year, held years,
broken year. Saved with the valley: the next `SAVE_FORMAT` (15 as of Audit 110) adds `scenario: { id, state }` (an upgrade step from the one before adds
`scenario: null`; a free valley stays free).

## Look (Claude-led, within D-101)
- **Goal card:** a survey label in a map corner, folded to one line ("2 of 4") and opened by a tap (≥ 44 px), each goal
  a line with a tick box, a Hold bar or a crossed Keep. Same paper and ink as the clock plate.
- **Scenario list:** in the Menu, under Continue: the free valley first, then each scenario with its title, one line
  of story and a tick when done (stored in `localStorage`, wrapped in try/catch).
- **Completed screen:** the year, each goal's stamp, and a before/after picture drawn in code (the start sheet
  beside the sheet now, both from the saved start recipe and the live map), with Share and Keep playing.

## Slices (each one Build; all wait on Q-004 for content but slice 0; the frame is Confirmed, D-252)
0. **Goals' machinery (Build 111; needs nothing from the owner):** `src/sim/goals.js` alone, pure, plus
   `tests/goals.test.cjs`. `makeGoals(goals)` gives a fresh state, `stepGoals(goals, state, readings, year)` the next one
   (called once a season; the state passed in is not changed), `goalsDone(goals, state)` whether every Reach and Hold
   has ticked and which Keeps broke. A goal whose reading is missing waits: it neither ticks nor breaks. Tests: each kind,
   ≥ and ≤, a Hold that empties and fills again, a tick that stays, a Keep broken once for good, `by`, a state that
   survives JSON, and one made-up goal list run on a real headless valley. The test's goals are plain test data
   ("woods ≥ 0.3"), not content. No screen, no save, nothing the player sees yet.
1. **Scenarios 1:** `scenarios.js` with the owner's first scenario, start recipes, the goal card, the save
   (the next format). Playable: start it from the Menu, watch goals tick.
2. **Scenarios 2:** the scenario list, done marks, the completed screen with the before/after picture.
3. **Scenarios 3:** more scenarios as the owner writes them; a daily seed (Later, pillar 7).

## Measure before building
A bot (novice and streamside, `tools/`) plays each scenario 4 seeds: when each goal ticks, how often a Keep breaks
untouched (a Keep that breaks on its own is unfair), and the years a novice needs. Numbers go to the owner with
the scenario, as options.

## Not chosen (Proposed, may change)
A fail screen that ends the game (against pillar 5); goals the map cannot show (pillar 2: every reading has a sheet);
per-scenario code (data keeps them cheap to add).
