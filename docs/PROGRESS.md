# Progress (read this first; keep under 4 KB)

PR counter: 59
Version: 0.2.59
Milestone: M2 Soil and forest (0.2.x): soil, forests, rock, silt, the start view, dry years, Fire 1 and 2, fire
balance (D-111), the four seasons on the map, lake shores and rivers as lines, a Plant hint and a one-row phone bar (320 px too), `main.js` split (Build 42), fire scars mid-stroke (Build 43), shore timing out of `main.js` (Build 44), a blank canvas repainted (Build 46, B-013), the Change sheet (Build 47) and the year's high water on the Water sheet (Build 48), lone brooks dropped (Build 49) built, Audit 50 (Firefox at odd screen scales drew nothing, B-014), § water sweep out of `main.js` (Build 51), the map repainted when the page is shown again (Build 52), § worn land (Build 53) and § fire's marks (Build 54) out of `main.js`, Design 55 (specs: a sheet key, How to play, the hints again), the sheet key (Build 56), How to play (Build 57), the hints again (Build 58), the tree queue out of `main.js` (Build 59), Design 45 (specs: `sheets.md`, Shores 3, options for meanders and wetlands), Audit 40. M1 Water built (PRs 7 to
12). Both Learn steps wait on the owner sharing `playtests/m2.md` (D-015). M3: wetlands, beavers, salmon (D-112)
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
Audit 60 (the rotation, `ORCHESTRATION.md`): sweep the code and docs, measure, fix the worst issue found.
Claude-led, ready. Then Build 61, unless an owner answer readies a mechanic first.

## Waiting on the owner
- Play 0.2.58: Menu, How to play, then **Show the first hints again** at its foot. Do the hints come back as you expect?
- Play 0.2.57: Menu, then **How to play** (or H). Is it clear and short enough? Anything missing?
- Play 0.2.56: open Water, Soil, Forest or Change (or W, S, F, C). Does the small key under the map say what
  the colours mean? Is it easy to read on the phone?
- Play 0.2.49 at Year 10: the short stray squiggles on the high flats are gone. Do the brooks left still read as water?
- Play 0.2.48: tap the sheet button to **Water** (or W) after a wet spring. Does the faint dashed line read as "how far
  the water reached this year"? Too faint, or too busy?
- Play 0.2.47: tap the sheet button to **Change** (or C) after 15 years at 10×. Do the red cuts and brown fans
  read as "where the land went"? Too much colour, or too little?
- Play 0.2.46 on the phone that showed the smeared map (B-013): does it stay whole after many tabs or a long pause?
- **Three new choices (Design 45):** do rivers wander (Q-029, `QUESTIONS-SIM.md`)? What does a wetland do (Q-030)?
  May M3 start before the share results (Q-031)? Options with recommendations in `QUESTIONS.md`.
- **Share it.** Send the message in `playtests/m2.md` with the live-site link to 3+ people to play on their phones,
  then drop what they did in `docs/inbox/`. It closes both Learn steps, M1 and M2 (D-015).
- Older asks (0.1.8 to 0.2.28, 0.2.31, 0.2.33, 0.2.34, 0.2.36 to 0.2.39) and open questions Q-001 to Q-025: `archive/progress-waiting.md` and `QUESTIONS*.md`.
  Systems are built on the recommended options, one line each in `config.js`. None blocks the next PRs.
