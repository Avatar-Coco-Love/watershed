# Roadmap

Milestones set the version's minor number (M1 → 0.1.x). Each milestone ends with a **Learn** step (D-006): real people
play it, and the next milestone is checked against what they did. Items marked ⏳ wait on an owner question; the list always
keeps ready items above them.

## M0 Foundations (0.0.x)
Done (PRs 1 to 6); its list moved word for word to `archive/roadmap-done.md` in Audit 30.

## M1 Water (0.1.x): the first real system
Spec: `systems/water.md` (Design 5). Placeholders stand in for Q-007 to Q-009 until answered.
- [x] Water 1: rain falls by season; water flows downhill and pools; rivers and lakes appear on their own; saved
  (SAVE_FORMAT 2); driven by the clock in the Worker, drawn on the map (PR 7). Main river to the mouth ⏳ Q-010
- [x] Water 2: the water overlay (depth in four steps, flow arrows) as a survey sheet; Water button and W key (PR 9)
- [x] Rivers erode and deposit: fast water cuts its bed, slow water lays soil down; lakes silt up (PR 11,
  `systems/erosion.md`). Rate ⏳ Q-012, shaped land ⏳ Q-013
- [x] Floods: wet years from the seed; spring rain ×3, the plate says "Wet year" (PR 12, `systems/floods.md`). How
  often, how big ⏳ Q-014. Later: drought years, a flood sheet in the overlay group, floods laying silt (M2)
- [ ] Learn: 3+ people play the water toy on phones; note what they try first. Prepared in Learn 13 (`playtests/m1.md`,
  D-105). Closed by M2's share message instead (D-015); results via `inbox/`
- [ ] After Learn (or in M2): rivers swing sideways (meanders: cut the outer bank, build the inner); an erosion sheet
  in the overlay group. Moved behind Learn in PR 12 so the milestone can close on what is built. Design 45: the
  erosion sheet is Build 47 (Change); meanders specced as options ⏳ Q-029 (`systems/meanders.md`)

## M2 Soil and forest (0.2.x)
Drought and fire close M2 (D-108): the losses forests need (pillar 4), then the Learn step.
- [x] PRs 14 to 30 (soil to Audit 30): moved word for word to `archive/roadmap-done.md` in Audit 40
- [x] PRs 31 to 38 (Fire 2 to Shores 2): moved word for word to `archive/roadmap-done.md` in Audit 50
- [x] PRs 39 to 49 (Build 39 to Shores 3): moved word for word to `archive/roadmap-done.md` in Design 55
- [x] PRs 50 to 54 (Audit 50 to Build 54): moved word for word to `archive/roadmap-done.md` in Audit 60
- [x] PRs 55 to 58 (Design 55 to Build 58): moved word for word to `archive/roadmap-done.md` in Build 64
- [x] PRs 59 to 61 (Build 59 to Build 61): moved word for word to `archive/roadmap-done.md` in Build 69
- [ ] How to play follows a turned phone: was Build 62's plan; the owner started M3 first (D-120), so it waits in Debt
- [ ] Learn step: prepared in Design 35 (`playtests/m2.md`); the owner sends only this message, closing M1's Learn step too (D-015). ⏳ waiting on the owner to share it

