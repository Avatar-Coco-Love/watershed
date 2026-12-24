# Erosion: rivers wear the land and lay it down again

Status: **Proposed**; built in PR 11 (D-211); rock wears slowly since PR 19 (D-216, § rock). Split from `water.md` (near its 8 KB cap). Open choices: Q-012 (how fast),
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

## § rock (Build 19, D-216; Q-021 a placeholder, `ROCK_WEAR` = 0.25)
- A river's cut takes a cell's soil at the full rate; whatever it would take beyond that, from the rock beneath, is
  only `ROCK_WEAR` as much. Deposits are soil, as before. With no soil layer (old tests, tools) all land wears alike.
- Each cell's cut is counted against its soil as it sends to each neighbour in turn, before the slump spread; a cell
  can thus lose a touch of rock to a neighbour's slump at the full rate. Too small to see; kept exactly as before.
- Measured on seeds 1 to 4 (128², rain and wash, no forest), rock as soft as soil → `ROCK_WEAR` 0.25: in 30 years the
  deepest cut 0.05–0.08 → 0.016–0.036 and rock worn away falls to a quarter or less (cells losing over 0.01 of rock:
  0.4–2.3% → 0–0.7%); in 100 years 0.08–0.13 → 0.05–0.08. Soil moved by rivers falls ~25%; bare rock share unchanged
  (±2 points). So rivers now cut quickly through soil, then slow at the rock: valleys keep their shape for centuries.
- Q-021 (b) 0.5: deepest 30-year cut 0.027–0.05; (c) 0.1: 0.016–0.022 (rock barely wears). Same cost: one branch a cell.

## § the Worker and the map
- The Worker owns the wearing land. Once a season (`LAND_SYNC_STEPS`) its reply carries the land, with the number of the
  last stroke it has applied. The main thread takes it only when no stroke is in hand and none is still on its way, so
  a stroke is never undone; then it queues the 16-cell blocks whose land has moved `LAND_REDRAW_DELTA` since last drawn (~15 a season) and
  redraws one a frame, never in a frame that repaints the water (all at once: the water sheet at 10× fell to 40 fps).
- A stroke still sends the whole land to the Worker (as before); erosion since the last season's land is replaced by it.
  At most a season of wear on a few cells: too small to see.

## § tests
- Soil kept; land in 0..1; the same steps in any batches give the same land; no erosion without the flag.
- Rock: a river over bare rock cuts `ROCK_WEAR` as much as over deep soil; through thin soil, the soil at the full
  rate and the rest slowly; `ROCK_WEAR` 1 or no soil wears as before; still kept exactly.
- A steep slope onto a flat: the slope is cut and at least a third of it settles at the foot; the mouth holds.
- A rain film and dry land move nothing. Changed blocks only past the redraw step. The Worker sends the land once a season.
- A novice bot (random strokes for 10 years with erosion): the land stays sound and water still runs.
- Browser: after two years the map holds the worn land; a held stroke over a season is kept, and the land waits for it.

## § towers (B-032, Build 122, D-308): built, off; the owner waits for a second try (D-310)
Single cells that stand over 0.02 (half a contour step) above all four neighbours. Two causes: `scourBeds` lays all a flood carries on one
slack cell (up to 0.89), and a bend lays its beach on one river cell (up to 0.09, also with no scour).
- `SCOUR_LAY` 1: the soil is poured over the slack standing water joined to that cell, lowest beds first, level, never over the
  lowest dry bank; what finds no room stays on the beds it came from. `MEANDER_HEAP` 0.01: beach soil over that slides onto the 4 neighbours.
- Measured (`tools/tower-run.cjs`, land 2, 60 years, seeds 1 to 32, today → both on; soil kept, slip under 5e-4 of ~10⁴):
| | Idle | Novice | Novice, seeds 33 to 128 (not a gate) |
| --- | --- | --- | --- |
| Valleys with a tower | 32 → **0** | 32 → **0** | 96 → 4 (one or two cells, 0.028) |
| Sea at Year 10 / 30 / 60 | 24/21/23 → 24/25/23 | 24/23/20 → 24/**20**/24 | 72/66/67 → 63/71/73 |
| First run; run at Year 60 (median) | no salmon | Y7 → Y7; 10,300 → 11,560 | Y7 → Y7; 12,440 → 14,580 |
| Cells rivers moved onto since Year 20 | 23,185 → **18,712** | 23,627 → **19,158** | 65,536 → 56,435 |
| Soil the bends moved | 2,558 → 2,349 | 2,257 → 2,127 | 7,015 → 6,512 |
- **Failed (over a tenth off):** novice sea at Year 30, −13%; cells moved onto, −19%. The bends' own share (beyond `MEANDER_RATE` 0, idle)
  rose, 1,756 → 2,489: rivers also moved to get round the towers.
- A saved valley's towers, once on: gone in 6 to 9 years (5 valleys; today they come and go). No save change. A wash in a wet year: 1 → 8 ms.

## § later (roadmap)
- Rivers that swing sideways (meanders: cut the outer bank, build the inner), not just deepen and fill: options in
  `meanders.md` (Design 45, Q-029).
- Soil depth (M2): built in PR 14 (`systems/soil.md`): rivers cut soil first, then rock (at the same rate for now);
  bare slopes wash away. Rock wears more slowly than soil: built in PR 19 (§ rock). Roots hold: built in PR 17.
- An erosion sheet in the overlay group (where land was lost and gained): the Change sheet, Build 46 (`sheets.md`).
