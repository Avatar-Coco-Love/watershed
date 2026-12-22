# Meadows that look like land (spec, Design 115, for Build 121, D-299; Claude: a drawing fault of Build 109)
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
