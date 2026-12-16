# Decisions: snow (D-262 on)

Snowmelt's code and balance picks from Snowmelt 2 on, and Snowmelt 3's spec (D-263); newest first. Snowmelt 1 (D-258) and the owner's answers
(D-259, D-260) are in `links.md`. Spec: `systems/snowmelt.md`.

### D-271 Snowmelt 4: snowy and thin winters move the snow line (Shared, taken as recommended, D-269; Build 91)
Q-044's c, spec `systems/snowmelt.md` § Snowmelt 4. Mechanic (a): from the seed (salt 306) 1 in 8 winters are snowy,
the snow line `SNOW_WINTER_SHIFT` 0.05 lower, 1 in 8 thin, as much higher; the same rain, only its share held as snow
changes; none before `FLOOD_FIRST_YEAR`; nothing saved. Balance range 0.03 / 0.05 / 0.08, 0.05 taken (snow at winter's
end ±10 to 20 points of the valley, seeds 1 to 4). Not chosen: (b) more or less snow falls (adds and takes water,
moves the tuned floods and droughts); (c) winters follow the year (no new surprise). Claude-led: snowy and thin from
one draw, independent of wet and dry years; the melt keeps the usual line's timing (snow below it goes at 0.2 of
spring); the plate line "Snowy winter" / "Thin winter" in winter only, its own line in slate #44546a (6:1 on the paper);
no sound, no time-lapse mark yet.

### D-266 Snowmelt 3 built: `SNOW_RAIN_EARLY` stays 0.3 (Shared balance, taken as recommended, D-259; Build 86)
Measured (`snow-run.cjs --wet 1`): a wet spring's most open water +0 to +0.1 points over 0.3.85, far inside D-263's
5-point guard, so 0.3 is kept. Not chosen: 0.2 (the pack goes in 1 to 5 steps, a little harsher, no reason found);
0.5 (the guard's fallback, not needed). Claude-led code: `early` multiplies the whole gone-by step, shade included, as
the spec says; the wet year is read from the seed each spring step, nothing saved; `snow-run.cjs --wet 1` counts wet
springs only.

### D-263 Snowmelt 3 spec: a wet spring pulls the thaw forward to 0.3 of its usual step (Shared, taken as recommended; Design 85, D-259)
Q-044's b, rain on snow, built in PR 86 as option (a): in the spring of a wet year every cell's gone-by step (woods'
shade included) is `SNOW_RAIN_EARLY` 0.3 × its usual one, so the pack goes in the first fifth of spring on top of the
triple rain; ordinary and dry springs unchanged; nothing saved. Shared balance range 0.2 / 0.3 / 0.5, with a guard
(a wet spring's open water no more than 5 points over 0.3.85, else 0.5). Not chosen: (b) rain melts snow by amount
every spring (re-tunes Snowmelt 1 and 2); (c) rain on snow in a wet winter (a wet winter's rain is the usual).
Spec `systems/snowmelt.md` § Snowmelt 3.

### D-262 Snowmelt 2: woods shade the snow, a closed wood's snow melts up to 0.6 of the way later (Claude, Build 84; D-259, D-260)
Each cell's gone-by step (D-258) moves `SNOW_SHADE` × cover (cover capped at 1) of the way on to spring's end, never
past it, so snow under a closed wood lingers into late spring and none lasts into summer. Shared balance, taken as
recommended (D-259): `SNOW_SHADE` 0.6 (a closed wood at the line's foot: gone at 0.68 of spring, not 0.2). Not
chosen (`snow-run.cjs --wood 1`, seeds 1 to 4, mid-spring snow; open ground 24, 29, 6, 6%): 1 (every closed wood's
snow lasts to spring's last step, high or low; only +1 to +3 points over 0.6's 42, 37, 24, 19%); 0.3 (+4 to +9
points, hard to see). Claude-led code: the shade scales with cover, not a
closed-wood threshold (a growing wood shades more each year, no jump); cover read every step (a spring fire lets the
snow go at once); woods do not change how much snow falls (interception would be a later slice); drawn as before.
