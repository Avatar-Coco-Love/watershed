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
its recommended option (D-018).
- [x] PRs 62 to 65 (Wetlands 1 to Design 65): moved word for word to `archive/roadmap-done.md` in Build 71
- [x] PRs 66 to 69 (Beavers 1 to Salmon 2): moved word for word to `archive/roadmap-done.md` in Build 71
- [x] Audit 70: moved word for word to `archive/roadmap-done.md` in Design 75
- [x] Meanders 2 (PR 71, D-247): the outer edge is scoured as well as the bank: bends travel near D-122's speed for
  the first decades, then settle (2.6 to 3.5 cells off by Year 300, was 1.2 to 1.7); more oxbows and marsh in them
- [x] A dam leaks a little (PR 74, D-248): 0.05 of the water above each dam cell seeps below each step
- [x] Sound 1 (PR 72, D-127): wind in the trees and over the heights, rain and river read from the map; mute (menu, N)
- [x] Sound 2 (PR 73, D-128): fire, flood, beaver and salmon sounds, rate-limited and pooled; volume in the menu
- [ ] Scenarios (after Sound; owner, 2026-12-14, D-126): each starts from a different valley with goals that tick
  themselves as the land changes. Three goal kinds, Proposed: Reach (ticks the moment it's true, stamped with the
  year), Hold (must stay true for a span; a bar fills, then it ticks), Keep (breaks if it ever fails; the rest can
  still be finished). A goal card on the map, a scenario list, and a completed screen with a before/after share
  picture. Mock-up: https://claude.ai/artifact/FGEvyF2UijEjMrCathbKK8. Names, story and goals are the owner's
  (Q-004); Spec: `systems/scenarios.md` (Design 75). (Later's first-scenario line: archived)
- [x] Design 75 (D-126): the links mapped (`systems/links.md`): 7 loops close, 5 open; Links 1 to 3 specced (order:
  Q-042); Scenarios specced (`systems/scenarios.md`; frame Q-043, story Q-004); why bends settle (D-249)
- [ ] Build 76 (D-249): bends keep travelling after Year 100: beaches stop filling the beds
- [ ] Links 1 to 3 (`links.md`, Q-042): woods soak the rain; floods scour the beds; a long drought thins young woods

## Later (order to be decided in Design PRs)
- Snowmelt (seasons on the map: Build 32; wildfire and drought: Builds 27 and 28)
- Year-500 time-lapse and share image · Daily seeded scenario

## Debt
Fixed items move word for word to `archive/roadmap-done.md`.
- Frames at 10× (4×, `npm run perf`): work p95 over the 8 ms budget and the gap over 20 ms since Audit 40; the game
  has not grown its cost since (each audit against the last one's build, D-017). Audit 70 (one run each, work / gap):
  10× 12.2 / 24.2, fire front 14.4 / 32.2, pinch 7.1 / 18.8; Audit 60's build 11.7 / 25.2, 14.9 / 43.9, 9.3 / 68.2.
  Check on a real phone before more work. Earlier audits: `archive/roadmap-perf.md`. Claude: code
- At 10× on a grown, planted valley the tree-mark queue holds ~150 blocks (one a frame, so marks lag ~2.5 s) while
  seasons pass each second (Audit 70, No. 1 Year 20). Reline more than one block a frame when the queue is long, or
  only blocks whose marks changed by a step. Claude: code
- The Worker's autumn step reaches 64 ms unthrottled (Audit 70, 256²: `fishRings` tries up to `SALMON_RING_TRY` ways),
  ~250 ms on a 4× phone: the water lags a beat, the frames don't. The main-thread stand-in would hitch. Claude: code
- Bends settle after about Year 100 (Meanders 2, D-247): later travel is near 0 on 8 of 8 runs. Cause (Design 75):
  the beds fill (soil doubles by Year 150), not rock. Build 76 (D-249). Claude: code
- Water hugs the closed side edges in places (they act as walls, Q-007 a). Revisit with Q-007's answer.
- The autosave's largest slice is the storage write itself: 13–16 ms at 4× (Audit 40; the encoding slices are 1–8 ms,
  JSON text ~10 ms); 28 ms at 1.41 MB once the flow is saved (Audit 70, D-246). It can't be sliced; if a phone shows a hitch every 5 s, save less often at 10× or only on change.
  Claude: code
- `src/main.js` is at 377 of 500 lines (Build 42 moved § save and the menu's address helpers out, Build 44 § shores'
  timing, Build 51 § water sweep, Build 53 § worn land, Build 54 § fire's marks, Build 59 § the tree queue). Next near
  the cap: the Plant dab or § sheets into `src/ui/`. Claude: code
- The wheel and a mouse pan still redraw each frame (lines scaled, D-207); the pinch glides (D-237). If a PC trackpad
  shows a hitch, give them the same glide. Claude: code
- The start soil reads the slope per cell, so test grids (64², 128²) start 23–36% bare against 4–7% at 256² (Audit
  20, D-013). If a smaller map ever ships (Q-003), scale the slope by `MAP_SIZE` / size. Claude: code
- Tree ages save in 8 bits: a stand older than 255 years loads as 255 (rare: old stands fall in gaps). Claude: code
- How to play reads the bar once per opening: a phone turned while the page shows keeps the other bar's two touch
  rows until it is opened again (Audit 60, D-119). Claude: wording
- `npm run touch` opens no menu plate; How to play's sizes are checked in `help.test`, the confirm plate by hand
  (Audit 60). Add the menu's three plates to the tool if a plate ever changes size. Claude: tools
