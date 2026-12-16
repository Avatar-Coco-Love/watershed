# Snowmelt 3: spec and measured (moved word for word from `systems/snowmelt.md` in Build 91)

## Snowmelt 3, rain on snow (built in Build 86, D-266; spec Design 85, D-263; Q-044's b, D-259)
**Goal:** in a wet spring the rain falls on the snow and takes it all at once: the white on the heights is gone in
the first days of spring instead of climbing slowly, and its melt lands on top of the wet spring's triple rain, so the
streams below the peaks flood hard and early. A new link: wet years → snow → floods; woods on the heights still hold
some of it back. Options (Shared mechanic; (a) taken as recommended, D-259):
- **(a, recommended) A wet spring pulls the thaw forward.** In the spring of a wet year (`isWetYear(seed, year)`,
  `sim/weather.js`) every cell's gone-by step is `SNOW_RAIN_EARLY` (0.3) × its usual one (woods' shade included), so
  the line's foot lets go in 2 steps, the peaks by 0.21 of spring, a closed wood by 0.2 to 0.26. Ordinary and dry
  springs are unchanged byte for byte. Cheap (one number, read from the seed), nothing new saved.
- **(b) Rain melts snow by amount.** Each step's rain on a snowy cell melts `k` × that rain extra, every spring.
  Truer, but it moves Snowmelt 1 and 2's measured timing in every year and both need re-tuning. Not chosen.
- **(c) A wet winter rains on the heights.** Not chosen: a wet winter's rain is the usual (`WET_YEAR_RAIN[3]` 1).
**Code:** `goneBy(h, cover, early = 1)` and `meltSnow(water, height, k, cover, early = 1)` in `sim/snow.js`;
`advanceWater` passes `C.SNOW_RAIN_EARLY` when `isWetYear(water.seed, yearOfStep(water.steps))` (spring only, where
it already melts). `SNOW_RAIN_EARLY` in `config.js` § snow. No `SAVE_FORMAT` change; the Worker needs nothing new.
No new drawing or sound: the white goes as it is drawn now, and the wet year's plate and flood sound already play.
**Measure** (`snow-run.cjs`, add `--wet`: report wet springs only), seeds 1 to 4, against 0.3.85: the mouth's and a
headwater's top spring step; open and river water at a wet spring's top. Shared balance range: 0.2 / 0.3 / 0.5. Keep
0.3 unless a wet spring's open water rises more than 5 points over 0.3.85; then 0.5. Also `--wood 1 --wet`: the
headwater's top step should stay lower under the wood than open (the link). `npm run perf` once (no new cost expected).
**Tests** (`tests/snowrain.test.cjs`; prove one fails on 0.3.85): a wet spring's snow is gone by step
`ceil(goneBy × 0.3) + 1`; an ordinary spring's melt matches 0.3.84's step for step; water kept exactly
(`waterTotal`); in a wet spring a closed wood still keeps its snow later than open ground; no snow, no seed, no change.

## Measured, Snowmelt 3 (`snow-run.cjs --wet 1`, wet springs only, seeds 1 to 4, against 0.3.85)
- 30 years (seed 3 has no wet year in them; 60 years for it): the mouth's top spring step −1 to +0%; a headwater's
  +0.4 to +3.6%; most open water +0 to +0.1 points, river +0.1 to +0.3: far inside the 5-point guard, so 0.3 stays.
- With `--wood 1`: the headwater's top step under a closed wood stays below the open one's (seed 1 4.77 against
  5.54e-3, seed 4 3.93 against 4.82e-3): the link holds. The wet spring's triple rain dwarfs the melt at the mouth,
  so what changes for the player is mostly the white going in the first days. `npm run perf`: within run noise.