## M3 Life in the river (0.3.x; D-112, owner)
Wetlands, beavers and salmon, in that order. Started before M2's share results (D-120); they are folded in when they
come. The owner's runs of 6 (D-010): PRs 62 to 67, then 68 to 73 (D-124); for 69 to 73 every Shared question takes
its recommended option (D-018). Third run (D-251): 77 Build, 78 Links 1, 79 Links 2, 80 Audit, 81 Links 3, 82
Snowmelt 1; Shared questions in 77 to 82 take the recommended option. Fourth run (D-259): 83 Build, 84 Snowmelt 2,
85 Design, 86 Snowmelt 3, 87 Year-500 time-lapse, 88 Design 85's Build; Shared questions in 83 to 88 as recommended.
Fifth run (D-269): 89 Time-lapse 3, 90 Audit, 91 snowy and thin winters, 92 How to play turned, 93 bends' cause, 94
wheel and pan glide; Shared questions in 89 to 94 as recommended.
- [x] PRs 62 to 65 (Wetlands 1 to Design 65): moved word for word to `archive/roadmap-done.md` in Build 71
- [x] PRs 66 to 69 (Beavers 1 to Salmon 2): moved word for word to `archive/roadmap-done.md` in Build 71
- [x] Audit 70: moved word for word to `archive/roadmap-done.md` in Design 75
- [x] PRs 71 to 74 (Meanders 2 to a leaking dam): moved word for word to `archive/roadmap-done.md` in Build 76
- [ ] Scenarios (after Sound; owner, 2026-12-14, D-126): each starts from a different valley with goals that tick
  themselves as the land changes. Three goal kinds, Proposed: Reach (ticks the moment it's true, stamped with the
  year), Hold (must stay true for a span; a bar fills, then it ticks), Keep (breaks if it ever fails; the rest can
  still be finished). A goal card on the map, a scenario list, and a completed screen with a before/after share
  picture. Mock-up: https://claude.ai/artifact/FGEvyF2UijEjMrCathbKK8. Names, story and goals are the owner's
  (Q-004); Spec: `systems/scenarios.md` (Design 75). (Later's first-scenario line: archived)
- [x] PRs 75 to 77 (Design 75 to Build 77): moved word for word to `archive/roadmap-done.md` in Audit 80
- [x] PRs 78 to 82 (Links 1 to Snowmelt 1): moved word for word to `archive/roadmap-done.md` in Build 83
- [x] PRs 83 to 89 (bends retry to Time-lapse 3): moved word for word to `archive/roadmap-done.md` in Build 89
- [x] Audit 90: four sweeps (LOG)
- [ ] Snowy and thin winters from the seed (PR 91, Q-044 c): spec as Snowmelt 4 in `systems/snowmelt.md`, in that Build
- [ ] How to play follows a turned phone (PR 92, Debt below)
- [ ] Bends' cause (PR 93, D-261): why bends after Year 100 travel ~0.4 cells in 25 years; measure, fix only if a cause is found
- [ ] The wheel and mouse pan glide like the pinch (PR 94, Debt below)

## Later (order to be decided in Design PRs)
- Daily seeded scenario (snowy winters and the bends' cause moved into the fifth run, D-269)

## Debt
Fixed items move word for word to `archive/roadmap-done.md`.
- Frames at 10× (4×, `npm run perf`): work p95 over the 8 ms budget and the gap over 20 ms since Audit 40; the game
  has not grown its cost since (each audit against the last one's build, D-017). Audit 90 (2 runs, work / gap p95):
  10× 8.5–9.7 / 21.9–25.3, fire front 11.2–12.8 / 24.0–26.9, pinch 6.4–6.9 / 18.7–18.9, growing wood 12.8–14.6 / 27.8–29.6;
  Audit 80's build (2 runs): 10× 7.8–10.3 / 21.5–24.8, fire front 10.9–12.1 / 22.2–24.5, pinch 6.6–7.0 / 18.5–18.7.
  Check on a real phone before more work. Earlier audits: `archive/roadmap-perf.md`. Claude: code
- The Worker's autumn step reaches 64 ms unthrottled (Audit 70, 256²: `fishRings` tries up to `SALMON_RING_TRY` ways),
  ~250 ms on a 4× phone: the water lags a beat, the frames don't. The main-thread stand-in would hitch. Claude: code
- Water hugs the closed side edges in places (they act as walls, Q-007 a). Revisit with Q-007's answer.
- The autosave's largest slice is the storage write itself: 13–16 ms at 4× (Audit 40; the encoding slices are 1–8 ms,
  JSON text ~10 ms); 28 ms at 1.41 MB once the flow is saved (Audit 70, D-246). It can't be sliced; if a phone shows a hitch every 5 s, save less often at 10× or only on change.
  Claude: code
- `src/main.js` is at 429 of 500 lines (Audit 90; Build 42 moved § save and the menu's address helpers out, Build 44 § shores'
  timing, Build 51 § water sweep, Build 53 § worn land, Build 54 § fire's marks, Build 59 § the tree queue). Next near
  the cap: the Plant dab or § sheets into `src/ui/`. Claude: code
- The wheel and a mouse pan still redraw each frame (lines scaled, D-207); the pinch glides (D-237). If a PC trackpad
  shows a hitch, give them the same glide. Claude: code
- The start soil reads the slope per cell, so test grids (64², 128²) start 23–36% bare against 4–7% at 256² (Audit
  20, D-013). If a smaller map ever ships (Q-003), scale the slope by `MAP_SIZE` / size. Claude: code
- Tree ages save in 8 bits: a stand older than 255 years loads as 255 (rare: old stands fall in gaps). Claude: code
- How to play reads the bar once per opening: a phone turned while the page shows keeps the other bar's two touch
  rows until it is opened again (Audit 60, D-119). Claude: wording
- `npm run touch` opens the menu's main plate (Audit 80) and the time-lapse plate (Audit 90); How to play's sizes are checked in `help.test`, the confirm
  plate by hand. Add those two to the tool if a plate ever changes size. Claude: tools
