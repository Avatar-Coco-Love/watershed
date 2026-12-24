# Meadows that look like land (spec, Design 115, D-299; Claude: a drawing fault of Build 109)
**Status: on for new valleys since 0.3.124 (Build 123, D-309),** land 3 with a fall of 6e-4 (`FILL_DROP_ROUND`). Results at the end; Q-061 asks about the fall.
**Seen:** on 5 of 6 start valleys looked at (No. 2, 3, 5, 7, 11; not 1) the filled beds (`sea.md`) are flat slabs crossed by ruler-straight
45° contour lines, in the middle of the first screen a new player sees. A survey map has none (D-101). Cause: `flood`
(`sim/terrain.js`) counts steps along 4 ways, so "equally far from the outlet" is a diamond.
**The way (a prototype was run):** in `flood`, a cell's level comes from its two lowest finished neighbours, one a
side and one above or below: `(a + b + √(2f² − (a − b)²)) / 2` when they differ by less than `f`, else the lower + `f`. That is distance in
all directions, and each cell still has a lower neighbour among the 4, so no pits. `f` is `FILL_DROP` × (0.3 + 1.6 × smooth noise 20 cells wide, its own salt).
| 32 seeds, idle, Year 10 | Sea | Raised a valley |
| --- | --- | --- |
| Land 2 (now, D-290) | 24 | 8,100 |
| Round only (`f` even) | 22 | 7,700 |
| **Round and uneven** | **25** | 7,800 |
Contours then curve like the land round them. Streams on the meadow still run partly straight (the water moves 4 ways): not this build.
- **Land 3** beside 1 and 2, both kept byte for byte (`land.test`); `makeTerrain`, the save's `land` (it reads all but 2 as 1
  today) and the Worker take 3. Saved valleys keep theirs. If Q-049 is answered first, its number goes into land 3.
- **Ship if** 24 or more of 32 reach the sea at Year 10, novice 60 years are no worse than land 2's (sea 23 at Year 30,
  first run Year 7, run 13,400; within a tenth), and no more cells are raised. Else report, and keep land 2.
- **Tests:** land 1 and 2 pinned, land 3 pinned; only raised, only in lakes; no pit on the head's way; of the meadows'
  contour pieces, the share within 2° of 45° falls to that of the hills (fails on land 2); making it under 100 ms.
- **Not chosen:** smoothing the lines when drawn (the map would lie about the land); bumps on the bed (they pond).

## Built and measured (Build 121, D-307)
`floodRound` (`sim/terrain.js` § round beds), `FILL_UNEVEN`, `FILL_UNEVEN_CELLS`. `tools/sea-run.cjs --shapes land,land3`. Contour pieces within
2° of 45° on the beds: land 2 **99%**, land 3 **4.6%**, the hills 4.7%. No pits; made in 41 ms (land 2: 33).
| | Gate | Land 2 today | Land 3 (spec) | Land 3 steeper, `FILL_DROP` 6e-4 |
| --- | --- | --- | --- | --- |
| Sea at Year 10, idle, 32 seeds | 24 or more | 24 | **22: fails** | 24 |
| The same, seeds 33 to 128 (not a gate) | | 76 of 96 | 69 | 74 |
| Novice, sea at Year 10 / 30 / 60 | Y30: 23, within a tenth | 24 / 23 / 20 | 23 / 24 / 26 | 24 / 25 / 25 |
| Novice, first run (median) | Year 7, within a tenth | 7 | **8: fails** | 7 |
| Novice, run at Year 60 (median) | no worse than land 2 | 10,300 | 10,700 | 13,100 |
| Cells raised a valley | no more than land 2 | 8,105 | 8,042 | **8,526: fails** (+5%) |
- **The prototype's 25 was a lucky draw of the noise:** round only gives its 22 and 7,700 again; seven draws of the noise give 22, 23, 22,
  22, 22, 19 and 20, never 24. No draw was picked for its count.
- Land 2's run is 10,300 in today's game, not the 13,400 of 0.3.109: compare with a fresh run of land 2, not the old table.
- 6e-4 was tried after the gate failed, one of two (5.5e-4: 24 of 32, 68 of 96, 8,287 cells). The owner took it (Q-059 a, D-309).
- Land 3's bytes are pinned by `land.test` for good since 0.3.124: a change is a land 4.

## Switched on (Build 123, D-309): measured again, and on valleys not looked at before
Seeds 1 to 32 give the last column above to the digit. Its gate "no more cells raised" is missed by 5%: the owner accepted that. But 6e-4 was
chosen on seeds 1 to 128, so seeds 257 on (129 to 256 are kept for Build 124) are the honest check, and there it is a little behind land 2:
| Fresh runs, land 2 → land 3 | Seeds 1 to 32 | 1 to 128 | 257 on (new) |
| --- | --- | --- | --- |
| Sea at Year 10, idle | 24 → 24 | 100 → 98 | 101 → **93** of 128 |
| Novice, sea at Year 10 / 30 / 60 | 24/23/20 → 24/25/25 | | 26/27/25 → **23**/26/24 of 32 |
| Novice, first run; run at Year 60 (median) | Y7 → Y7; 10,296 → 13,092 | | Y6 → Y6; 10,704 → **9,516** (−11%) |
| Cells raised a valley, idle | 8,105 → 8,526 | 8,283 → 8,457 | 9,194 → 9,254 |
- Over all 256: 201 → 191 reach the sea at Year 10 (79% → 75%), 1% more cells raised, not 5%. The bigger run at Year 60 was luck.
- **7e-4** on the same 256: **199**, 8% more cells raised than land 2 (seeds 1 to 32: 26). Not built in: Q-061.
