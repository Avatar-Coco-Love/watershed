# Roadmap

Milestones set the version's minor number (M1 → 0.1.x). Each milestone ends with a **Learn** step (D-006): real people
play it, and the next milestone is checked against what they did. Items marked ⏳ wait on an owner question; the list always
keeps ready items above them.

## M0 Foundations (0.0.x)
Done (PRs 1 to 6); its list moved word for word to `archive/roadmap-done.md` in Audit 30.

## M1 Water (0.1.x): the first real system
Spec: `systems/water.md` (Design 5). Placeholders stand in for Q-007 to Q-009 until answered.
- [x] Water 1: rain falls by season; water flows downhill and pools; rivers and lakes appear on their own; saved
  (SAVE_FORMAT 2); driven by the clock in the Worker, drawn on the map (PR 7). Main river to the mouth: Build 109 (D-289)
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
- [x] How to play follows a turned phone: was Build 62's plan; built in PR 92 (D-272)
- [ ] Learn step: prepared in Design 35 (`playtests/m2.md`); the owner sends only this message, closing M1's Learn step too (D-015). ⏳ waiting on the owner to share it

## M3 Life in the river (0.3.x; D-112, owner)
Wetlands, beavers and salmon, in that order. Started before M2's share results (D-120); they are folded in when they
come. The owner's runs of 6 (D-010): PRs 62 to 67, then 68 to 73 (D-124); for 69 to 73 every Shared question takes
its recommended option (D-018). Third run (D-251): 77 Build, 78 Links 1, 79 Links 2, 80 Audit, 81 Links 3, 82
Snowmelt 1; Shared questions in 77 to 82 take the recommended option. Fourth run (D-259): 83 Build, 84 Snowmelt 2,
85 Design, 86 Snowmelt 3, 87 Year-500 time-lapse, 88 Design 85's Build; Shared questions in 83 to 88 as recommended.
Fifth run (D-269): 89 Time-lapse 3, 90 Audit, 91 snowy and thin winters, 92 How to play turned, 93 bends' cause, 94
wheel and pan glide; Shared questions in 89 to 94 as recommended. Sixth run (D-278): 98 Plant dab out, 99 autosave,
100 Audit, 101 tree ages, 102 Today's valley, 103 touch plates; Shared questions in 98 to 103 as recommended.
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
- [x] PRs 75 to 97 (Design 75 to Build 97): moved word for word to `archive/roadmap-done.md` (the last in Build 98)
- [x] PRs 98 to 103 (Build 98 to Build 103): moved word for word to `archive/roadmap-done.md` in Build 104
- [x] PRs 104 to 107 (Build 104 to Build 107): moved word for word to `archive/roadmap-done.md` in Build 112
- [x] PRs 108 to 112 (Build 108 to Build 112): moved word for word to `archive/roadmap-done.md` in Design 115
- [x] PRs 114 to 116 (Build 114 to Build 116): moved word for word to `archive/roadmap-done.md` in Build 117
- The seventh run of 6 (D-297), PRs 114 to 119 (done):
- [x] PRs 117 and 118: moved word for word to `archive/roadmap-done.md` in Build 119
- [x] Build 119: moved word for word to `archive/roadmap-done.md` in Audit 120. The run is done
- After the run (was Build 119, D-298; moved by D-299):
- [x] Builds 121 to 125: moved word for word to `archive/roadmap-done.md` (125: `systems/sweeps.md`). The towers' fix is built, off (Q-062)
- [ ] ⏳ The towers' fix on, or a third try (B-032; the owner's go-ahead, Q-062; `systems/erosion.md` § towers)
- [x] Design 126: moved word for word to `archive/roadmap-done.md`. Its picks (D-314), each ready, none waits on the owner:
- [ ] Build 127: rivers there when a paused valley opens (B-033), and smooth up close (`systems/river-lines.md`). `npm test`, one `npm run perf`; no sweep
- [ ] Build 128: salmon notes that agree, and say when a run ends (`systems/salmon-notes.md` § Build 128). `npm test`, a screen of 8 seeds
- [ ] Build 129: a line the first time a flood, dry year, fire, marsh or snow comes (`systems/happenings.md`). `npm test`; no sweep
- [ ] Audit 130 (`ORCHESTRATION.md`)
- [ ] Build 131: the map's signs, in How to play (`systems/happenings.md` § Build 131). `npm test`, `npm run touch`; no sweep

## Later (order to be decided in Design PRs)
- Daily seeded scenario: moved into the sixth run as Build 102, Today's valley (D-278). (Snowy winters and the bends' cause moved into the fifth run, D-269; the cause: D-273)

## Debt
Fixed items move word for word to `archive/roadmap-done.md`.
- Frames at 10× (4×, `npm run perf`): work p95 over the 8 ms budget and the gap over 20 ms since Audit 40; the game
  has not grown its cost since (each audit against the last one's build, D-017). Audit 120 (2 runs, work / gap p95;
  this machine is faster, compare within a line): 10× 5.7–6.8 / 17.5–18.4, water sheet 6.8–7.2 / 17.6–19.0, fire front 7.3–7.3 / 17.5–18.9,
  pinch 5.0–5.0 / 17.6–17.8, growing wood 9.5–10.9 / 19.9–24.0; Audit 110's build (2 runs): 10× 6.7–6.9 / 18.0–18.9, water sheet
  6.5–7.6 / 17.4–17.9, fire front 7.1–7.7 / 17.6–17.7, pinch 5.3–6.3 / 18.0–18.4, growing wood 10.3–10.7 / 21.6–22.2.
  Check on a real phone before more work. Earlier audits: `archive/roadmap-perf.md`. Claude: code
- Water hugs the closed side edges in places (they act as walls, Q-007 a). Revisit with Q-007's answer.
- The start soil reads the slope per cell, so test grids (64², 128²) start 23–36% bare against 4–7% at 256² (Audit
  20, D-013). If a smaller map ever ships (Q-003), scale the slope by `MAP_SIZE` / size. Claude: code
