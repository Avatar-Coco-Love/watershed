# Log, PR 111 (moved word for word in PR 114)

## PR 111 · v0.3.111 · Build: the goals' machinery (2026-12-22)
- **What:** `src/sim/goals.js` (`goalYear`, `makeGoals`, `goalFault`, `stepGoals`, `goalsDone`), pure, as
  `systems/scenarios.md` slice 0. Nothing in the game calls it yet; no goal, name or story in it.
- **Observed:** a made-up goal list run on a real 64² valley for 12 years, one look a season: the Reach and the Hold
  tick in the seasons worked out from the readings themselves; two runs give the same state.
- **Tests:** new `goals.test`, 37 checks; fails without `goals.js`. 1675 in all, green.
- **Picks (Claude-led, change any with one line; D-292):** the year carries its season (Year 3's autumn is 3.5), stamps
  are whole years; a Hold counts the time between two looks that both found it met, so a repeated look adds nothing and
  skipped seasons count, and its bar pauses while its reading is missing; a missing, non-finite or non-number reading
  waits; a year that is not a number changes nothing; all of year `by` is in time; a Keep takes no `by`; a slip in
  a goal's data throws when the scenario is made; no goals is never done; Next up Build 112, notes wait for the plate.
- **Questions (Shared, built as recommended):** Q-050, a Keep not met at the start waits; Q-051, a passed `by` marks
  the goal late.
