# Progress (read this first; keep under 4 KB)

PR counter: 76
Version: 0.3.76
Milestone: M3 Life in the river (0.3.x): wetlands, meanders, beavers and salmon (D-112, D-120 to D-126). The owner's
second run of 6 (D-124) is built: 68 Salmon 1, 69 Salmon 2, 70 Audit, 71 Meanders 2, 72 Sound 1, 73 Sound 2; 74 a dam leaks (Q-038 a);
76 tried two bend fixes, both off: the wash fills every bed (D-250). Confirmed pillar: everything is deeply
connected (D-126); Design 75 mapped the links (`systems/links.md`) and specced Scenarios (`systems/scenarios.md`). For 69 to 73 every Shared question takes its
recommended option (D-018). M1 and M2 are built (`ROADMAP.md`); both Learn steps wait on `playtests/m2.md` (D-015).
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
Build 77: tree marks keep up at 10× (ROADMAP Debt, Audit 70: the mark queue lags ~2.5 s on a grown valley). Read the
Debt line, `src/ui/treework.js` and `src/render/forest.js` by range; measure with `npm run perf` before and after.

## Waiting on the owner
- **Play 0.3.74 to 0.3.76** (75 and 76 change nothing you can see). Headphones, tap once, then plant woods along the
  streams near the bottom edge at 10×. Salmon come in autumn (a splash), beavers dam a gentle stream (a slap), red and
  brown rings say where you can Invite more, bends creep on the Change sheet, a dam now trickles in a dry summer.
  Fun? Sounds too busy? Menu: Sound, − and +.
- **Two picks (Design 75), open:** which loop to close first (Q-042: woods soak the rain, recommended; floods scour
  the beds, now also the only fix found for bends that stop wandering, D-250; drought thins young woods); and how a
  scenario runs (Q-043: no clock against you, recommended). Story and goals: Q-004. Map: `systems/links.md`.
- Play 0.3.63 at 10×: does a fire stop at the marsh tufts? Try planting on a marsh (the ring goes dashed).
- **Share it.** Send the message in `playtests/m2.md` with the live-site link to 3+ people to play on their phones,
  then drop what they did in `docs/inbox/`. It closes both Learn steps, M1 and M2 (D-015).
- Older asks (0.1.8 to 0.2.28, 0.2.31, 0.2.33, 0.2.34, 0.2.36 to 0.2.39, 0.2.46 to 0.2.49, 0.2.56 to 0.2.58, 0.2.60, 0.2.61, 0.3.62, 0.3.66 to 0.3.72) and open questions Q-001 to Q-025: `archive/progress-waiting*.md`, `QUESTIONS*.md`.
  Q-032 to Q-041 are answered (D-125). None blocks the next PRs.
