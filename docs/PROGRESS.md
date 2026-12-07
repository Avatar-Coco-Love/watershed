# Progress (read this first; keep under 4 KB)

PR counter: 10
Version: 0.1.10
Milestone: M1 Water (0.1.x): Water 1 (PR 7), brush fix (PR 8), Water 2 overlay (PR 9), Audit (PR 10) done; next: erosion (see `ROADMAP.md`)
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
Build 11: Rivers erode and deposit (`ROADMAP.md` M1): fast water carries soil off steep cells and drops it where it
slows, so channels move over decades. Write the short spec section in `systems/water.md` first (Claude-led numbers in
`config.js`, any balance range as a Shared question). Needs nothing from the owner.

## Waiting on the owner
- Play 0.1.9: tap **Water** (or W) after two or three years at 10×. Can you read where water pools and which way rivers run?
- Play 0.1.8's brush: hold a finger on the map. Is it quick enough now, and the right size?
- Try the controls: pinch to zoom, two fingers to move, one finger to shape. Does it feel right?
- Q-001 to Q-011 in `QUESTIONS.md`. New: Q-011 (should CLAUDE.md's 3-PR cap mention D-010?).
  Water is built on the recommended options of Q-007 to Q-009; each is one line in `config.js`. None blocks the next PRs.
