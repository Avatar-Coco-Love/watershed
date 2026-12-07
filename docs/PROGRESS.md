# Progress (read this first; keep under 4 KB)

PR counter: 13
Version: 0.1.13
Milestone: M1 Water (0.1.x) built (PRs 7 to 12); Learn 13 prepared, waiting on the owner's playtest. Next: M2 Soil and forest (0.2.x from its first Build, D-012)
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
Build 14: the first M2 item, "Soil depth and moisture; bare slopes wash away" (`ROADMAP.md`). Write its short spec page
`systems/soil.md` first (Proposed lines; mechanics and balance are Shared: build on the recommended option, queue the
rest in `QUESTIONS.md`). First 0.2.x version (D-012). Needs nothing from the owner.

## Waiting on the owner
- **Share it.** Send the message in `playtests/m1.md` with the live-site link to 3+ people to play on their phones,
  then drop what they did in `docs/inbox/` (what to watch for is in the same file). Closes M1's Learn step.
- Play 0.1.12 at 10× to Year 9 (valley No. 1): the plate says **Wet year**. Can you see where the water goes (Q-014)?
- Play 0.1.11 at 10× for a few decades: do you see the rivers cut in and the lakes fill? Too fast, too slow (Q-012)?
- Play 0.1.9: tap **Water** (or W) after two or three years at 10×. Can you read where water pools and which way rivers run?
- Play 0.1.8's brush: hold a finger on the map. Is it quick enough now, and the right size?
- Try the controls: pinch to zoom, two fingers to move, one finger to shape. Does it feel right?
- Q-001 to Q-014 in `QUESTIONS.md`. New: Q-014 (how often wet years come, how big).
  Water, erosion and floods are built on the recommended options of Q-007 to Q-009, Q-012 to Q-014: one line each in `config.js`.
  None blocks the next PRs.
