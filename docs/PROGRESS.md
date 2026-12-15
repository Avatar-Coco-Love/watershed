# Progress (read this first; keep under 4 KB)

PR counter: 82
Version: 0.3.82
Milestone: M3 Life in the river (0.3.x): wetlands, meanders, beavers and salmon (D-112, D-120 to D-126). The owner's
second run of 6 (D-124) is built: 68 Salmon 1, 69 Salmon 2, 70 Audit, 71 Meanders 2, 72 Sound 1, 73 Sound 2; 74 a dam leaks (Q-038 a);
76 tried two bend fixes, both off (D-250). Pillar: everything is deeply connected (D-126; `systems/links.md`,
`systems/scenarios.md`). Third run of 6 (D-251): 77 tree marks at 10×, 78 Links 1 (woods soak the rain, D-254), 79 Links 2 (floods scour the beds, D-255), 80 Audit (no bugs; perf as Audit 70), 81 Links 3
(a long drought thins young woods, D-257; Q-023 answered a, D-256), 82 Snowmelt 1 (snow on the heights, D-258); the run is done. Q-042 and Q-043 answered (a) (D-252).
M1 and M2 are built (`ROADMAP.md`); both Learn steps wait on `playtests/m2.md` (D-015).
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
Build 83: retry the two bend fixes switched off in PR 76 (D-250, `MEANDER_BEACH`, `MEANDER_ALONG`) now that floods
scour the beds (D-255), per the bends line in ROADMAP Debt. Measure with `tools/meander-run.cjs`. Needs nothing from the owner.

## Waiting on the owner
- **Play 0.3.77 to 0.3.82** at 10×, seed of your choice (77 and 80 change nothing you see). Look for: calmer
  floods in streams below planted woods (78); stony beds and bends that keep moving (79); brown dead patches on the
  Forest sheet after two dry years in a row (81); snow on the high ground in winter, melting uphill in spring (82).
  Fun? Too subtle? Snowmelt 2's first step is Q-044 (`QUESTIONS-SIM.md`).
- **Scenarios' story and goals** (Q-004) stay yours; the frame is set (no clock, D-252). Map: `systems/links.md`.
- Play 0.3.63 at 10×: does a fire stop at the marsh tufts? Try planting on a marsh (the ring goes dashed).
- **Share it.** Send the message in `playtests/m2.md` with the live-site link to 3+ people to play on their phones,
  then drop what they did in `docs/inbox/`. It closes both Learn steps, M1 and M2 (D-015).
- Older asks (0.1.8 to 0.2.28, 0.2.31, 0.2.33, 0.2.34, 0.2.36 to 0.2.39, 0.2.46 to 0.2.49, 0.2.56 to 0.2.58, 0.2.60, 0.2.61, 0.3.62, 0.3.66 to 0.3.72, 0.3.73 to 0.3.76: Sound, salmon, beavers, a leaking dam) and open questions Q-001 to Q-025: `archive/progress-waiting*.md`, `QUESTIONS*.md`.
  Q-032 to Q-041 are answered (D-125). None blocks the next PRs.
