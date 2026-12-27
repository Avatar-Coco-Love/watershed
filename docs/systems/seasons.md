# Seasons on the map: current rules

Status: showing each year on the map, with the clock and every rate unchanged, is **Confirmed** (D-109, owner). What
shows and how it looks is **Proposed** and Claude-led (look details). Code: `src/render/seasons.js` (when),
`src/render/water.js` § seasons (how), numbers in `src/config.js` § seasons on the map.

## Why
A year passes in 2 minutes at 1× (4 s at 30×; D-324), and woods, soil and rivers change over decades: between two glances the map
looked the same. Each season now has its own face, so time passing reads at a glance, even paused.

## What shows (map sheet only; the Water, Soil and Forest sheets stay analytic)
- **Autumn: the woods turn.** Under each wood a warm wash, amber dappled with rust cell by cell, as strong as the cover
  (none under `FOREST_MARK_MIN`). It comes in through late summer, is full mid-autumn and gone early in winter
  (`AUTUMN_SHOW`). The tree marks stay ink, as a survey sheet's symbols.
- **Winter: frost.** A pale wash over dry land, thin on the valley floor (`FROST_LOW`), thick on the heights
  (`FROST_HIGH`, rising between the heights in `FROST_LINE`), and thinner under a wood (`FROST_UNDER_WOOD`: a closed
  canopy keeps off 60%). From late autumn, full all winter, thawing in the first days of spring (`FROST_SHOW`).
- **Winter: snow** (Snowmelt 1, `snowmelt.md`). Dry land under snow is paper white with a blue stipple, over the
  frost; it lies from the snow the sim lays in winter and shrinks up the slopes through spring.
- **Winter: ice.** Still lakes (not their inked shore) go `ICE_MIX` of the way toward pale ice; rivers keep their ink,
  since they still run.
- **Spring: the wet ground greens.** Dry land the water has left damp (deeper than `OVERLAY_DAMP`, the Water sheet's
  "damp") takes a fresh green, from `SPRING_LOW` where just damp to `SPRING_HIGH` where nearly awash. After the thaw,
  full mid-spring, gone early in summer (`SPRING_SHOW`). It follows the water shown, so it rings the lakes and lines
  the streams, spreads in a wet spring, and shrinks in a dry one. Woods take it too (their ground stays damp).
  Why not the water itself: open water in spring is only ~10–20% more than in summer (5 to 6.5% against 4.5 to 6%),
  too little to read; damp ground swings more (15 to 16% in late spring, 10 to 12% in autumn; 29 to 37% in a wet
  spring; seeds 1, 3, 7, Year 7).

## Timing
- Read from the water's own step count (the water shown), not the clock, so the map never shows a season the water has
  not reached. The same at every speed; nothing here touches the simulation or the save.
- Each look is a ramp over the year: `[starts, full, fading, gone]` in seasons from the start of spring. The map sheet
  is repainted every `WATER_REDRAW_STEPS` (a fifth of a season), so a look comes in over two or three repaints.

## Cost (drawing budget, D-207)
- Spring's green is worked out each repaint (one test a dry cell, since it follows the water): `renderWater` +0.2 ms
  median unthrottled at 256² (0.8 → 1.0 ms).
- The season's wash is built into a cached layer of 32-bit pixels, rebuilt only when the look moves a ninth
  (`WASH_STEPS`) or the trees come back (once a season); a repaint copies it under the water. Measured at 4× throttle,
  256², over a year of repaints: `renderWater` p95 ~4 ms without seasons, ~5 ms with (built in full every repaint it
  was ~8 ms).
- Land reshaped in winter frosts by its new height at the next rebuild (within a season).

## Slices
1. **Build 32 (done):** autumn woods, winter frost and ice, on the map sheet.
2. **Built (PR 33, D-224):** spring greens the damp ground (§ what shows). The other options for a
   spring look: the high-water line came as Build 48 (`sheets.md`). Was: spring high water: a look that makes the spring flood read (options: rivers drawn wider in spring; a
   dotted high-water line kept through summer where spring water stood; a fresh-green wash on wet meadows).
