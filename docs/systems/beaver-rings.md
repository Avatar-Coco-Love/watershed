# The beavers' brown circles (Build 141)

Status: **Confirmed** by the owner (2026-12-27): only the player's own beavers count against the three places (D-322); circles show only while
placing beavers, and stay put for years (D-323). The numbers and words are Claude-led. Code: `src/sim/beaver.js` § rings; `tests/beaverrings.test.cjs`.

## Why
The owner's girlfriend, at 1×: the circles show up, say there are too many beavers already, vanish quickly and come back quickly. Measured on 0.3.141
(8 valleys, 60 years, three streamside woods): a circle stood 3 months (median), 84% under a year; one vanished 131 times a valley; 17 of 61 taps brought nothing.
Each season the circles were chosen afresh by hard limits on that season's flow, and an invite was dropped if the stream had just moved over a limit.

## The rule
- **Chosen once a year,** as the year turns, never with a season: a fit stream with half of `BEAVER_WOOD` near, the most wooded first, `BEAVER_APART` from every colony and each other, one for
  each place the player has left.
- **It stays put.** It goes only when its place has failed limits `BEAVER_RING_EASE` (3) times looser, or its wood fallen under `BEAVER_RING_WOOD` (0.4) of `BEAVER_WOOD`, for
  `BEAVER_RING_YEARS` (5) in a row; at once when the wood is all but gone (`BEAVER_RING_BARE`, 0.2: a fire, or Clear).
- **A poor one gives way:** a circle whose wood has not reached `BEAVER_WOOD` after `BEAVER_RING_STAY` (10) years moves to a ready stream that has no room or stands too near.
- **A tap always works.** Every circle tapped is kept (`forest.invites`; it was one at a time), and brings a colony the next spring even in the circle's last failing year. Only woods gone
  in between stop it, and then a note says so.
- **Only yours count.** A colony the player invited carries `INVITED` (bit 8 of its flags). The player has `BEAVER_MAX` (3) places. Beavers that come by themselves have a limit of 3 of their own
  (six at most in a valley): they take a ready site away from the circles, or else settle at a ready circle, and the next year another circle may come.
- **When they show:** the brown ones while Animals is chosen with Beavers, the red ones with Salmon (`forest.calling`, set each frame by `ui/treework.js`); a place invited keeps its
  lodge mark on every tool. A hidden circle takes no tap. The first time there is one, a line says where to look (`ui/firsts.js`).
- **Full** means the player has placed three; the plate says so before a tap: "All 3 of your beaver families live here".

## Saved
Format 16: `rings`, `ringAge` (the year each came, years failing) and `invites`. An older save keeps its invite, has its circles chosen as it is read, and its colonies count
as come by themselves, so all three places are free.

## Measured (`node tools/brown-rings.cjs`; the same 8 valleys, 60 years)
| | before | now |
| --- | --- | --- |
| a circle stands (median; those still there at Year 60 count as long as they had) | 0.25 years | 31 years |
| stands under a year | 84% | 0% |
| vanishes with no beavers there, a valley | 131 times | 2 times |
| back in the same place within 3 years, a valley | 56 times | never |
| taps that brought beavers the next spring | 44 of 61 | 70 of 70 |
| colonies that came by themselves (no taps) | 31 | 31 |

With a tap every 3 years a valley holds 4 to 5 colonies from Year 20 (before: 2 to 3). A few invited to a thin wood leave again within 1 to 3 years, as before (Q-039).
