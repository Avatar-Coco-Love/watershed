# Beavers 1: built and tests (moved word for word from `systems/beavers.md` in PR 67)

## Built (Beavers 1, PR 66, D-242; `sim/beaver.js`, `tools/beaver-run.cjs`)
The rule above, after three changes the first runs asked for (D-242): `BEAVER_DAM` 0.02, not 0.008 (ponds of 0 to 3
cells); the crest over the bed below and the dam out to a bank that high (water ran round a dam that ended at the
first dry bank); the bed-gentle test (a stream's last cell into a lake backed up nothing).
Measured (256², seeds 1 to 4, 100 years, each valley beside itself with `BEAVER_MAX` 0 under the same weather):
- **When:** idle: no colony ever. novice: first colony Year 7 to 11, 3 by Year 20 to 40 (the cap). streamside (one
  wood planted by the gentle stream nearest the centre, Year 2): first colony 8 to 26 years after planting, 32 to
  104 s at 10× (9, 26, 8, 25 by seed: the arrival draw is per year). In the browser (390×844, seeds 1 and 3): 9.4 and 8.4
  years, 38 and 34 s at 10×; the note shows, then the pond.
- **Pond, a year on** (open cells within 8 over the before / cells deeper by half `WATER_SHOW`): −15 to +15 / 0 to 24;
  aim 8 to 40 met by about a third. **Wetland within 6, 10 years on:** more than the before at 20 of 24 dams
  (often 2 to 15×). **Below a dam:** a wet spring's flow falls 2 to 27× (the flood held back), but a dry summer's
  falls too (the pond keeps it; the spec hoped it would rise): Q-038.
- **Land:** rivers and open water within 0.2 points of the before; `forest.built` tallies every lift (tested).
  **Cost:** under 0.15 ms a year at 256² (a site scan 0.5 to 1.1 ms, only in years the draw falls).

## Tests (Beavers 1; `tests/beaver.test.cjs`, built)
No colony without woods, on a steep stream, on a river over `BEAVER_FLOW` or in a lake; spacing and the cap hold; a
ready site gets one within 20 years on a seeded valley; the same seed gives the same colonies; the dam stands
`BEAVER_DAM` over the bed and water stands deeper upstream within a year; a dam lowered by a stroke is back the next
year; a fire that takes every tree in reach ends the colony; save round-trip and the 6 → 7 upgrade; marks drawn.

