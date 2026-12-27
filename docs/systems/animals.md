# The Animals button (built, Build 133; D-318)

Status: button, plate and lines are **Confirmed** by the owner from a mock-up (2026-12-26). The rest is Claude-led. What a tap does to the valley stays as it was
(`beavers.md` § Beavers 2, `stocked.md`, `salmon.md`; on the lift, D-305). Built: `src/ui/animals.js`, `src/ui/invite.js`; `tests/animals.test.cjs`.

## Why
"Invite" was not self-explanatory: nothing on the bar said that it adds salmon to any water and brings beavers to a brown dotted ring.

## What the player sees
- The bar button reads **Animals** (it was Invite; the tool is still `invite` in the code), in the same place between Plant and Map.
- Choosing it opens a plate above the bar, where the brush plate stands for Raise, Lower and Plant: two buttons side by side,
  **Salmon | Beavers**, the chosen one dark as on the bar, each 44 px or more. Beside the map (landscape, PC) it is 130 px wide, as the brush plate.
- Over it one line, on the same paper with the same thin ink border; it takes no taps, they reach the map:
  - Salmon: "Tap a lake or river to add salmon"
  - Beavers: "Tap a brown dotted circle: beavers come next spring"
  - Beavers, no such circle: "No brown circle yet: beavers need woods by a stream"; with the player's three placed (D-322): "All 3 of your beaver families live here"

## Settled in the build (Claude-led)
- **320 px:** the tight bar (320 to 360 px) has 12.5 px letters, 1 px beside each word and no side margins: one row, 44 px targets (tested with letters 7% wider).
- **A tap** goes to the chosen animal's ring in reach first. Then, changing nothing, to an answer:

| Chosen | red ring | brown ring | water | dry land |
| --- | --- | --- | --- | --- |
| Salmon | they climb there | not shown (Build 141): as the ground under it | 20 salmon, and how they will fare | "No water here" |
| Beavers | not shown: as the ground under it | they come next spring | "For salmon, choose Salmon" | where, or what they need |

- **The red rings' note** says "Tap it with Animals". The player's words say "circle" for both rings, as the owner's line does.
- **The brown rings** have a pale band under brown dots (`BEAVER_RING_PALE`, `BEAVER_RING_INK`), as the red ones: dark on dark trees they could not be found.
- **Keys:** I chooses Animals and steps between the chosen animal's rings, with an answer when there is none; **G**, the plate's second button for the other tools, switches.
- **Hints, replies and the sheet key** stand clear above the line: `hint.under(top)` lifts their place, over the map's lower edge where there is no other room.
- The choice (`game.animal`) is kept for the visit; the first time it is Salmon.
