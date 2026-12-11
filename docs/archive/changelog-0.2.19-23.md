# Changelog, v0.2.19 to v0.2.23 (moved word for word from CHANGELOG.md in Audit 40, near the cap)

## v0.2.23 (2026-12-10)
- Nothing new to see: the code that draws the map moved into its own file, to make room for what comes next. The game
  should look and play exactly as in 0.2.22; if anything looks different, that is a bug.

## v0.2.22 (2026-12-07)
- Shaping land is smoother on slow phones. While you hold a finger down, the contour lines under it are drawn as thin
  quick sketches; the moment you lift, they are inked in at full weight. The brush's own frame time is now a third of what it was.
- Fix: after a long hold, a few lines just outside the latest dab could stay where the land used to be until the
  brush passed again.

## v0.2.21 (2026-12-07)
- Floods now leave silt. In a wet year, where the flood water spreads and stands still beside a river, it drops a skin
  of new soil: the plain beside the river slowly builds up, and lakes fed by a river slowly fill. Watch the **Soil**
  sheet after a wet year. The river itself runs too fast to drop any.

## v0.2.20 (2026-12-07)
- Fix: pressing Enter on a button (or on Continue in the menu) no longer skips the first hint, "hold a finger on the
  map", before you have shaped any land.
- Fix: woods no longer grow up to a year younger each time the game is reloaded; tree ages now keep to the nearest year.

## v0.2.19 (2026-12-07)
- Rock is harder than soil. Rivers still cut quickly through soil, but once they reach the rock beneath they wear it
  only a quarter as fast, so river beds settle and the valley keeps its shape for centuries instead of sinking.
