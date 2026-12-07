# Progress (read this first; keep under 4 KB)

PR counter: 5
Version: 0.0.5
Milestone: M0 Foundations (see `ROADMAP.md`)
Playtest: https://claude.ai/artifact/3At3HaJMGFjgAk8WwNWBjQ (private; republish the same link each PR)
Live site: not yet (Pages is off; waiting on the owner, below)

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
Build 6: the performance budget. Measure frame time at 390×844 on a 4× throttled CPU (idle, brush held, pinch/pan,
10×); set budgets in `config.js`; budget a stand-in water step (~30 steps a real second at 10×, `systems/water.md`
§ time) and move the sim tick to a Web Worker if it doesn't fit. Read `ROADMAP.md`, `systems/water.md`, D-203, D-204.

## Waiting on the owner
- Turn on Pages when you want the game live: Settings → Pages → Source: GitHub Actions. Until then the deploy step fails.
- Try the new controls on your phone: pinch to zoom, two fingers to move, one finger to shape. Does it feel right?
- Close the game and open it again: your valley should still be there (the playtest may not keep it if storage is blocked).
- Q-001 to Q-009 in `QUESTIONS.md` (new: Q-007 to Q-009, where water leaves, rain by season, how much lake).
  None blocks the next step; water will be built on the recommended options until you answer.
