# Sound: the valley's ambient sound (Sound 1)

Status: **Proposed**, Claude-led (visual and sound details, D-127, D-128). Built in Build 72 (`src/audio/levels.js`, the
mapping; `src/audio/sound.js`, Web Audio; `tests/sound.test.cjs`; `tools/sound-run.cjs`, the measuring run).
Serves the Confirmed pillar (D-126): everything is deeply connected, so every sound is read from the living map.

## Rules
- Web Audio only, made in code: four loops of noise (pink, white, brown; 2 s each, made once), each through filters
  and a gain, into one master gain. No audio files.
- Nothing is made before a tap, click or key (browsers allow sound only after one); muted, nothing is made at all.
- Sound is **on** when started, not muted, the clock running and the page shown. The menu pauses the clock, so it
  is silent too. Off: every gain falls to 0 in about 0.1 s; after 0.6 s off the audio is suspended (battery). A
  hidden page suspends at once.
- Mute: the menu's **Sound: on / off** button (48 px tall, full plate width) or key **N**; kept under its own key
  `watershed.sound` (`'off'` when muted), every access in try/catch; the save shape is unchanged.
- Sound reads the valley and never changes it (the sim/DOM split): the main thread's own copies of the land,
  trees, flow and clock.

## The four voices (levels 0 to 1, `soundLevels`)
| Voice | Sound | Read from |
| --- | --- | --- |
| Trees | pink noise, low-passed at 520 Hz: a soft low rush, in gusts | age-weighted wood cover (`SOUND_YOUNG_WOOD` for saplings, full at `FOREST_OLD`); full at `SOUND_WOOD_FULL` of the valley; × 0.6 in winter |
| Heights | pink noise, band-passed near 800 to 1050 Hz, the pitch drifting: an airy breeze | open land (cover under `SOUND_RIDGE_OPEN`) in the top quarter of the height range; full at `SOUND_RIDGE_FULL`; never under `SOUND_BREEZE` |
| Rain | white noise between 1.2 and 4.5 kHz: a soft hiss | `RAIN[season]` × the year's share (wet and dry years, `sim/weather.js`), full at `SOUND_RAIN_FULL` (a wet spring); 8 seeded showers a season, a quarter between them; × 0.4 in winter (snow) |
| River | brown noise, 160 to 700 Hz: a low rumble | river cells by season-long flow (a full river counts 1), 1 − e^(−share / 0.03) |

Both winds share a season factor (`SOUND_WIND_SEASON`: summer stillest) and slow gusts in real time (never under
`SOUND_GUST_LOW`). **Flood:** the river against its usual, a slow mean over `SOUND_FLOOD_MEMORY` seasons of clock
time (not saved); from 1.3 times, full at 2.5, it adds to the river's gain and opens its filter to 1.6 kHz.
The mix is quiet: `SOUND_MASTER` 0.2 of full scale at the loudest.

## Measured (Build 72, `node tools/sound-run.cjs`, 256²)
- Seed 1, idle, 60 years: heights 0.76 to 0.81, trees 0, river 0.14 (Year 1) to 0.58, rain 0.12 to 0.19 (0.29 in a
  wet year). Flood sound in 16 of 16 wet-year seasons, 20 of 224 others (spring swells, at most 0.16).
- Seed 3, novice, 60 years: trees 0 → 0.28 (Year 30) → 0.67 (Year 60) as the woods age; heights 0.68 → 0.48 as they
  are planted.
- Bare-valley heights by seed (1, 2, 3, 7, 11): open-height share 0.16, 0.08, 0.14, 0.18, 0.11.
- Frame cost: see LOG PR 72.

## Event sounds (Sound 2, Build 73, D-128)
`src/audio/events.js` (pure: look, notice, limits, each sound) and `src/audio/shots.js` (Web Audio); `tests/sound2.test.cjs`.
| Happening | Sound | Read from |
| --- | --- | --- |
| A fire burns | a dry crackle of uneven pops, high-passed; louder for a bigger fire (full at `SOUND_FIRE_FULL`) | the bar's fire flag; `burn` sampled every 4th cell for the fire's size and middle |
| A flood rises | a slow low swell (brown noise, 3.5 s) | the river voice's flood level rising past `SOUND_SURGE_FROM`; once until under `SOUND_SURGE_RESET` |
| A new colony dams a stream | a tail slap, then water falling back | a dam cell not in the last look |
| Beavers at work | a few soft scrapes, far off; not in winter | any colony, chance `SOUND_GNAW_CHANCE` a look |
| The salmon run | a small splash and drops | autumn, a run on its gravel, chance `SOUND_SALMON_CHANCE` a look |
- Once a real second (the survey's own beat), whatever the speed. The first look only learns the valley: a loaded
  valley's dams are not news, nor a flood already high.
- Limits, real seconds: each kind its own gap (`SOUND_SHOT_GAP`), at most `SOUND_SHOT_MAX` (3) in `SOUND_SHOT_WINDOW`
  (6 s), and a pool of `SOUND_SHOT_POOL` (3) players; a sound refused is dropped. While sound is off, news is
  taken in and dropped, never queued.
- Each pans by the happening's column (west left, east right, at most `SOUND_PAN`); a flood is in the middle. All under
  one bus (`SOUND_SHOT_BUS` 0.6) into the master, so mute, pause, menu, hidden and volume hold for them too.
- **Volume:** − and + (Quieter, Louder; 56 × 48 px) beside the volume line under Sound in the menu; five steps
  (`SOUND_VOLUMES` 0.1 to 1 × `SOUND_MASTER`), first visit step 4; kept under `watershed.volume` (try/catch).
- Measured (`node tools/sound-run.cjs --speed 10`, seed 3, novice, 60 years): 9.5 event sounds a real minute at 10×
  (salmon and gnaws most), 2.3 at 1×. Frame cost: LOG PR 73.

## Later
Sound weighted toward what is on screen when zoomed in is not built (one valley-wide mix today; events pan by column).
