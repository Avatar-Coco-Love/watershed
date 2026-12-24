# Sea-reaching start valleys (spec, Design 105, D-288; Shared: mechanics and balance)

Status: the direction is the owner's (D-284: "every new valley starts with at least one river that reaches the
mouth"). The way to do it is **Confirmed**: fill the lakes (Q-048 a, D-289, owner 2026-12-21); its numbers stay
Shared and **Proposed**. Code would sit in
`src/sim/terrain.js` (pure). No names or story.

## Measured first (`tools/sea-run.cjs`, 256², the land as made today, D-202)
"Reaches the sea" here: the salmon way (`salmon.md`) holds a river cell (season-long flow over `RIVER_FLOW`) in the
upper half of the map, so one long river runs from the upper valley to the mouth.
- **Today: 3 of 64 seeds at Year 10, 7 of 64 at Year 30** (idle). At Year 30 a median of 14% of river cells are on the
  way, and the way reaches a median 19% of the map up from the mouth. 60 of 64 seeds send half or more of their river
  cells into lakes with no way out (their water leaves by drying, `water.md` § pools).
- **But a run still comes:** the novice bot (random woods, 30 years) gets a first run on 32 of 32 seeds, median
  Year 11, on the short rivers by the bottom edge. A long river to the sea makes the run larger, not possible.
- **Why the rivers stop:** lakes on the valley floor dry as fast as they fill (a lake overflows only when about 7.5
  times its area drains to it: mean evaporation 5.25 against rain 0.7, `RAIN`, `EVAPORATION`); 42 of 64 seeds have
  land clamped flat at height 0, where water spreads in a sheet too thin to count as a river or a lake; a channel
  cut down cannot go below 0, and a channel from the valley's head gathers too little water to be a river.

## Ways tried (32 seeds; novice 60 years, idle 30; sea at Year 10 / 30 / 60)
| Way | Sea Y10 | Sea Y30 | Sea Y60 | First run (median) | Run at Y60 (median) | Land changed |
| --- | --- | --- | --- | --- | --- | --- |
| Today | 2 | 3 | 5 | Y11 | 6,072 | none |
| **Fill** the lakes on the valley's way to the mouth | **16** | 17 (idle 19) | **23** | Y10 | **10,500** | 6,500 cells raised (10%), mean 0.08, most 0.36 |
| Carve a channel down the valley line | 5 | 5 | 9 | Y11 | 7,200 | 1,500 cells cut, mean 0.10, most 0.44 |
| Least-cut channel (head to the mouth's low point) | 5 | 4 | 7 | Y11 | 5,604 | 2,050 cells cut, mean 0.10, most 0.43 |
Also tried, idle at Year 30 (not offered): every valley-floor lake filled 18; the floor tilted then a least-cut
channel 6; the biggest lake given a way out at its rain-fed level 7; the valley tilted twice as much 3; evaporation
halved 10 (a balance change everywhere, Q-009). The contour step is 0.04: fill's mean is two contour lines.
- **Fill** (`fill` in the tool): a priority flood from the mouth's row gives each cell its way out and spill level;
  from the valley's head (the lowest cell near the valley line in the top 8 rows) down that way, each lake it runs
  through is filled to its spill level, falling `DROP` (2e-4) a cell toward its outlet. The lake beds on the valley
  floor become flat, gently falling meadows; lakes off the way stay. Cost at New valley about 35 ms in Node with
  the CPU busy (a heap in plain arrays; a typed heap is faster), once.
- **Carve** cuts a gorge of up to 11 contour lines where the line crosses a ridge, and still fails where the valley
  floor sits at 0.

## The way: fill (Confirmed, Q-048 a, D-289; its numbers Proposed)
**Fill** the lakes on the valley's way to the mouth: the only way that more than doubles the valleys with a river
to the sea (2 → 16 of 32 at Year 10, 23 at Year 60) and the run (+73% at Year 60), with the gentlest look (lake beds
become meadows; no gorges). It is not yet "every valley": half still end in a lake at Year 10. Build 109 tries one
pass more before it ships (Claude: code): fill the way from the lake most land drains to, as well as from the head,
and ships when 24 of 32 seeds reach the sea at Year 10, or reports to the owner with the number it reached.

## Built (Build 109, PR 109; D-290)
`sim/terrain.js` § fill: `makeTerrain(seed, size, land)`, land 2 (`C.LAND`) for New valley, Today's valley and a link.
The second pass (the way out of the one lake most land drains to, `FILL_LAKES` 1, its pit in the top 60%) added
nothing on its own (idle, Year 10: 14 of 32 either way, `DROP` 2e-4). What reached the aim was the bed's fall:
`FILL_DROP` 2e-4 → **5e-4** (land 2's; land 3 has 6e-4, D-309). `tools/sea-run.cjs --shapes land` (32 seeds):
| `FILL_DROP` | Sea Y10 (idle) | Raised a valley | Mean | Most |
| --- | --- | --- | --- | --- |
| 2e-4 (spec) | 14 | 6,800 (10%) | 0.087 | 0.36 |
| **5e-4 (built)** | **24** | 8,100 (12%) | 0.100 | 0.41 |
| 1e-3 | 31 | 12,600 (19%) | 0.120 | 0.49 |
Built, novice 60 years: sea at Year 10 / 30 / 60 **24 / 23 / 21** of 32 (today 2 / 3 / 5); first run median
**Year 7** (today 11); run at Year 60 median **13,400** (today 6,072). Making land 2: ~55 ms in Node, once.
**Land 2 is fixed from 0.3.109 on** (Audit 110, D-291): saved valleys make their Year 1 again from the land number, so a
changed `FILL_*` number ships as a new land beside it (Q-049's answer is land 3); `land.test` pins each land's bytes.

## Old valleys stay as they are (checked in the code)
- A saved valley keeps every height (`sim/save.js`; `src/main.js` sets `terrain.height` from the save), so a saved
  valley's land never changes.
- But three things make the start land again from the seed: the Change sheet's Year 1 (`sim/worker.js` 'base' calls
  `makeTerrain(seed)`), the time-lapse's Year 1 for a save without one (`ui/lapse.js` `gotBase`), and any `?seed=N`
  link. So `makeTerrain(seed, size, land)` takes a land number: 1 = as made up to 0.3.108, 2 = filled. The save
  keeps it (`land`, `SAVE_FORMAT` 13 → 14, upgrade: 1, plus a test that a format-13 valley's Change sheet shows no
  change at Year 1); the Worker's 'init' carries it to 'base'. New valley, Today's valley and a link start land 2.
- Not kept safe: a `?seed=N` link shared before Build 109 opens that number's new land; Today's valley on the day it
  ships differs between a player who started it before (land 1, kept) and after (land 2).

## Tests (Build 109)
Land 1 is byte for byte today's; land 2 changes only raised lake cells on the head's way; a format-13 save loads as
land 1 and its Change sheet at Year 1 is blank; the tool's count at Year 10 is written in the LOG; the same seed
gives the same land.

Since 0.3.124 new valleys are **land 3**: the same lakes filled, with curved contours and a fall of 6e-4 (`meadows.md`, D-309).
