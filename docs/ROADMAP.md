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
- [x] Wetlands 1 (PR 62, D-121, D-238): wetlands form where water stands shallow and slow on soaked ground for 3 years
  (1.9 to 4.4% of a valley, mostly by lakes and streams), drawn as marsh tufts over a faint wash; saved (format 6)
- [x] Wetlands 2 (PR 63, D-239): a sponge (dries half as fast; dry summers keep 11 to 14% more water), twice the
  flood silt, a firebreak (no wetland burns), no new trees; trees already there: Q-032
- [x] Meanders 1 (PR 64, D-240): on the plain a bend's outer bank wears and the river lays it by the inner bank;
  soil kept exactly. Bends shift about a cell off their old course and hold there (the stream's own wear refills the cut)
- [x] Design 65 (D-241): specs `systems/beavers.md` and `salmon.md`; Shared picks Q-033 to Q-037
- [x] Beavers 1 (PR 66, D-242): up to 3 colonies come to wooded gentle streams (8 to 26 years after a wood is
  planted) and keep a dam; marsh grows round most ponds; format 7. A dam that leaks: Q-038
- [x] Beavers 2 (PR 67, D-243): they eat the wood, leave after 14 to 61 years, rings and Invite; format 8. Q-039
- [ ] Meanders 2 (Build 71, ready): bends that keep travelling, toward D-122's cell in 25 years (D-240)
- [x] Salmon 1 (PR 68, D-244): the run from the mouth to shaded clean gravel, red chevrons in autumn; format 9. Q-040
- [x] Salmon 2 (PR 69, D-245): red rings where salmon nearly reach gravel, Invite brings them over; spawned fish feed
  the banks (soil, faster woods), shown as red dots; format 10
- [ ] Audit 70 (next): the four sweeps (D-016, D-017); the new rings and dots at 320 px
- [ ] A dam leaks a little (Q-038 a, D-125; Build, ready): a share of the pond seeps to the stream below each step
- [ ] Sound 1 (Build 72, D-124): ambient wind, rain and river that follow the map (Web Audio, made in code, no files)
- [ ] Sound 2 (Build 73, D-124): event sounds (fire, flood, beavers, salmon) and a mute and volume control

## Later (order to be decided in Design PRs)
- Snowmelt (seasons on the map: Build 32; wildfire and drought: Builds 27 and 28)
- The first scenario ("heal a ruined valley") with a goal and a share card ⏳ Q-004
- Year-500 time-lapse and share image · Daily seeded scenario

## Debt
Fixed items move word for word to `archive/roadmap-done.md`.
- At 10× (4×, this container, 3 runs, medians) our work p95 is 7.3 ms (ok) but the frame gap p95 is 24 ms (budget 20;
  idle is 18 here); "10× with a fire front" work p95 11.3 ms. Next costs: autosave slices (5–10 ms), tree-mark blocks.
  Check on a real phone before more work. Audit 40 (3 runs, medians, work / gap p95 ms): 10× 7.5 / 20.6, water sheet
  8.1 / 19.5, fire front 9.9 / 23.7, pinch 6.2 / 50.4. Audit 50 (3 runs): 10× 9.2 / 25.3, water sheet 9.9 / 26.5, fire
  front 13.4 / 35.2, pinch 8.1 / 57.0; Audit 40's build the same hour (2 runs): 10× 10.1–10.8 / 25.5–28.7, water sheet
  10.5–13.6, fire front 12.5–14.4: the container is slower, not the game (D-017). Audit 60 (3 runs): 10× 9.2 / 22.3,
  water sheet 9.3 / 20.7, fire front 10.3 / 26.3, pinch 6.7 / 57.3; Audit 50's build: 10× 7.7–8.9 / 22.2–23.0. Build 61 (3 runs): pinch 7.2 / 53.2 → 5.6 / 19.3. Claude: code
- ~~A fire step with a 300-cell front: ~0.5 ms unthrottled (spec target 0.3; PR 28).~~ Audit 30: 0.04 ms warm (Node,
  256²); the perf tool was rebuilding the burning list each run. Claude: performance
- Water hugs the closed side edges in places (they act as walls, Q-007 a). Revisit with Q-007's answer.
- The autosave's largest slice is the storage write itself: 13–16 ms at 4× (Audit 40; the encoding slices are 1–8 ms,
  JSON text ~10 ms). It can't be sliced; if a phone shows a hitch every 5 s, save less often at 10× or only on change.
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
