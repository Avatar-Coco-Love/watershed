// The sound's tuning numbers (moved word for word from config.js in Audit 140). Import them from config.js, which passes them on.

// § sound (Sound 1, docs/systems/sound.md, D-127): ambient wind, rain and river made in code (src/audio/), read from the
// valley. Claude-led picks; change any with one line. Quiet on purpose: a calm game on phone speakers.
export const SOUND_KEY = 'watershed.sound';  // 'off' when muted (its own storage key: the save shape is unchanged)
export const SOUND_MASTER = 0.2;      // the whole mix at its loudest (Web Audio gain; 1 would be full scale)
export const SOUND_GAIN = { trees: 0.55, ridge: 0.3, rain: 0.35, river: 0.5, flood: 0.4 }; // each voice at level 1
export const SOUND_SAMPLE = 4;        // the survey reads every 4th cell each way
export const SOUND_SURVEY_SECONDS = 1; // ... at most once a real second
export const SOUND_FADE = 1.2;        // seconds for a level to drift most of the way to a new one
export const SOUND_STOP_FADE = 0.12;  // ... and to fall silent on pause, menu or a hidden page
export const SOUND_YOUNG_WOOD = 0.3;  // a sapling wood's share of an old wood's sound (full at FOREST_OLD years)
export const SOUND_WOOD_FULL = 0.3;   // age-weighted wood over this share of the valley: wind in the trees at full
export const SOUND_RIDGE_HIGH = 0.75; // land above this share of the valley's height range is a height ...
export const SOUND_RIDGE_OPEN = 0.3;  // ... and open under this cover
export const SOUND_RIDGE_FULL = 0.2;  // open heights over this share of the valley: ridge wind at full
export const SOUND_BREEZE = 0.25;     // ridge wind with no open height at all: always a little breeze
export const SOUND_WIND_SEASON = [0.9, 0.7, 1, 1]; // spring, summer, autumn, winter
export const SOUND_WINTER_TREES = 0.6; // bare winter branches: the trees' share of their summer sound
export const SOUND_RAIN_FULL = 2.5;   // a season's rain (RAIN × the year's share) at which rain is at full: a wet spring
export const SOUND_SNOW = 0.4;        // winter's rain falls partly as snow, hushed
export const SOUND_SHOWERS = 8;       // stretches a season, each raining or not ...
export const SOUND_SHOWER_CHANCE = 0.5; // ... with this chance
export const SOUND_DRIZZLE = 0.25;    // a stretch between showers keeps this share of the rain
export const SOUND_RIVER_SCALE = 0.03; // river cells (a full river counting 1) as a share of the valley: about 63% loud here
export const SOUND_FLOOD_MEMORY = 8;  // seasons the usual river remembers
export const SOUND_FLOOD_FROM = 1.3;  // a river this many times its usual starts the flood's rush ...
export const SOUND_FLOOD_FULL = 2.5;  // ... full here
export const SOUND_GUST_LOW = 0.45;   // the wind's lull between gusts, as a share of a gust
// § event sounds and volume (Sound 2, docs/systems/sound.md, D-128): a few short sounds made in code when something
// happens on the map. Real seconds throughout, so 10× is no busier than 1×. Claude-led picks; change any with one line.
export const SOUND_VOLUME_KEY = 'watershed.volume'; // '1' to '5' (its own storage key: the save shape is unchanged)
export const SOUND_VOLUMES = [0.1, 0.25, 0.45, 0.7, 1]; // the menu's five steps, × SOUND_MASTER (about −20, −12, −7, −3, 0 dB)
export const SOUND_VOLUME_START = 4;  // the step on a first visit (1 to 5)
export const SOUND_SHOT_BUS = 0.6;    // every event sound together, against the ambient voices
export const SOUND_SHOT_POOL = 3;     // event sounds that may play at once; a fourth is dropped, not queued
export const SOUND_SHOT_MAX = 3;      // ... and at most this many start in any SOUND_SHOT_WINDOW real seconds
export const SOUND_SHOT_WINDOW = 6;
export const SOUND_SHOT_GAP = { surge: 30, dam: 8, salmon: 6, gnaw: 20, crackle: 2.5 }; // real seconds between two of a kind
export const SOUND_CRACKLE_CHANCE = 0.7; // each real second a fire burns, the chance of a crackle (then the gap)
export const SOUND_GNAW_CHANCE = 0.12;   // ... that a colony gnaws (not in winter)
export const SOUND_SALMON_CHANCE = 0.6;  // ... that the run splashes (autumn, on its gravel)
export const SOUND_SURGE_FROM = 0.5;  // the flood's level (0 to 1, the river voice's) at which a surge sounds, once ...
export const SOUND_SURGE_RESET = 0.2; // ... until it has fallen under this
export const SOUND_FIRE_FULL = 0.01;  // burning cells as a share of the valley at which a crackle is at its loudest
export const SOUND_PAN = 0.6;         // an event at the valley's east or west edge pans this far (1 is one ear)
