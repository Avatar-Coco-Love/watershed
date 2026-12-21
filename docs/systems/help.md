# How to play, and the hints again (spec, Design 55)

Status: **Proposed**, Claude-led (UI layout and wording, D-117). Fills two rows of `menu.md` § later ("How to play";
Settings' "show the hints again") without a Settings page: each row appears only when there is something behind it.
No new mechanic, no save change (`SAVE_FORMAT` unchanged; the hints keep their own storage key).

## Why
Played 0.2.54 at 390×844 (Design 55): the three first-minute hints go after 25 to 40 s each and never come back.
A player who missed one (or a second person handed the phone) has no way to learn that two fingers pan, that
Lower exists on touch, or what the keys are. On a PC the keys are named only in the hints.

## How to play (Build 57, built in 0.2.57)
- **Where:** a third button on the menu's main plate, between Continue and New valley: **How to play**. Key **H**
  (and **?**) opens the menu straight onto it; on the map H and ? do nothing today.
- **What it holds:** a plate in the menu's style (paper, ink border, serif, ≤ 320 px wide, scrolls inside itself
  if taller than the screen), a short list; the input the device has comes first (`pointer: coarse` → touch first):
  - Touch: hold a finger to shape · Raise, Lower or Plant picks what it does · Invite, then a dotted ring, brings beavers (brown) or salmon (red) · two fingers pinch to zoom and drag to
    move · the sheet button steps Map, Water, Soil, Forest, Change · the speed button steps 1×, 3×, 10× (on the full
    bar instead, Audit 60, D-119: Water, Soil, Forest, Change show a sheet, tap again for the map · 1×, 3×, 10× set the speed).
  - Mouse: hold the left button to shape (right button lowers) · the wheel zooms · middle button or Alt + drag moves.
  - Keys: R, L, P tools · I Invite (steps between rings) · W, S, F, C sheets · Space pause · 1, 2, 3 speeds · arrows move the brush, Enter or E
    holds it down · + and − zoom, 0 fits · N sound on or off (Build 72) · M or Esc the menu · H this page.
  - One closing line on the goal, in today's words only (no new story, `VISION.md` pitch): "Plant woods to hold the
    soil; watch the water, the floods, the dry years and the fires shape the valley."
  - Built in Build 92 (D-272): a phone turned while the page shows refills the touch rows for the new bar at once.
  - A **Back** button (focus lands on it), Esc goes back to the main plate, a second Esc closes the menu.
- **Wording:** read from the same table the hud's keyboard uses where it can (a test checks every key named exists).
- **Not chosen:** a separate help button in the bar (no room at 320 px, D-114); a tutorial valley (Q-004 is the
  owner's); pictures of gestures (no image files; text is enough at this size).
- **Tests (`tests/help.test.cjs`):** the button ≥ 44 px at 390×844, 320×568, 844×390, 1280×800; H and ? open it,
  Esc steps back then closes; the clock stays paused while it is open and resumes as before; every key it names
  does something in `hud.js`/`input.js`; the plate fits or scrolls at 320×568; touch first on a coarse pointer.

## The hints again (Build 58, built in 0.2.58)
- **Where:** at the foot of the How to play plate, a button **Show the first hints again**.
- **What it does:** clears the hints' flag (`HINT_KEY`) and starts the hint steps over from "shape" on this visit,
  then closes the menu (the clock resumes as before). Since Build 104 it also forgets the sheets' first-time plates
  (`views.md`), so each shows again. The valley and its save are untouched. With no storage it
  still works for this visit. The sheet key (Build 56) yields to the hints as usual.
- **Tests (in `help.test.cjs` and `hint.test.cjs`):** after the button the shape hint shows; a stroke moves it on as on
  a first visit; a reload keeps the steps where they got to; the save is byte for byte the same; the hint flag is
  the only storage key touched.
