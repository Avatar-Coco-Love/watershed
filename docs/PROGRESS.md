# Progress (read this first; keep under 4 KB)

PR counter: 47
Version: 0.2.47
Milestone: M2 Soil and forest (0.2.x): soil, forests, rock, silt, the start view, dry years, Fire 1 and 2, fire
balance (D-111), the four seasons on the map, lake shores and rivers as lines, a Plant hint and a one-row phone bar (320 px too), `main.js` split (Build 42), fire scars mid-stroke (Build 43), shore timing out of `main.js` (Build 44), a blank canvas repainted (Build 46, B-013), the Change sheet (Build 47) built, Design 45 (specs: `sheets.md`, Shores 3, options for meanders and wetlands), Audit 40 (PRs 14 to 40; list in `ROADMAP.md`). M1 Water built (PRs 7 to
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
Build 48: this year's high water as a dashed line on the Water sheet (`systems/sheets.md`, D-115). Claude-led and
ready; then Build 49 (Shores 3).

## Waiting on the owner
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
- Play 0.2.38 and pinch in on a river: is it a smooth inked line, a hairline brook up high and a firm stroke lower
  down? (0.2.37: is a lake's edge a smooth line as it swells and shrinks?)
- Play 0.2.36 at 10× with a wood through a dry spell: fires now come more often and run further (D-111). Too much?
- Play 0.2.33 at 1× through a year with a wood: does the damp ground green in spring, the woods turn in autumn,
  and frost read in winter?
- Play 0.2.34 at 10× for a minute: smoother than before? The map should look exactly as in 0.2.33.
- Play 0.2.31: after a fire, tap **Forest** (or F). Do the dark hatches read as burned woods?
- Play 0.2.27: `?seed=3` at 10× to Year 12, a **Dry year**. Do lakes shrink, woods stay damp? Hard enough (Q-023)?
- Older asks (0.1.8 to 0.2.28) and open questions Q-001 to Q-025: `archive/progress-waiting.md` and `QUESTIONS*.md`.
  Systems are built on the recommended options, one line each in `config.js`. None blocks the next PRs.
