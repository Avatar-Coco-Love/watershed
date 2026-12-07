# Erosion: rivers wear the land and lay it down again

Status: **Proposed**; built in PR 11 (D-211). Split from `water.md` (near its 8 KB cap). Open choices: Q-012 (how fast),
Q-013 (does shaped land wear like any other); the recommended option stands in as a one-line placeholder in `config.js`.
Code: `src/sim/erosion.js` (pure), run after each water step in the Worker (`src/sim/worker.js`).

## What the player sees (the goal)
Over decades the river cuts its bed deeper where it runs fast and steep, and drops what it carried where it slows: at
the foot of a slope, where a stream enters a lake, on the valley floor. Contour lines along the river creep and bend;
lakes slowly silt up. A channel the player digs is deepened by the water that takes it, and a bank the player raises in
the river's way is worn down. Nothing on screen says "erosion": the map just keeps redrawing itself (pillar 1).

## § the rule (stream power, stateless)
- Each water step, every cell sends soil to each lower neighbour:
  `EROSION_RATE × (water sent that way − EROSION_MIN_FLOW) × drop in the land`, at most `EROSION_MAX_SHARE` of the drop.
  Steep and fast cuts; where more arrives than leaves (the slope eases, the water stills) soil settles.
- Each cell's change is spread `EROSION_SPREAD` (0.4) to its four neighbours: soil slumps into a fresh cut. Without it,
  sheet flow down a steep wall cut one-cell rills side by side, a comb on every contour line (seen at 390×844, year 35;
  roughness of the change fell ~30%). At 0.6 and above the land ripples and runs away (measured).
- Nothing is carried over between steps, so there is nothing new to save: the land itself is the record (`SAVE_FORMAT`
  stays 2). Soil is kept exactly, apart from what leaves by the mouth.
- **The mouth** is the valley's base level: soil that settles in the bottom row leaves with the river, so the mouth
  neither silts up nor digs itself down (a first try let it dig: the mouth fell to 0 on two of three seeds).
- A thin film of rain moves nothing (`EROSION_MIN_FLOW`), so slopes away from streams keep their shape until M2's soil
  and bare-slope wash arrive.

## § rates (Q-012 a placeholder, `EROSION_RATE` = 3)
- Measured on seeds 1 to 4 from a year-1 valley: the deepest river cells lower 0.03 to 0.05 (about one contour step) in
  30 years and ~0.08 in 100; deposits build 0.03 to 0.05 in 30 years; 2 to 3% of the valley moves by a quarter step in
  30 years, ~9% in 100. River cells grow from ~5% to ~7.5% of the valley over 100 years; open water stays ~5 to 6%.
  Also stable at 10 (Q-012 c).
- Cost: the wearing runs every `EROSION_EVERY` (3) water steps, 3 times as hard (measured: the same land to 3 figures).
  On a 4× throttled thread a 4-year valley's step is ~9.4 ms plain and ~18 ms with wearing: ~12 ms a step on average.

## § the Worker and the map
- The Worker owns the wearing land. Once a season (`LAND_SYNC_STEPS`) its reply carries the land, with the number of the
  last stroke it has applied. The main thread takes it only when no stroke is in hand and none is still on its way, so
  a stroke is never undone; then it queues the 16-cell blocks whose land has moved `LAND_REDRAW_DELTA` since last drawn (~15 a season) and
  redraws one a frame, never in a frame that repaints the water (all at once: the water sheet at 10× fell to 40 fps).
- A stroke still sends the whole land to the Worker (as before); erosion since the last season's land is replaced by it.
  At most a season of wear on a few cells: too small to see.

## § tests
- Soil kept; land in 0..1; the same steps in any batches give the same land; no erosion without the flag.
- A steep slope onto a flat: the slope is cut and at least a third of it settles at the foot; the mouth holds.
- A rain film and dry land move nothing. Changed blocks only past the redraw step. The Worker sends the land once a season.
- A novice bot (random strokes for 10 years with erosion): the land stays sound and water still runs.
- Browser: after two years the map holds the worn land; a held stroke over a season is kept, and the land waits for it.

## § later (roadmap)
- Rivers that swing sideways (meanders: cut the outer bank, build the inner), not just deepen and fill.
- Soil depth (M2): built in PR 14 (`systems/soil.md`): rivers cut soil first, then rock (at the same rate for now);
  bare slopes wash away. Still to come: rock wears more slowly than soil; roots hold.
- An erosion sheet in the overlay group (where land was lost and gained).
