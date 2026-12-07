# Progress (read this first; keep under 4 KB)

PR counter: 8
Version: 0.1.8
Milestone: M1 Water (0.1.x): Water 1 done (PR 7); brush fix (PR 8); Water 2 next (see `ROADMAP.md`)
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
Build 9: Water 2. The water overlay sheet: a "Water" button (44 px) and the W key swap the map for depth in a few
blue steps (dry, damp, pooled, deep) and flow arrows along the rivers; the brush still works on it. Read
`systems/water.md` (§ the water overlay, § tests). Depth and flow already arrive from the Worker (`window.__ws.water`).

## Waiting on the owner
- Play 0.1.8: hold a finger on the map. Is the brush quick enough now, and the right size? Then press 10× and watch two or three years. Do the lakes and rivers look right on the map?
- Try the controls: pinch to zoom, two fingers to move, one finger to shape. Does it feel right?
- Q-001 to Q-010 in `QUESTIONS.md`. New: Q-010 (deep hollows on the valley floor stop most rivers before the mouth).
  Water is built on the recommended options of Q-007 to Q-009; each is one line in `config.js`. None blocks Build 8.
