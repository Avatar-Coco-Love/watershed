# Progress (read this first; keep under 4 KB)

PR counter: 3
Version: 0.0.3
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
Build 4: M0 slice 4, save and load one valley. The seed and the shaped heights, the clock and speed, kept in
`localStorage` (try/catch) as `SAVE_FORMAT` 1 with an upgrade path and a test; it loads on start. Read `ROADMAP.md` M0,
`systems/terrain.md`, `systems/time.md`.

## Waiting on the owner
- Turn on Pages when you want the game live: Settings → Pages → Source: GitHub Actions. Until then the deploy step fails.
- Try the new controls on your phone: pinch to zoom, two fingers to move, one finger to shape. Does it feel right?
- Q-001 to Q-005 in `QUESTIONS.md`. None of them blocks the next step.
