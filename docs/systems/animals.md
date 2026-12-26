# The Animals button (spec for Build 133; D-318)

Status: button, plate and lines are **Confirmed** by the owner from a mock-up (2026-12-26). The rest is Claude-led. What a tap does to the valley stays as it is
(`beavers.md` § Beavers 2, `stocked.md`, `salmon.md`; on the lift, D-305).

## Why
"Invite" is not self-explanatory: nothing on the bar says that it adds salmon to any water and brings beavers to a brown dotted ring.

## What the player sees
- The bar button reads **Animals** (it was Invite), in the same place between Plant and Map.
- Choosing it opens a plate above the bar, where the brush plate stands for Raise, Lower and Plant (Invite hides that one): two buttons side by side,
  **Salmon | Beavers**, the chosen one dark as on the bar, each 44 px or more.
- Over it one line, on the same paper with the same thin ink border:
  - Salmon: "Tap a lake or river to add salmon"
  - Beavers: "Tap a brown dotted circle: beavers come next spring"

## To settle in the build (Claude-led)
- **320 px:** "Animals" pushes the bar to a second row there, even with Raise and Lower sharing a button (`hud.js` fitBar). It must stay one row with 44 px targets: less padding,
  or a narrower label elsewhere. Measured in the mock-up; solve it first.
- **The red salmon rings** (salmon nearly reach clean gravel): under Salmon a tap on one should still invite them there. Say so where the ring's own note does; the line
  above stays as the owner approved it.
- **A tap meant for the other animal:** with Beavers chosen a tap on water adds no salmon, and with Salmon a brown ring brings no beavers; each gets an answer (`replies.md`).
- **No brown ring on the map:** what the Beavers line then says (beavers need woods by a stream), so that nobody hunts for a circle that is not there.
- **The I key** chooses Animals, then steps between the rings of the chosen animal; a key way to switch between the two.
- **First-time hints and How to play** say "Invite" (`help.js`, `key.js` notes, `help.md`): every word follows the button. The plate must not cover a hint, a reply or the sheet key.
- The choice is kept for the visit; the first time it is Salmon.

## Testing it needs
`npm test`, `npm run touch` (all 7 sizes), screenshots at 390×844 and 320×568; no sweep.
