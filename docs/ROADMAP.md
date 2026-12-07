# Roadmap

Milestones set the version's minor number (M1 → 0.1.x). Each milestone ends with a **Learn** step (D-006): real people
play it, and the next milestone is checked against what they did. Items marked ⏳ wait on an owner question; the list always
keeps ready items above them.

## M0 Foundations (0.0.x)
- [x] Setup: CLAUDE.md, docs, tests, CI, start-up hook, a seeded topographic map on screen (PR 1)
- [x] Terrain toy: raise and lower land with a brush, contours redraw live; pause and speed, a season clock (PR 2)
- [x] Phone controls pass: pinch zoom, two-finger pan; PC: wheel zoom, middle-button or Alt drag pan; sharp vector contours (PR 3). Real-thumb check waits on the owner
- [x] Save and load one valley (SAVE_FORMAT 1, upgrade path in place) (PR 4). Starting over waits on Q-006
- [ ] Performance budget: a 256×256 valley at 60 fps on a 4× throttled CPU; the sim tick moves to a Web Worker if needed

## M1 Water (0.1.x): the first real system
- [ ] Rain falls by season; water flows downhill and pools; rivers and lakes appear on their own
- [ ] Rivers erode and deposit: channels move over decades
- [ ] Water overlay (depth, flow) drawn as a survey sheet
- [ ] Floods: a wet year shows where the water goes
- [ ] Learn: 3+ people play the water toy on phones; note what they try first

## M2 Soil and forest (0.2.x)
- [ ] Soil depth and moisture; bare slopes wash away
- [ ] Plant forests (the first player tool besides land): roots hold soil, shade keeps moisture
- [ ] Forests spread, age and die; deadwood feeds the soil
- [ ] Learn step

## Later (order to be decided in Design PRs)
- Wetlands and beavers ⏳ Q-002 · Salmon and life in the river · Wildfire · Drought years · Seasons and snowmelt
- The first scenario ("heal a ruined valley") with a goal and a share card ⏳ Q-004
- Year-500 time-lapse and share image · Daily seeded scenario
- Sound: wind, rain, river (Web Audio)

## Debt
(none yet)
