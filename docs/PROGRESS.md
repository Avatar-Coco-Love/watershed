# Progress (read this first; keep under 4 KB)

PR counter: 35
Version: 0.2.35
Milestone: M2 Soil and forest (0.2.x): soil, forests, rock, silt, the start view, dry years, Fire 1 and 2, the four seasons on the map
built (PRs 14 to 35; list in `ROADMAP.md`). M1 Water built (PRs 7 to 12). Both Learn steps wait on the owner's
playtest (`playtests/m2.md`)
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
Build 36: Shores 1, lake shores inked as smooth lines (spec `systems/shores.md`; D-110). Claude-led; needs nothing.

## Waiting on the owner
- **Share it.** Send the message in `playtests/m2.md` with the live-site link to 3+ people to play on their phones,
  then drop what they did in `docs/inbox/`. One message for both Learn steps, M1 and M2? (Q-026, recommended yes.)
- **Fire, pick one (Q-027, `QUESTIONS-FIRE.md`).** Fires come too seldom and run too far: a century burns 1–12% of
  the woods (planned a quarter to a half), the biggest ~1,000–1,700 cells (planned a few hundred). Both can't hold: (a, recommended) 5× the
  lightning, a quarter burns, big fires; (b) 5× the lightning, smaller fires, little burns; (c) keep as is.
- **What M3 holds (Q-028, `QUESTIONS.md`):** (a, recommended) wetlands, beavers, salmon; (b) the first scenario; (c) the river.
- Play 0.2.33 at 1× through a year with a wood: does the damp ground green in spring, the woods turn in autumn,
  and frost read in winter?
- Play 0.2.34 at 10× for a minute: smoother than before? The map should look exactly as in 0.2.33.
- Play 0.2.31: after a fire, tap **Forest** (or F). Do the dark hatches read as burned woods?
- Play 0.2.27: `?seed=3` at 10× to Year 12, a **Dry year**. Do lakes shrink, woods stay damp? Hard enough (Q-023)?
- Older asks (0.1.8 to 0.2.28) and open questions Q-001 to Q-025: `archive/progress-waiting.md` and `QUESTIONS*.md`.
  Systems are built on the recommended options, one line each in `config.js`. None blocks the next PRs.
