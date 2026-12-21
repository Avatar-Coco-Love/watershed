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
- [x] Build 104: the first time each sheet shows, a plate says what it shows and how to get back to the map
  (PR 104, D-284, D-285, `systems/views.md`). From the owner's playtest of 0.3.103 (D-284, owner: build them now):
- [x] Design 105: specs for the sea arrows (`systems/views.md`, D-286), the salmon "what's missing" notes
  (`systems/salmon-notes.md`, D-287) and sea-reaching start valleys (`systems/sea.md`, D-288, Q-048), measured with
  `tools/sea-run.cjs` (PR 105). Build order (Claude-led pick, D-288):
- [ ] Build 106: the sea arrows: strong ink on rivers whose water reaches the mouth, faded on those that end in a
  lake (`systems/views.md` § the sea arrows). Ready, Claude: look
- [ ] Build 107: § layout and § start view move out of `src/main.js` into `src/ui/layout.js` (`systems/upkeep.md`, was
  Build 104; main.js is 389 lines against the 390 cap). Ready, Claude: code (frees `src/main.js` for 108)
- [ ] Build 108: salmon "what's missing" notes, one need now and then (`systems/salmon-notes.md`). Ready, Claude:
  wording and UI
- [ ] Build 109: sea-reaching start valleys (`systems/sea.md`; `SAVE_FORMAT` 14 keeps old valleys' start land).
  Shared: waits on Q-048 (the way to do it); if not answered by then, the next ready item goes first

## Later (order to be decided in Design PRs)
- Daily seeded scenario: moved into the sixth run as Build 102, Today's valley (D-278). (Snowy winters and the bends' cause moved into the fifth run, D-269; the cause: D-273)

## Debt
Fixed items move word for word to `archive/roadmap-done.md`.
- `src/main.js` is 389 lines, one under the `docs.test` soft cap (390): the next PR that grows it fails. The layout
  move (Build 107) takes § layout out (`systems/upkeep.md`). Claude: code
- Frames at 10× (4×, `npm run perf`): work p95 over the 8 ms budget and the gap over 20 ms since Audit 40; the game
  has not grown its cost since (each audit against the last one's build, D-017). Audit 100 (2 runs, work / gap p95):
  10× 8.3–10.3 / 24.6–26.2, fire front 9.6–10.7 / 23.8–30.3, pinch 5.6–6.1 / 18.8–19.1, growing wood 10.8–13.0 / 24.6–31.1;
  Audit 90's build (2 runs): 10× 10.5–11.0 / 24.4–24.9, fire front 11.4–13.4 / 24.6–28.1, pinch 5.7–6.0 / 18.2–18.6.
  Check on a real phone before more work. Earlier audits: `archive/roadmap-perf.md`. Claude: code
- Water hugs the closed side edges in places (they act as walls, Q-007 a). Revisit with Q-007's answer.
- The start soil reads the slope per cell, so test grids (64², 128²) start 23–36% bare against 4–7% at 256² (Audit
  20, D-013). If a smaller map ever ships (Q-003), scale the slope by `MAP_SIZE` / size. Claude: code
