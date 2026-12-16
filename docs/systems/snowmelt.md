# Snowmelt: snow on the heights, melting into the streams in spring

Status: **Proposed** (Build 82, Snowmelt 1, D-258; Build 84, Snowmelt 2, woods shade the snow, D-262; Build 86, Snowmelt 3, rain on snow, D-263, D-266; Build 91, Snowmelt 4, snowy and thin winters, D-271). Snowmelt is a mechanic (Shared); in the owner's run of 6 every
Shared question takes the recommended option (D-251), so Snowmelt 1 builds (a) below. Look stays within the living
topographic map (D-101, Confirmed). Code: `src/sim/snow.js` (melt, share), `stepWater`'s `snowing` (snowfall) and
`advanceWater` in `src/sim/water.js`; drawn by `snowWord` in `src/render/water.js`. Numbers: `config.js` § snow.
Tests: `tests/snow.test.cjs`. Measuring run: `tools/snow-run.cjs`. Earlier notes: `water.md` (winter rain
placeholder), `floods.md` § later, `seasons.md` (frost, ice).

## What the player sees (the goal)
In winter the high ground turns white: a survey sheet's snowfield, paper white with a fine blue stipple, deepest on
the peaks and fading at its edge. Through spring the white shrinks up the slopes, low ground first, and the streams
below run fuller into summer. A valley shaped higher (Raise) holds more snow; one cut down holds less.

## Options (Shared; (a) built)
- **(a, recommended, built) A snowpack above a snow line.** Winter's rain on high ground lies as snow instead of
  running: none below `SNOW_LINE[0]` of the land's height, all above `SNOW_LINE[1]`, a share between. In spring each
  cell melts an even share a step, gone `SNOW_GONE[0]` of the way through spring at the line's foot and by
  `SNOW_GONE[1]` at its top. Every drop is kept; snow is saved (format 12). Simple, readable, and a new link:
  heights → snow → the streams' timing.
- **(b) Snow by warmth (degree-days).** A temperature per cell from height and the day of the year; snow falls when
  cold anywhere, from late autumn, and melts by warmth, so warm spells thaw it mid-winter. Truer, but a new layer
  to tune and explain, and twice the cost a step. Not chosen now; a later slice could add it.
- **(c) No held snow: a spring melt pulse.** Extra spring rain on high ground, nothing stored. Cheapest, but nothing
  to see in winter and no link to the land's shape. Not chosen.

## Rules (built, Snowmelt 1)
- Only a valley with a seed snows (the game always has one; bare tests do not), only in winter.
- Snow neither runs, dries nor soaks; fire, soil wash and wetlands ignore it (later slices may not).
- **Woods shade it (Snowmelt 2, D-262):** a cell's gone-by step moves `SNOW_SHADE` (0.6) × its cover (to 1, a closed
  wood) of the way on to spring's end, never past it: a closed wood at the line's foot keeps its snow to 0.68 of
  spring instead of 0.2, on the peaks to 0.88 instead of 0.7. The cover is read each step, so a wood burnt in spring
  lets its snow go at once. Woods do not change how much snow falls.
- The melt goes onto its own cell before that step's rain; the pipes carry it downhill.
- Wet and dry years change winter's rain, so a dry winter lays 0.8 of the usual snow; wet winters are as usual (1×).
- **Rain on snow (Snowmelt 3, D-266):** in a wet year's spring every gone-by step is `SNOW_RAIN_EARLY` (0.3) × its
  usual one, shade included: the peaks bare by 0.21 of spring. Ordinary and dry springs as before, step for step.
- Drawn only on dry land on the Map sheet; lakes keep their winter ice. Over the frost wash, which still shows below.

## Measured
Snowmelt 1 and 2's runs (PRs 82 and 84): `archive/snowmelt-measured1-2.md`. In short: snow on 22 to 46% of the valley at
winter's end; the high streams' water moves from winter and spring into summer; woods hold the white to late spring.

## Snowmelt 3, rain on snow (built in Build 86, D-266; spec Design 85, D-263)
Spec, options and measured: moved word for word to `archive/snowmelt-spec3.md` in Build 91 (grep only).

## Snowmelt 4, snowy and thin winters (built in Build 91, D-271; Q-044's c, D-269)
**Goal:** winters differ, as years do: a snowy winter whitens the slopes far below the usual line and the streams
below run fuller into summer; a thin one leaves only the peaks white and its rain runs off in winter. The plate says
"Snowy winter" or "Thin winter" through that winter. Options (Shared mechanic; (a) taken as recommended, D-269):
- **(a, recommended, built) The snow line moves by the winter.** From the seed with its own salt (`winterKind`,
  `sim/weather.js`), `SNOWY_WINTER_CHANCE` (1 in 8) of winters are snowy, the line `SNOW_WINTER_SHIFT` (0.05) lower;
  `THIN_WINTER_CHANCE` (1 in 8) thin, as much higher. The same rain falls; only its share held as snow changes, so
  the water's books, wet and dry years are untouched. None before `FLOOD_FIRST_YEAR`. The thaw is Snowmelt 1 to 3's.
- **(b) More or less snow falls.** A snowy winter's rain on the heights ×1.5, a thin one's ×0.5. Adds and takes water,
  so it moves the floods and droughts already tuned. Not chosen.
- **(c) Winters follow the year.** A wet year's winter snowy, a dry one's thin. Nothing new to read, but no new
  surprise either, and a dry winter already lays 0.8. Not chosen.
**Code:** `stepWater`'s `snowing` takes the line's shift as a number (`true` is 0); `advanceWater` passes
`winterShift(seed, year)` in winter. Plate: `#winter` (`ui/hud.js`), winter only. Nothing saved (from the seed).
**Shared balance range:** shift 0.03 / 0.05 / 0.08, chances 1 in 8 each; taken as recommended (0.05, D-269).

## Measured, Snowmelt 4 (`snow-run.cjs --winters 1 --years 60`, seeds 1 to 4)
- Snow at winter's end, snowy / usual / thin: seed 1 56 / 46 / 33%, 2 45 / 39 / 34%, 3 53 / 31 / 15%, 4 36 / 22 / 13%.
- The headwater a step: after a snowy winter its winter flow is lower on all four seeds (−0.2 to −1.2e-3) and its
  summer flow higher on seeds 3 and 4 (+0.1, +0.3e-3), a little lower on 1 and 2 (2 of seed 2's 4 snowy winters fall
  in dry spells); after a thin winter its summer flow is lower on all four (−0.03 to −0.18e-3).
  The mouth hardly moves (rain dwarfs the melt). 3000 water steps at 128² against 0.3.90: the same time (one seeded draw a step).

## Later slices (Proposed)
- **Snowmelt 2 (PR 84, built):** woods shade the snow (Q-044 a, D-260, D-262). **Snowmelt 3 (PR 86, built):**
  rain on snow in a wet spring takes the snow at once (Q-044's b, D-259; D-263, D-266). **Snowmelt 4 (PR 91, built):**
  snowy and thin winters from the seed (Q-044 c, D-269, D-271).
- A late-autumn first snow on the peaks; snow by warmth (option b); avalanches clearing a slope (needs the owner).
