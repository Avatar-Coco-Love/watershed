# Progress (read this first; keep under 4 KB)

PR counter: 14
Version: 0.2.14
Milestone: M2 Soil and forest (0.2.x): soil built (PR 14). M1 Water built (PRs 7 to 12); its Learn 13 waits on the owner's playtest
Playtest: https://claude.ai/artifact/3At3HaJMGFjgAk8WwNWBjQ (private; republish the same link each PR)
Live site: https://avatar-coco-love.github.io/watershed/ (deploys on every merge)

## Reins
| Area | Who leads | Notes |
| --- | --- | --- |
| World, story, names | Owner | Claude proposes, never invents |
| Feel and look (art direction) | Owner | Confirmed: living topographic map (D-101) |
| Mechanics (what the player can do, what the systems do) | Shared | Claude offers options, owner picks |
| Numbers that change play (balance) | Shared | Claude may tune within a range the owner approved |
| Visual and sound details, wording, UI layout | Claude | Every pick listed in the PR |
| Code, tests, tools, performance, bug fixes | Claude | |

## Next up
Design 15 (`ORCHESTRATION.md`): no gameplay code. Play v0.2.14 with Playwright (soil sheet at 10×, screenshots at
390×844); write specs for the next M2 items (plant forests: roots hold soil, shade keeps moisture; forests spread, age
and die) into `systems/` and `ROADMAP.md`; turn any answered questions into decisions. Needs nothing from the owner.

## Waiting on the owner
- **Share it.** Send the message in `playtests/m1.md` with the live-site link to 3+ people to play on their phones,
  then drop what they did in `docs/inbox/` (what to watch for is in the same file). Closes M1's Learn step.
- Play 0.2.14: tap **Soil** (or S), then 10× for a few decades. Can you see the grey rock creep along the ridges (Q-015)?
- Play 0.1.12 at 10× to Year 9 (valley No. 1): the plate says **Wet year**. Can you see where the water goes (Q-014)?
- Play 0.1.11 at 10× for a few decades: do you see the rivers cut in and the lakes fill? Too fast, too slow (Q-012)?
- Play 0.1.9: tap **Water** (or W) after two or three years at 10×. Can you read where water pools and which way rivers run?
- Play 0.1.8's brush: hold a finger on the map. Is it quick enough now, and the right size?
- Try the controls: pinch to zoom, two fingers to move, one finger to shape. Does it feel right?
- Q-001 to Q-017 in `QUESTIONS.md`. New: Q-015 (how fast bare slopes wash), Q-016 (a new valley's soil), Q-017
  (does the brush move rock or soil). Water, erosion, floods and soil are built on the recommended options of Q-007 to
  Q-009 and Q-012 to Q-017: one line each in `config.js`.
  None blocks the next PRs.
