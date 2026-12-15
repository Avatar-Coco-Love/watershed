# Decisions: snow (D-262 on)

Snowmelt's code and balance picks from Snowmelt 2 on; newest first. Snowmelt 1 (D-258) and the owner's answers
(D-259, D-260) are in `links.md`. Spec: `systems/snowmelt.md`.

### D-262 Snowmelt 2: woods shade the snow, a closed wood's snow melts up to 0.6 of the way later (Claude, Build 84; D-259, D-260)
Each cell's gone-by step (D-258) moves `SNOW_SHADE` × cover (cover capped at 1) of the way on to spring's end, never
past it, so snow under a closed wood lingers into late spring and none lasts into summer. Shared balance, taken as
recommended (D-259): `SNOW_SHADE` 0.6 (a closed wood at the line's foot: gone at 0.68 of spring, not 0.2). Not
chosen (`snow-run.cjs --wood 1`, seeds 1 to 4, mid-spring snow; open ground 24, 29, 6, 6%): 1 (every closed wood's
snow lasts to spring's last step, high or low; only +1 to +3 points over 0.6's 42, 37, 24, 19%); 0.3 (+4 to +9
points, hard to see). Claude-led code: the shade scales with cover, not a
closed-wood threshold (a growing wood shades more each year, no jump); cover read every step (a spring fire lets the
snow go at once); woods do not change how much snow falls (interception would be a later slice); drawn as before.
