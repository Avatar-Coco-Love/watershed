# Log, PR 13 (moved word for word from LOG.md in Build 16)

## PR 13 · v0.1.13 · Learn 13: M1 ready for strangers on phones (2026-12-07)
- **What:** played v0.1.12 with Playwright at 390×844 (touch) as a first-time player, then 320×568, 844×390, 1280×800.
  The one blocker found: nothing says to touch the map (the buttons say Raise and Lower, but not where). Fixed with
  first-minute hints (`src/ui/hint.js`, D-105): a dashed plate under the map, "Hold a finger on the map to raise land"
  (mouse wording on a PC), then "Tap 10× to pass the years, then Water to see where it runs"; gone once Water opens
  or after 25 s, remembered under `watershed.hints` (not the save; SAVE_FORMAT unchanged). Share message and what to
  watch for: `playtests/m1.md`. "Share it" heads Waiting on the owner. D-012: M2's minor starts with its first Build.
  Tests: hint (22; 18 fail on the old code). LOG PR 9 to 10 archived.
- **Observed:** no errors at any size; all buttons 48 px with word labels; Water and the speed buttons sit in plain
  sight in the bar. At 1× a year takes 40 s, so a first minute at 1× shows little: the second hint points to 10×. On
  valley No. 1 at 10×, the plate says Wet year ~30 s after tapping 10× (Year 9) and the main map shows the rivers
  spread with no need for the water sheet. Already in Debt, not blockers: the map fills the middle ~44% of a tall
  phone; the bar wraps to two rows in portrait. Not checked: a real thumb (that is what the playtest is for).
- **Bugs:** none.
- **Claude-led picks (change any with one line):** hint wording above (finger / mouse versions; keyboard keys named on a
  PC); a dashed-border plate, 15 px italic, centred in the gap between the map and the bar, or under the title plate
  on a short landscape screen, none if neither fits (56 px); two steps, the 2nd ends at the water sheet or 25 s
  (`HINT_TIME_SECONDS`); shown once per browser; share message wording, 5-minute ask, 8 things to watch for.
