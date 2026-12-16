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
