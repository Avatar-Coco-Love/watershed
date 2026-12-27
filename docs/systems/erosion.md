# Erosion: rivers wear the land and lay it down again

Status: **Proposed**; built in PR 11 (D-211); rock wears slowly since PR 19 (D-216, § rock). Split from `water.md` (near its 8 KB cap). Open choice:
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

## § rates (owner, D-325: about 3 times slower a year than up to 0.3.143; all five wear rates a fifth, `EROSION_RATE` 3 → 0.6)
- Land moved a year (mean |change|, 8 untouched valleys, 60 years, 256²): **3.0 times less**, the wet years' jumps too. Contour bands crossed since Year 1, by Year 60: 17% → 7%.
- Seeds 129 to 256, old → new: sea at Year 10 idle 94 → 92, novice 96 → 92; Year 30 91 → 92, 94 → 90; Year 60 93 → 98, 91 → 94; no tower; first run Y7 as before.
  Rivers moved onto 45% fewer cells. River cells 6.3 → 5.6% of the valley (8 seeds, Years 21 to 60).
- Cost: the wearing runs every `EROSION_EVERY` (3) water steps, 3 times as hard (measured: the same land to 3 figures).
  On a 4× throttled thread a 4-year valley's step is ~9.4 ms plain and ~18 ms with wearing: ~12 ms a step on average.

## § rock (Build 19, D-216; Q-021 a placeholder, `ROCK_WEAR` = 0.25)
- A river's cut takes a cell's soil at the full rate; whatever it would take beyond that, from the rock beneath, is
  only `ROCK_WEAR` as much. Deposits are soil, as before. With no soil layer (old tests, tools) all land wears alike.
- Each cell's cut is counted against its soil as it sends to each neighbour in turn, before the slump spread; a cell
  can thus lose a touch of rock to a neighbour's slump at the full rate. Too small to see; kept exactly as before.
- Measured at the old rate on seeds 1 to 4 (128², rain and wash, no forest), rock as soft as soil → `ROCK_WEAR` 0.25: in 30 years the
  deepest cut 0.05–0.08 → 0.016–0.036 and rock worn away falls to a quarter or less (cells losing over 0.01 of rock:
  0.4–2.3% → 0–0.7%); in 100 years 0.08–0.13 → 0.05–0.08. Soil moved by rivers falls ~25%; bare rock share unchanged
  (±2 points). So rivers now cut quickly through soil, then slow at the rock: valleys keep their shape for centuries.
- Q-021 (b) 0.5: deepest 30-year cut 0.027–0.05; (c) 0.1: 0.016–0.022 (rock barely wears). Same cost: one branch a cell.

## § the Worker and the map
- The Worker owns the wearing land. Once a season (`LAND_SYNC_STEPS`) its reply carries the land, with the number of the
  last stroke it has applied. The main thread takes it only when no stroke is in hand and none is still on its way, so
  a stroke is never undone; then it queues the 16-cell blocks whose land has moved `LAND_REDRAW_DELTA` since last drawn (60 to 140 wait at 10×) and
  redraws one a frame (and one off screen), the longest waiting first (B-034), never in a frame that repaints the water (all at once: the water sheet at 10× fell to 40 fps).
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

## § towers (B-032; D-308, D-310, D-311, D-316): cured, on since Build 131
Single cells that stood over 0.02 (half a contour step) above all four neighbours, in every valley. Two causes: `scourBeds` laid all a flood
carries on one slack cell (up to 0.95), and a bend lays its beach on one river cell. First fix, Build 122: `archive/erosion-towers-122.md`.
- `SCOUR_LAY` 1 (`sim/lay.js`): half the soil is laid as a delta, highest where the river comes in, falling 0.01 a cell, at most 12 cells wide and
  0.005 out of the water; the rest fills the lowest beds, level. What finds no room runs on to the next slack water, or out at the mouth.
- `MEANDER_HEAP` 0.015: any cell that stands more than that over all four neighbours, soil or rock, slides down onto them.
- Tuned on seeds 1 to 64, then frozen and committed with its gates (`tools/tower-gates.cjs`), then judged once (land 3, 60 years, seeds 129 to 256):
| Before → on (each within a tenth) | Idle | Novice |
| --- | --- | --- |
| Valleys with a tower | 128 → **0** | 128 → **0** |
| Rivers to the sea at Year 10 | 101 → 94 (−7%) | 95 → 96 |
| At Year 30 | 94 → 91 | 93 → 94 |
| At Year 60 | 84 → **93 (+10.7%): missed**, 92 allowed; accepted (Q-062) | 89 → 91 |
| First run (median) | no salmon | Y7 → Y7 |
| Cells rivers moved onto | 86,745 → 86,281 | 86,870 → 85,848 |
- What steers it: all laid lowest first, more rivers reach the sea (+16% at Year 60) and wander less (−10%); all as a delta, the other way (sea −11%).
- A saved valley's towers: gone within a year (4 valleys, up to 125 towers; again in Build 131, 2 saves of 0.3.131). No save change. A wash step in a wet year (Node, p95):
  16 to 20 → 26 to 29 ms; the longest 28 → 57. In the game (Build 131: 10×, page and Worker 4× slower, three wet years, 17 runs): frames as before; at worst
  the water runs 2.1 s behind the clock, before 1.7 s.

## § later (roadmap)
- Rivers that swing sideways (meanders: cut the outer bank, build the inner), not just deepen and fill: options in
  `meanders.md` (Design 45, Q-029).
- Soil depth (M2): built in PR 14 (`systems/soil.md`): rivers cut soil first, then rock (at the same rate for now);
  bare slopes wash away. Rock wears more slowly than soil: built in PR 19 (§ rock). Roots hold: built in PR 17.
- An erosion sheet in the overlay group (where land was lost and gained): the Change sheet, Build 46 (`sheets.md`).
