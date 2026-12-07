# Progress (read this first; keep under 4 KB)

PR counter: 6
Version: 0.0.6
Milestone: M0 Foundations done; M1 Water (0.1.x) starts with PR 7 (see `ROADMAP.md`)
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
Build 7: Water 1. Rain by season, water flows downhill and pools, the mouth at the bottom edge, drawn on the main map,
saved (SAVE_FORMAT 2). Drive the existing step and Worker (`src/sim/water.js`, `worker.js`) from the clock; check it
with `npm run perf`. Read `systems/water.md`, D-206, D-207. Placeholders stand in for Q-007 to Q-009.

## Waiting on the owner
- Try the controls on your phone: pinch to zoom, two fingers to move, one finger to shape. Does it feel right?
  New in 0.0.6: does pinching feel smooth, and do the lines look sharp a moment after you stop?
- Close the game and open it again: your valley should still be there (the playtest may not keep it if storage is blocked).
- Q-001 to Q-009 in `QUESTIONS.md` (new: Q-007 to Q-009, where water leaves, rain by season, how much lake).
  None blocks the next step; water will be built on the recommended options until you answer.
