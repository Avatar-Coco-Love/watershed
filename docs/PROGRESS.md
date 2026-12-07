# Progress (read this first; keep under 4 KB)

PR counter: 11
Version: 0.1.11
Milestone: M1 Water (0.1.x): Water 1 (PR 7), brush fix (PR 8), Water 2 overlay (PR 9), Audit (PR 10), erosion (PR 11) done; next: floods (see `ROADMAP.md`)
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
Build 12: Floods (`ROADMAP.md` M1): a wet year shows where the water goes. Write the short spec page first
(`systems/floods.md`: how wet years come, what a flood does to land and water, Claude-led numbers in `config.js`; how
often and how big as a Shared question, built on the recommended option). Needs nothing from the owner.

## Waiting on the owner
- Play 0.1.11 at 10× for a few decades: do you see the rivers cut in and the lakes fill? Too fast, too slow (Q-012)?
- Play 0.1.9: tap **Water** (or W) after two or three years at 10×. Can you read where water pools and which way rivers run?
- Play 0.1.8's brush: hold a finger on the map. Is it quick enough now, and the right size?
- Try the controls: pinch to zoom, two fingers to move, one finger to shape. Does it feel right?
- Q-001 to Q-013 in `QUESTIONS.md`. New: Q-012 (how fast rivers wear the land), Q-013 (does shaped land wear).
  Water and erosion are built on the recommended options of Q-007 to Q-009, Q-012, Q-013: one line each in `config.js`.
  None blocks the next PRs.
