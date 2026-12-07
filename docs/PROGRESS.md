# Progress (read this first; keep under 4 KB)

PR counter: 4
Version: 0.0.4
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
Design 5: no gameplay code. Play the M0 build (Playwright, 390×844 screenshots); spec M1 Water's first items (rain by
season, flow downhill, pools, the water overlay) in a new `systems/water.md`; queue the Shared mechanics and balance
questions they raise; then set Build 6 = the performance budget. Read `ROADMAP.md`, `VISION.md`, `systems/terrain.md`.

## Waiting on the owner
- Turn on Pages when you want the game live: Settings → Pages → Source: GitHub Actions. Until then the deploy step fails.
- Try the new controls on your phone: pinch to zoom, two fingers to move, one finger to shape. Does it feel right?
- Close the game and open it again: your valley should still be there (the playtest may not keep it if storage is blocked).
- Q-001 to Q-006 in `QUESTIONS.md` (new: Q-006, how to start over). None of them blocks the next step.
