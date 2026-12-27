# Water: the spec for M1's first items

Status: **Proposed**; Water 1 built in PR 7 (D-208), the water overlay in PR 9 (D-210). Open choices are in `QUESTIONS.md` (Q-005, Q-007 to Q-009); the
recommended option stands in as a placeholder until the owner answers, like the season length does today.
Code: `src/sim/water.js` (pure), run by `src/sim/worker.js`, drawn by `src/render/water.js` and `src/render/arrows.js`. Model: D-206.

## What the player sees (the goal)
Rain falls on the valley by season. It runs downhill, gathers into streams, and the streams join into a river that
leaves the valley at its mouth. Hollows fill into ponds and lakes; in a dry summer the small ones shrink back to damp
ground. Shape the land and the water answers: dig a channel and a stream takes it, raise a bank and a lake backs up
behind it. Nothing is placed by hand: rivers and lakes appear on their own (pillar 1, "the valley is the character").

## § state
- Per cell: `water` (depth, in the same units as height, 0..1 of the valley's full relief) and four outflows
  (right, down, left, up). Kept beside `terrain.height`, same size and order.
- Per valley: running totals `rainIn`, `evaporated` and `outflow` (water that left by the mouth), for the mass-balance tests.
- Saved with the valley (since `SAVE_FORMAT` 2, upgrade step: an old save starts dry and fills over its first year);
  the season-long flow too since format 11 (D-246: a save without it averages the steps since the load).
- Woods hold some rain in the ground (`water.soak`, Links 1, D-254, `systems/links.md` A): counted in the mass
  balance (`waterTotal`), not saved.

## § time: fixed steps per season
- Water moves in `WATER_STEPS_PER_SEASON` fixed steps per season (start at 30), driven by the season clock, not by
  frames. So every speed gives the same valley, pause stops the water, and a hidden tab never jumps (D-203).
- At 30× (a season a second, `time.md`) that is 30 steps a real second. Measured here: one 256² step costs ~2.8 ms in Node on a
  desktop, so an estimated ~11 ms on a 4× throttled phone: about a third of every second at 30×. That is why Build 6 sets the budget
  and decides the Web Worker before water lands.
- **Decided in Build 6 (D-207):** the step runs in a Web Worker (`src/sim/worker.js`). Measured at 8 to 12 ms on a 4×
  throttled thread; on the main thread it pushed the game's work past its budget at 30×, in the Worker it keeps up. The
  main thread counts the steps the clock owes and sends them; it sends the heights after each stroke and draws the
  depths the Worker returns. `npm run perf` checks it.

## § rain by season
- Each season adds rain spread evenly over every cell, a little each step: `RAIN[season] * RAIN_SCALE`.
- Placeholder pattern (Q-008 a): spring 1.0, summer 0.4, autumn 0.8, winter 0.6 (on high ground winter's share lies
  as snow and melts in spring since Snowmelt 1, `snowmelt.md`, D-258). The same rain every year for now; wet and dry years arrive with Floods and Drought years.
- Evaporation (D-208): standing water loses `EVAPORATION[season] × RAIN_SCALE` of depth a step (more in summer), water
  on the move hardly any, and every cell `FILM_EVAPORATION` of what it holds. It keeps small hollows from all becoming
  lakes (Q-009). Measured, 5 seeds after 8 years: 5 to 6.5% open water in spring, 4 to 5.5% river.
- Seeded randomness is not needed yet. When wet and dry years come, each year's draw uses its own salt.

## § flow downhill (virtual pipes)
- Each step, each cell pushes water to its four neighbours in proportion to the drop in water surface
  (height + water), never more than it holds. Then every cell takes what flowed in. Water mass is kept exactly, apart
  from rain in, evaporation out, and the mouth.
- Streams and rivers are not drawn by hand: a cell is "river" when its net flow, averaged over a season, stays above
  `RIVER_FLOW`. Most valleys should grow one main river down the carved line, with side streams from the slopes.
- **The edges (Q-007 a, `OPEN_EDGES`):** only the bottom edge is open, as the valley's mouth; water reaching it leaves. The other
  three edges act as walls (ridges). Measured on 5 seeds: the bottom edge is the lowest (mean 0.35 to 0.58 against 0.52
  to 0.73 for the others), so the river finds it.

## § pools
- Pools need no extra rule: water that runs into a hollow stays until it fills to the lowest rim, then spills on.
- Measured on 5 seeds: ~200 hollows per valley, and 11 to 15% of the land lies in one. If every hollow filled, about a
  seventh of the valley would be lake. Evaporation and rain set how many hold water (Q-009 a: about 2 to 5% open water
  in a normal spring, mostly in a few big basins).
- Pools give later systems their ground: wet soil (M2), wetlands and beavers (Q-002).

## § drawing on the main map
- Water deeper than `WATER_SHOW` is drawn on the sheet in survey blue: lakes as flat washes edged by a smooth shore
  line (Shores 1, `systems/shores.md`; until 0.2.36 a darker shore cell), rivers as darker ink that deepens with flow,
  one pixel per cell in the map sheet (Water 1). Repainted at most every `WATER_REDRAW_SECONDS` once
  `WATER_REDRAW_STEPS` have passed. Since Shores 2 (0.2.38) rivers are smooth lines that widen with flow, over that
  ink as a softer bed (alpha 0.35–0.65, was 0.55–0.95).
- No numbers on screen. The clock plate is unchanged.

## § the water overlay (a survey sheet)
- A button on the tool bar ("Water", 48 px) swaps the sheet for the water sheet: the land fades to pale paper, depth
  is a blue wash in a few steps (dry, damp, pooled, deep), and flow is short arrows along the rivers, spaced so they
  never crowd at phone size. Tap again (or W) to go back. The brush still works on the overlay.
- One overlay at a time; later sheets (soil, life, erosion) join the same button group.
- Built (PR 9): steps at `OVERLAY_DAMP` and `OVERLAY_DEEP` (with `WATER_SHOW` between), arrows at most one per
  `ARROW_SPACING_PX` square on the strongest river cell (`render/arrows.js`), from the season-long flow.

## § tests (to write with the build)
- Mass balance: after N steps, water in the valley = rain in − evaporation − outflow, to 1e-6.
- Same seed, same steps → the same water, at 1× and at 10× (fixed steps per season).
- Flat dish: rain on a closed bowl pools at the middle and never leaves; tilt it and it drains out of the mouth.
- A dug channel carries water: flow through the channel's cells rises after the brush.
- Save round trip with water; an old (format 1) save loads and starts dry.
- Browser: the overlay button and W swap sheets; pause stops the water; a screenshot at 390×844 after a year.
- A "novice" bot: random strokes for 10 years; the valley never loses all water or floods every cell.

## § build order (each slice playable end to end)
1. **Water 1 (Build 7):** rain by season, flow downhill, pools, the mouth; water drawn on the main map; saved.
2. **Water 2 (Build 9):** the water overlay sheet (depth, flow arrows) and the W key.
3. **Erosion (Build 11):** rivers wear and lay down the land: its own page, `systems/erosion.md` (this one is near the cap).
4. Then "Floods", with its own spec page.
