# The towers' first fix, as measured in Build 122 (moved word for word from `systems/erosion.md` in Build 124)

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
