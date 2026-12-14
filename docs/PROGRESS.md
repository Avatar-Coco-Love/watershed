# Progress (read this first; keep under 4 KB)

PR counter: 54
Version: 0.2.54
Milestone: M2 Soil and forest (0.2.x): soil, forests, rock, silt, the start view, dry years, Fire 1 and 2, fire
balance (D-111), the four seasons on the map, lake shores and rivers as lines, a Plant hint and a one-row phone bar (320 px too), `main.js` split (Build 42), fire scars mid-stroke (Build 43), shore timing out of `main.js` (Build 44), a blank canvas repainted (Build 46, B-013), the Change sheet (Build 47) and the year's high water on the Water sheet (Build 48), lone brooks dropped (Build 49) built, Audit 50 (Firefox at odd screen scales drew nothing, B-014), § water sweep out of `main.js` (Build 51), the map repainted when the page is shown again (Build 52), § worn land (Build 53) and § fire's marks (Build 54) out of `main.js`, Design 45 (specs: `sheets.md`, Shores 3, options for meanders and wetlands), Audit 40. M1 Water built (PRs 7 to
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
Design 55: play 0.2.54 with Playwright at 390×844; write specs for the next 3 to 5 Build items (ones that need nothing
from the owner first); turn any answered questions into decisions (ORCHESTRATION.md). Claude-led, ready.

## Waiting on the owner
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
- Play 0.2.39 on the phone as a new player (or after the water hint): does "Tap Plant…" get you to grow a wood?
  Is the one-row bar clear: one button steps Map, Water, Soil, Forest; one steps 1×, 3×, 10× (D-113)? On a 320 px
  phone (0.2.41) the groups join into one plate (D-114): still easy to tell apart?
- Play 0.2.36 at 10× with a wood through a dry spell: fires now come more often and run further (D-111). Too much?
- Play 0.2.31: after a fire, tap **Forest** (or F). Do the dark hatches read as burned woods?
- Play 0.2.27: `?seed=3` at 10× to Year 12, a **Dry year**. Do lakes shrink, woods stay damp? Hard enough (Q-023)?
- Older asks (0.1.8 to 0.2.28, 0.2.33, 0.2.34, 0.2.37, 0.2.38) and open questions Q-001 to Q-025: `archive/progress-waiting.md` and `QUESTIONS*.md`.
  Systems are built on the recommended options, one line each in `config.js`. None blocks the next PRs.
