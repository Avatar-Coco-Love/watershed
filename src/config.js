// All tuning numbers live here (CLAUDE.md). Version: 0.<milestone>.<patch>; the patch counts PRs and never resets.
export const VERSION = '0.3.140';

// § terrain (D-202)
export const MAP_SIZE = 256;        // cells per side (Q-003 may change this)
export const NOISE_OCTAVES = 5;
export const NOISE_BASE_CELLS = 64; // size of the coarsest noise cell, in map cells
export const VALLEY_DEPTH = 0.45;   // how deep the central valley is carved (0..1 of the height range)
export const VALLEY_WIDTH = 0.22;   // half-width of the valley floor, as a share of the map
export const VALLEY_WANDER = 0.12;  // how far the valley line meanders sideways
// Sea-reaching start valleys (systems/sea.md, D-289; Shared, Proposed): the lakes on a new valley's way to the mouth
// are filled (sim/terrain.js § fill), since 0.3.124 with curved beds (land 3, systems/meadows.md, D-309). A saved valley keeps the land it was made as (save `land`).
export const LAND = 3;              // the land a new valley is made as (1: as up to 0.3.108; 2: 0.3.109 to 0.3.123)
export const FILL_DROP = 5e-4;      // land 2: a filled lake bed falls this much a cell toward its outlet (2e-4 in the spec reached 14 of 32; Build 109)
export const FILL_DROP_ROUND = 6e-4; // land 3: the same, a little steeper, so its curved beds keep the rivers (the owner's Q-059 a, D-309)
export const FILL_UNEVEN = [0.3, 1.6]; // land 3: its fall times 0.3 + 1.6 × smooth noise (0..1), so the beds' contours curve (systems/meadows.md)...
export const FILL_UNEVEN_CELLS = 20; // ...in patches this many cells wide
export const FILL_HEAD_ROWS = 8;    // the valley's head: the lowest cell in these top rows...
export const FILL_HEAD_REACH = 0.047; // ...within this share of the map either side of the valley line
export const FILL_LAKES = 1;        // and the ways out of this many lakes that the most land drains to, are filled
export const FILL_LAKE_ROWS = 0.6;  // those lakes' lowest cell lies in this upper share of the map

// § map drawing
export const CONTOUR_STEP = 0.04;   // height between contour lines (0..1 range)
export const INDEX_EVERY = 5;       // every 5th contour is a heavier "index" line, as on survey maps
export const SHADE_STRENGTH = 2.2;  // hill shading from the north-west
// Contours are vector lines at screen resolution (D-204). Claude-led look picks; change any with one line.
export const CONTOUR_CHUNK = 16;    // cells per side of a cached block of contour lines
export const CONTOUR_MINOR = { color: 'rgba(70, 52, 30, 0.42)', width: 0.75 }; // CSS px, the same at every zoom
export const CONTOUR_INDEX = { color: 'rgba(70, 52, 30, 0.72)', width: 1.3 };
export const CONTOUR_SETTLE_MS = 150; // while the view moves, lines are scaled; this long after it rests they are re-stroked sharp

// § camera (phone controls pass). Claude-led feel picks; change any with one line.
export const MAX_ZOOM = 12;         // 12× the fitted valley: a cell is about 17 px on a 390 px phone
export const WHEEL_REST_MS = 150;   // a wheel (or trackpad) that rests this long has stopped: its glide ends, the frame is drawn
export const WHEEL_ZOOM = 0.0015;   // zoom per wheel pixel (one notch of 100 px ≈ 1.16×)
export const KEY_ZOOM = 1.5;        // + and − zoom by this much
export const START_ZOOM_MAX = 1.6;   // a tall phone opens zoomed to fill the map's space, at most this much (D-107)
export const START_SQUARE_SLACK = 0.04; // a box less than 4% taller than wide opens on the whole valley
export const PINCH_GRACE_MS = 250;  // a second finger this soon after the first takes the first touch's shaping back

// § brush (terrain toy). Claude-led feel picks; change any with one line.
// Each size keeps its reach on screen, in cells it shrinks as you zoom in (B-001). Sizes and speeds: D-294 (Shared).
export const BRUSH_SIZES = [6, 12, 22, 36, 60]; // CSS px from the centre to the soft edge, size 1 to 5 (36: the one size before Build 113)
export const BRUSH_SIZE_START = 2;  // a new player's size (from 0): size 3
export const BRUSH_MIN_CELLS = 1.5; // zoomed right in, the brush is never smaller than this many cells
export const BRUSH_MAX_CELLS = 28;  // zoomed out on a big screen, never larger than this
export const TREE_CELLS = 0.75;     // Plant's size 1: only the cell under the finger, one tree
export const BRUSH_SPEEDS = [       // height at the centre (0..1 range; a contour line is CONTOUR_STEP): a tap, and a second held
  { name: 'Gentle', tap: 0.01, rate: 0.06 }, { name: 'Steady', tap: 0.015, rate: 0.15 }, { name: 'Strong', tap: 0.025, rate: 0.45 }]; // Strong: the one speed before Build 113
export const BRUSH_HOLD_MS = 250;   // a press this short, not moved, is a tap: no more than the tap's height
export const BRUSH_DRAG_PX = 6;     // ... moved this far on screen it is a drag, and shapes at once
export const BRUSH_PATH_MAX = 64;   // points shaped along one frame's drag at most
export const BRUSH_KEY = 'watershed.brush'; // the sizes and speed chosen, beside the save
export const BRUSH_SIDE_PX = 140;   // the size plate goes beside the map where there is this much room (its 130 and a margin), else over the bar
export const BRUSH_RING_MIN_PX = 5; // the ring is never drawn smaller than this, so a fine brush still shows
export const BRUSH_LINES_MS = 100, THIN_TURN_EVERY = 4; // while held, contour lines under the brush are redrawn this often, as 1-pixel drafts (D-218); after the lift, every this many free frames redraws them at full width (D-320)
export const CURSOR_STEP = 4;       // cells the keyboard brush moves per arrow press

// § time (D-103). SEASON_SECONDS is a placeholder until Q-005 is answered.
export const SEASON_SECONDS = 10;   // real seconds per season at 1×: a year is 40 s, 500 years ≈ 33 min at 10×
export const SPEEDS = [1, 3, 10];
export const MAX_FRAME_SECONDS = 0.25; // a long frame (tab hidden, slow phone) never jumps the clock more than this

// § save (D-205). One valley, kept in localStorage. Bump SAVE_FORMAT when the save shape changes (and add an upgrade).
export const SAVE_FORMAT = 15;  // 2: the valley's water is kept too (an older save starts dry); 3: and its soil (D-213); 4: and its trees; 5: and its fires and scars; 6: and its wetlands; 7: and its beavers; 8: and an invite; 9: and the salmon run; 10: and a salmon invite; 11: and the flow, the red rings and the fed banks (Audit 70); 12: and the snow (Snowmelt 1); 13: tree ages in 16 bits (Build 101); 14: and the land it was made as (Build 109); 15: and the salmon put in by hand (Build 114)
export const FLOW_SAVE_MAX = 0.05; // the strongest season-long flow a save keeps exactly (Audit 70; rivers reach ~0.011 at 256²)
export const SAVE_KEY = 'watershed.valley';

// § first-minute hints (Learn 13). Claude-led picks; change any with one line.
export const HINT_KEY = 'watershed.hints';  // its own storage key, so the save shape is unchanged
export const HINT_MIN_HEIGHT = 56;           // CSS px a hint needs (two lines on a narrow phone)
export const HINT_TIME_SECONDS = 25;         // the second hint goes after this long even if Water is never tapped
export const HINT_PLANT_SECONDS = 40;        // the Plant hint (Build 39) goes after this long even if nothing is planted
export const HINT_ALL_DONE = 'all';          // the flag once the Plant hint is done ('done' meant steps 1 and 2 only)
export const VIEWS_KEY = 'watershed.views';  // the sheets whose first-time plate was shown (Build 104, systems/views.md)
export const VIEW_INTRO_SECONDS = 12;       // a sheet's first-time plate shows this long (or until the sheet changes), then its key
export const NOTE_SECONDS = 5;               // a note in the key's plate stays up this long at least (a season is 1 s at 10×; Audit 110, B-024)
export const FIRSTS_KEY = 'watershed.firsts'; // the first-time lines told (Build 129, ui/firsts.js, systems/happenings.md)
export const FIRST_GAP_YEARS = 2;            // years at least from one first-time line's start to the next's
export const FIRST_MARSH_CELLS = 50;         // marsh cells before "Blue tufts are marsh" may show
export const FIRST_SNOW_SHARE = 0.01;        // share of the map under snow before "White with blue dots is snow" may show
// § menu (systems/menu.md, D-106). Claude-led picks; change any with one line.
export const NEW_SEED_MAX = 99999;   // New valley picks a random survey sheet from 1 to this, never the current one
export const MENU_BUTTON_GAP_PX = 56; // the Menu button sits right of the title plate when this much room is left before the clock
export const CLOCK_GROWTH_PX = 28;   // room kept for the clock plate's widest label ("Autumn · Year 500", +24 px measured)
export const AUTOSAVE_SECONDS = 5;  // real seconds between saves while the clock runs; also saved when the page is hidden
export const AUTOSAVE_FAST_SECONDS = 15; // ...at the fastest speed instead (Build 99: a write is ~30 ms on a slow phone; 15 s at 10× is 15 seasons; hiding the page still saves)
export const SAVE_MIN_GAP = 0.5;    // after a stroke, button or key, save once this many real seconds have passed since the last

// § water (D-206, spec docs/systems/water.md). Water 1 numbers; the three placeholders stand in for open questions.
export const WATER_STEPS_PER_SEASON = 30; // fixed steps per season, driven by the clock (so every speed gives the same valley)
export const PIPE_RATE = 0.2;       // share of the surface drop that starts flowing to a neighbour each step
export const PIPE_KEEP = 0.9;       // share of last step's flow that carries on (water keeps moving)
// Q-007 placeholder (a): only the bottom edge is open, as the valley's mouth. Set any edge true to let water leave there.
export const OPEN_EDGES = { bottom: true, top: false, left: false, right: false };
// Q-008 placeholder (a): rain by season (spring, summer, autumn, winter) as a share of spring's, the same every year.
export const RAIN = [1.0, 0.4, 0.8, 0.6];
export const RAIN_SCALE = 0.00002;   // depth of rain on every cell per water step at the full spring share
// Q-009 placeholder (a): depth that evaporates from standing water per step, in units of RAIN_SCALE (most in summer). It
// sets how many hollows hold water: a hollow stays a pond only while its slopes bring in more than its surface loses.
// Measured on 5 seeds after 8 years: 5 to 6.5% open water in spring, 4.5 to 6% in summer, 4 to 5.5% river.
export const EVAPORATION = [4, 8, 6, 3];
export const FILM_EVAPORATION = 0.0015; // every cell also loses this share of what it holds per step (water soaking in)
// § erosion (systems/erosion.md, D-211): soil moves to a lower neighbour as rate × (flow − trickle) × drop. Claude-led
// numbers except the two placeholders. Q-012 placeholder (a): channels change over decades: measured on 4 seeds, the
// deepest river beds lower 0.03 to 0.05 (about a contour step) in 30 years, ~0.08 in 100. (b) is 1, (c) is 10.
export const EROSION_RATE = 3;
// Q-013 placeholder (a): shaped land is plain land: rivers wear down or bury what the brush made, like anything else.
export const EROSION_EVERY = 3;         // wear the land every 3rd water step, 3 times as hard (a phone's Worker: 18 → ~12 ms a step)
export const EROSION_MIN_FLOW = 0.0005; // water a step that moves no soil (rain films and seeps leave slopes alone)
export const EROSION_MAX_SHARE = 0.1;   // a step never moves more than this share of the drop toward one neighbour
export const EROSION_SPREAD = 0.4;      // share of each cell's change passed to its 4 neighbours (no one-cell rills); 0.6+ ripples
// Q-021 placeholder (a): rock wears at a quarter of soil's pace under a river (measured in systems/erosion.md § rock).
// (b) 0.5, (c) 0.1. Only the part of a cut that goes below the soil is slowed; without a soil layer all land wears alike.
export const ROCK_WEAR = 0.25;
// § meanders (systems/meanders.md, D-122 (a) slow wander, sim/meander.js): on gentle ground the outer bank of a river
// bend loses MEANDER_RATE × flow × bend (sin of the turn) of land a water step, at most MEANDER_SHARE of its step down to
// a pool below the bed, and the inner side of the river gains it. Meanders 1 (D-240, rate 0.05, share 0.5, pool 0.002)
// shifted bends a cell and held: the soil wash filled each cut back in. Meanders 2 (D-247) scours the outer edge too and
// cuts harder: bends keep travelling, about 3 cells a century (spec § measured). All Claude-led (Proposed).
export const MEANDER_RATE = 1;
export const MEANDER_EVERY = 9;     // bends wear every 9th water step (every 3rd wearing step), 9 times as hard: ~5% of a step's cost
export const MEANDER_SHARE = 1;      // a pass never cuts more than this share of the bank's height over the pool
export const MEANDER_POOL = 0.004;   // an outer bank may be cut this far below the river bed beside it (the pool at a bend)
export const MEANDER_REACH = 3;      // the bend is read between the heading this many cells upstream and downstream
export const MEANDER_MIN_BEND = 0.1; // a turn gentler than this (sin) is a straight reach: no wander
export const MEANDER_SCOUR = 1;     // Meanders 2: the outer edge of the river is scoured too, down to the pool below the cross-section's bed, onto the beach
export const MEANDER_BEACH = 0;     // Build 76 trial, off (D-250; retried on scoured beds in Build 83, still off, D-261): 1 = a beach stops MEANDER_POOL under its inner bank, the surplus carried MEANDER_REACH cells downstream
export const MEANDER_ALONG = 0;     // Build 76 trial, off (D-250, D-261): 1 = the scour reads the bed MEANDER_REACH cells up and down the river too
export const MEANDER_HEAP = 0.015;  // goes with SCOUR_LAY 1 (B-032, D-316): a cell this much above all four neighbours, soil or rock, slides down onto them; 0 = off
export const MEANDER_SLOPE = 0.004;  // a river falling this much a cell or more is a mountain stream: no wander
export const LAND_SYNC_STEPS = 30;      // the Worker sends the worn land back once a season (Claude-led)
export const LAND_REDRAW_DELTA = 0.002; // a block of the map is redrawn once its land has moved this much since last drawn (Claude-led)
export const LAND_REDRAW_BLOCKS = 1;    // ... at most this many 16-cell blocks a frame, never with a water repaint (Claude-led)
// § floods (systems/floods.md, D-212): some years are wet, drawn from the seed with their own salt. Q-014 placeholder (a):
// about one year in eight is wet; its spring rains three times the usual and its autumn twice. Measured on seeds 1 to 3
// in year 5: open water 4.5–5.5% → 7.5–9%, river cells ~5% → 9–13%; the rivers stay high into the next year. (b) 1 in 20 at
// 5× and 3×; (c) every year varies ±30% with the odd wet one.
export const WET_YEAR_CHANCE = 0.125;
export const WET_YEAR_RAIN = [3, 1, 2, 1]; // a wet year's rain by season, as a share of the usual (spring, summer, autumn, winter)
export const FLOOD_FIRST_YEAR = 3;          // year index (0 = Year 1): no wet year before Year 4, so the rivers form first (Claude-led)
// § dry years (systems/drought.md, D-108). Q-023 placeholder (a): a spell starts in a year that is not wet with chance
// DRY_START; each dry year the next is dry too with chance DRY_ON (spells of 2 or 3), about 1 year in 11. A dry year's rain
// by season is DRY_YEAR_RAIN of the usual and its evaporation DRY_YEAR_EVAP times. No dry year before FLOOD_FIRST_YEAR.
// (b) single dry years at 1 in 8, no spells; (c) a 3- to 5-year spell once or twice a century that also kills young trees.
export const DRY_START = 0.08;
export const DRY_ON = 1 / 3;
export const DRY_YEAR_RAIN = [0.5, 0.2, 0.6, 0.8]; // spring, summer, autumn, winter, as a share of the usual
export const DRY_YEAR_EVAP = 1.3;                  // a dry year's evaporation as a share of the usual, every season
// Flood silt (floods.md § silt, D-217). Q-022 placeholder (a): a cell under slow open water beside a river through a whole
// wet year gets SILT_RATE of new soil; measured at 256², the wettest plain and river-fed lakes rise up to ~0.05 in a
// century, most flooded ground a skin of 0.001 or less. (b) 0.001, (c) 0.01.
export const SILT_RATE = 0.003;
export const SILT_EXTRA_PER_YEAR = WET_YEAR_RAIN.reduce((s, r) => s + r - 1, 0); // a wet year's rain above the usual, summed: 3
export const SILT_REACH = 4;            // silt reaches cells this many cells from a river cell (Claude-led)
export const SILT_DEPTH = 0.01;         // water this deep or more lays the full silt (WATER_SHOW: open water); less in proportion (Claude-led)
export const SILT_MIN_DEPTH = 0.001;    // ... and below this (a rain film, damp ground) none (Claude-led)
// Links 2 (systems/links.md B, D-255): in a wet year a river (season-long flow over SCOUR_FLOW × RIVER_FLOW) loses about
// SCOUR_RATE of its bed soil over the year; it travels down to where the water slows, or out at the mouth. Shared picks
// taken as recommended (D-251); the spec's SCOUR_FLOW 6 (BEAVER_FLOW) scoured nothing: no cell runs that fast.
export const SCOUR_RATE = 0.5;
export const SCOUR_FLOW = 1;
// 1: what the floods scour is laid out over the slack water it comes to, and what finds no room runs on down the river (sim/lay.js,
// B-032); 0: all piled on the one cell it came to, which raises towers (the rule up to 0.3.131). Built in Build 124, on since Build 131 (owner,
// D-316), together with MEANDER_HEAP 0.015. The SCOUR_FAN and SCOUR_EDGE numbers only count when it is on.
export const SCOUR_LAY = 1;
export const SCOUR_FAN = 0.01;       // the delta it lays falls this much a cell outward (a quarter of a contour step)
export const SCOUR_FAN_REACH = 12;   // ... and reaches at most this many cells
export const SCOUR_FAN_OVER = 0.005; // ... and may stand this much out of the water, as a real one does (none of it: rivers wander 8% less)
export const SCOUR_FAN_SHARE = 0.5;  // the share laid as a delta; the rest fills the lowest beds, level. More: fewer rivers reach the sea
export const SCOUR_EDGE = 0.002;     // ... but never this much above the bed of a fast river cell beside
// § soil (systems/soil.md, D-213): the loose top of the land; rain washes it down bare slopes. Measured numbers in the spec.
export const SOIL_START = 0.02;       // soil on flat ground in a new valley: half a contour step (Claude-led)
export const SOIL_BARE_SLOPE = 0.02;  // a drop to a neighbour this steep or more starts as bare rock; thinner soil between
// Q-015 placeholder (a): bare slopes wash over decades: measured on seed 1, bare rock 4% → 14% of the valley in 30 years,
// 20% in 50. (b) 0.0004 (7% in 30 years), (c) 0.004.
export const SOIL_WASH_RATE = 0.0012; // share of the drop to a lower neighbour that a step of spring rain carries
export const SOIL_WASH_EVERY = 15;    // wash every 15th water step, 15 times as hard (twice a season; Claude-led, for cost)
export const SOIL_WASH_MAX_SHARE = 0.05; // a wash never moves more than this share of the drop toward one neighbour
export const SOIL_WET_DEPTH = 0.002;  // water this deep or more is soaked ground (moisture 1); less is drier in proportion
// The soil sheet's steps (Claude-led look picks): bare rock below SOIL_BARE, thin below SOIL_DEEP, deep above.
export const SOIL_BARE = 0.002;
export const SOIL_DEEP = 0.008;
// § forest (systems/forest.md, Forest 1). Q-018 placeholder (a): a Plant brush, free and unlimited, saplings take only on
// soil, not rock or open water. Q-019 placeholder (a): a sapling closes its canopy in ~30 years on deep soil (measured
// in tests/forest.test.cjs); (b) halves FOREST_GROW, (c) doubles it.
export const FOREST_SAPLING = 0.15; // the Plant brush raises cover toward this (a young stand)
export const FOREST_GROW = 0.055;   // logistic growth a season: cover += GROW × cover × (1 − cover) × fit (fit ≤ 1)
export const FOREST_HOLD = 0.9;     // roots: a closed canopy lets the rain wash out a tenth of a bare slope's soil
export const FOREST_SHADE = 0.4;    // shade: a forest floor's moisture never eases below SHADE × cover
// Links 1 (systems/links.md A, D-254): a closed canopy soaks FOREST_SOAK of each step's rain into the ground, which lets
// it seep back onto the cell (D-254) over about SOAK_SEASONS seasons (a share 1 / (SOAK_SEASONS × steps a season) a step).
export const FOREST_SOAK = 0.9;
export const SOAK_SEASONS = 1;
// § snow (systems/snowmelt.md, D-258, Snowmelt 1): winter's rain on high ground lies as snow, none below SNOW_LINE[0]
// of the land's height, all above SNOW_LINE[1] (on seeds 1 to 4 snow shows on a quarter to a third of the valley), a share between. Through
// spring it melts into the streams, gone SNOW_GONE[0] of the way through spring at the line's foot, SNOW_GONE[1] at its
// top. Shared balance, taken as recommended (D-251): line 0.6 to 0.75, melt over spring. Claude-led: the gone-by pair.
export const SNOW_LINE = [0.6, 0.75];
export const SNOW_GONE = [0.2, 0.7];
// Snowmelt 2 (D-260, D-262): woods shade the snow. A cell's gone-by moves SNOW_SHADE × cover (cover up to 1, a closed
// wood) of the way from its open-ground step to spring's end, so snow under a closed wood melts later and the streams
// below run longer into summer. Shared balance, taken as recommended (D-259).
export const SNOW_SHADE = 0.6;
// Snowmelt 3 (D-263): rain on snow. In a wet year's spring every cell's gone-by step is SNOW_RAIN_EARLY × its usual one
// (shade included), so the pack goes in the first fifth of spring on top of the wet spring's rain. Shared balance range
// 0.2 / 0.3 / 0.5, taken as recommended (D-259); kept at 0.3, a wet spring's open water +0.1 points at most (D-266).
export const SNOW_RAIN_EARLY = 0.3;
// Snowmelt 4 (D-271): snowy and thin winters from the seed (sim/weather.js winterKind). A snowy winter's snow line sits
// SNOW_WINTER_SHIFT lower (0.55 to 0.7), a thin winter's as much higher (0.65 to 0.8): the same rain, more or less of it
// held as snow for spring. Shared balance, taken as recommended (D-269): shift 0.03 / 0.05 / 0.08, chances 1 in 8 each.
export const SNOW_WINTER_SHIFT = 0.05;
export const SNOWY_WINTER_CHANCE = 0.125;
export const THIN_WINTER_CHANCE = 0.125;
export const FOREST_DROWN = 0.25;   // a season under open water (≥ SOIL_WET_DEPTH × 4) kills this share of the cover
export const FOREST_WOOD = 0.004;   // deadwood (soil-depth units) left by a full cover of dead trees (Claude-led)
export const FOREST_GONE = 0.01;    // cover below this is gone (its last trees become deadwood) (Claude-led)
// Forest 2 (Q-019 a placeholders): a wood's edge moves about a cell in 10 years onto good ground; old stands thin after 120.
export const FOREST_SEED_COVER = 0.25; // a cell this wooded or more seeds its 4 neighbours once a year
export const FOREST_SPREAD = 0.5;   // ... each with chance SPREAD × its cover (a sapling, FOREST_SAPLING)
export const FOREST_OLD = 120;      // past this age (years) a stand thins
export const FOREST_DIE = 0.03;     // ... losing on average DIE × (age / OLD) of its cover a year
export const FOREST_FALL = 0.5;     // ... in gaps: when an old stand falls it loses this share at once (Claude-led)
export const FOREST_ROT = 0.05;     // a year, this share of the deadwood rots into soil (1/20)
// Links 3 (systems/links.md C, D-257; Q-023 superseded in part): as the summer of a second dry year in a row starts, a
// stand younger than DROUGHT_YOUNG years on ground drier than DROUGHT_DRY dies with chance KILL × (1 − moisture / DRY).
export const DROUGHT_YOUNG = 30;
export const DROUGHT_DRY = 0.2;
export const DROUGHT_KILL = 0.3;
export const DROUGHT_PATCH = 4;   // cells: a patch of this many on a side shares the draw, so stands die in patches (Claude-led)
export const DROUGHT_SNAG = 2;    // a drought-killed stand stands dead: this many times a fallen stand's deadwood (fuel)
// The Plant brush and the map's tree marks. Claude-led feel and look picks; change any with one line.
export const PLANT_FULL = 1000;     // a dab this strong plants full saplings right out to the ring's edge (Build 113)
export const CLEAR_PX = 7;           // Clear reaches at least this far on screen, so a tap on one tree's mark takes it
export const PLANT_RATE = 2;        // the balance bots' dab (tools/): the soft one the player had before Build 113
export const FOREST_MARK_MIN = 0.1; // no tree marks below this cover
export const FOREST_MARK_PX = 7;    // tree marks: about one spot in each square this many CSS px wide (5 to 10 px), at any zoom
export const FOREST_MARK_STEP = 0.05; // a block's marks are redrawn once some cell's cover crosses a step this size
export const TREE_CHECK_MS = 1;     // ... unless its marks come out the same: a frame checks blocks this long for one that changed (Build 77)
export const TREE_JOIN = 2;         // ... and with TREE_JOIN_QUEUE blocks or more queued, those beside it within this many blocks a side join it (Build 77)
export const TREE_JOIN_QUEUE = 32;
export const FOREST_INK = 'rgba(62, 78, 58, 0.85)'; // ink green-grey
// The Forest sheet's steps (Claude-led look picks): young below FOREST_YOUNG years (a canopy closes in ~30), old from
// FOREST_OLD; deadwood hatched from FOREST_DEAD_SHOW (a fallen half-canopy leaves 0.002: hatched for ~28 years).
export const FOREST_YOUNG = 30;
export const FOREST_DEAD_SHOW = 0.0005;
// § fire (systems/fire.md, Fire 1). Q-024 placeholder (a): lightning in dry summers only, no fire tool. Owner's pick
// Q-027 (a), D-111: ten strikes each dry summer at spread 1.4, about a quarter of the woods burn a century. Measured in the spec.
export const FIRE_STRIKES = 10;     // strikes at the start of each dry summer, at cells drawn from the seed (Q-027 a, D-111)
export const FIRE_LIGHT = 0.3;      // a strike lights a cell with this much fuel or more
export const FIRE_DEAD_FUEL = 0.5;  // fuel = cover + this × deadwood / FOREST_WOOD ...
export const FIRE_FUEL_MAX = 1.5;   // ... at most this
export const FIRE_SPREAD = 1.4;     // a burning cell lights a neighbour with chance SPREAD × fuel × (1 − moisture)², each step (fire.md § measured)
export const FIRE_ASH = 0.25;       // share of the burned wood (trees and deadwood) left as soil
export const FIRE_SCAR_YEARS = 10;  // stumps mark a scar this many years, and the Forest sheet hatches it dark (Claude-led)
export const FIRE_SCAR_FAINT = 50;  // ... then a fainter hatch on the Forest sheet until this many years (Claude-led)
// Fire 2 regrowth (Q-025 a placeholder): a scar under RESEED_YEARS takes seed from a neighbour RESEED times as readily.
export const FIRE_RESEED = 2;
export const FIRE_RESEED_YEARS = 20;
// Embers, smoke and stumps on the map. Claude-led look picks; change any with one line.
export const FIRE_EMBER = '#c2491b';             // flame strokes, and "Fire" on the clock plate
export const FIRE_SMOKE = 'rgba(96, 92, 88, 0.28)'; // the wash over a burning cell, under the contours
export const FIRE_STUMP = 'rgba(40, 36, 32, 0.85)'; // a stump: the tree mark's stem, no head
export const FIRE_STUMP_DENSITY = 0.35;          // share of candidate spots on a fresh scar that carry a stump
// § wetlands (systems/wetlands.md, Wetlands 1; owner's pick Q-030 a, D-121). A cell is soaked when its ground is wet
// (moisture ≥ WETLAND_MOIST), its water shallow (under OVERLAY_DEEP) and slow (season-long flow under RIVER_FLOW); a year
// counts as soaked when it was so at WETLAND_SHARE or more of the year's looks (one at every soil wash, 8 a year). After
// WETLAND_YEARS soaked years in a row a cell is wetland; after as many years in a row without, dry land again.
export const WETLAND_YEARS = 3;
export const WETLAND_MOIST = 0.9;   // "moisture near 1" (Claude-led)
export const WETLAND_DEEP = 0.01;   // "shallow": under the open-water step (WATER_SHOW); OVERLAY_DEEP gave 5–7.5% (measured, Claude-led)
export const WETLAND_SHARE = 0.5;  // "most of the year" (Claude-led)
// What a wetland does (Wetlands 2, D-121 a, D-239): a sponge (its water dries WETLAND_HOLD slower), a silt trap
// (floods lay WETLAND_SILT times the silt), a firebreak (it never lights) and no place for trees to take (planting
// and seeding skip it). Proposed numbers (Shared: balance), measured in systems/wetlands.md.
export const WETLAND_HOLD = 0.5;
export const WETLAND_SILT = 2;
// The marsh on the map (survey symbol: rows of three-stroke tufts in the water's ink over a faint blue-green wash).
// Claude-led look picks; change any with one line.
export const MARSH_INK = 'rgba(32, 66, 116, 0.8)';
export const MARSH_WASH = [104, 156, 138, 0.3]; // r, g, b, alpha: under the tufts, over dry land
export const MARSH_DENSITY = 0.55;  // share of tree-mark spots on a wetland that carry a tuft
// § beavers (systems/beavers.md, Beavers 1; D-123, D-241). A ready site: a stream cell (flow over RIVER_FLOW, at most
// BEAVER_FLOW times it, water under BEAVER_DEEP), gentle (surface drop under MEANDER_SLOPE, bed two cells apart under
// twice that), with cover summed over the square within BEAVER_REACH of BEAVER_WOOD or more. Proposed numbers (Shared:
// balance; Q-034 a), measured in the spec (D-242).
export const BEAVER_MAX = 3;        // colonies at a time in a valley (Q-034 a)
export const BEAVER_FLOW = 6;
export const BEAVER_DEEP = 0.03;
export const BEAVER_REACH = 4;
export const BEAVER_WOOD = 12;      // about a closed wood on a third of the 9 × 9 square
export const BEAVER_APART = 12;     // cells between colonies, at least
export const BEAVER_ARRIVE = 0.1;   // a year's chance that the best ready site gets a colony (about a decade)
export const BEAVER_DAM_WIDE = 7;   // a dam's cells at most, bank to bank (odd: as many each side of the site)
export const BEAVER_DAM = 0.02;     // a dam's crest over the stream bed below it, topped up every year
// Beavers 2 (Q-033 a, Q-035 a, Confirmed: D-125): a colony fells BEAVER_EAT of cover a year near its dam and leaves when the
// wood within reach falls under BEAVER_LEAVE of BEAVER_WOOD; a site with half of BEAVER_WOOD or more shows a ring.
export const BEAVER_EAT = 3;         // cover a year (spec started 0.5: no colony ever left in 100 years; 3 stays 14 to 61, D-243)
export const BEAVER_LEAVE = 0.5;
// Build 74 (Q-038 a, Confirmed: D-125): each water step a kept dam lets this share of the water just upstream of each of
// its cells seep to the cell below (Proposed; measured with tools/beaver-run.cjs).
export const BEAVER_LEAK = 0.05;   // 0.02 hardly showed; 0.1 drained most ponds (D-248)
export const BEAVER_RING_PX = 12;  // a site's dotted ring, radius in CSS px (Claude-led look)
export const BEAVER_RING_INK = '#7a451a', BEAVER_RING_PALE = 'rgba(246, 240, 226, 0.85)'; // its dots, a clear brown, and the pale band under them (Build 133)
export const BEAVER_HIT_PX = 22;   // a tap this near a ring's centre invites (a 44 px target)
export const BEAVER_INK = 'rgba(70, 52, 30, 0.95)'; // dam and lodge: the land's dark brown ink (Claude-led look)
// Beavers one can see (Build 132, systems/beaver-look.md, D-317): the marks' size goes with zoom (CSS px a cell ÷ 5) between two limits.
export const BEAVER_Z = [1.2, 2.4];
export const BEAVER_PALE = '#e9e2cf';     // the lines on the lodge
export const BEAVER_CLOSE = 24;           // cells: a lodge turns away from a colony nearer than this
export const BEAVER_SWIM_REACH = 9;       // cells upstream of its dam a beaver swims, at most
export const BEAVER_SWIM = 5;             // its speed: this × the marks' size, in CSS px a real second (6 far out, 12 close up)
export const BEAVER_WAIT = 2;             // seconds it waits at each end
export const BEAVER_DIVE = 0.3;           // seconds it is out of sight where its water dried up under it (style.css .beaver fades it)
export const POINT_SECONDS = 10;          // news of beavers, fire and salmon marks its spot at least this long (real seconds; ui/points.js)
export const FIRE_NEWS_APART = 24;        // cells: a new fire's cells this near share one mark (systems/news.md) ...
export const FIRE_NEWS_MARKS = 3;         // ... and only its biggest groups, this many at most, are marked
// § salmon (systems/salmon.md, Salmon 1; D-123, D-241, Q-036 a and Q-037 a, Confirmed: D-125). Each autumn the run climbs
// from the mouth through water that runs down to it, no step of water surface over SALMON_LEAP (a beaver dam leapt);
// gravel: a reached stream (RIVER_FLOW to BEAVER_FLOW × it) with this year's silt under SALMON_SILT, soil under
// SALMON_SOIL and wood within SALMON_SHADE summing SALMON_SHADE_WOOD. Proposed numbers (Shared: balance).
export const SALMON_LEAP = 0.02;      // the highest step of water surface a fish climbs
export const SALMON_SILT = 1e-4;      // silt laid this year under this: clean gravel
export const SALMON_SOIL = 0.02;      // soil under this: the bed is stones
export const SALMON_SHADE = 4;        // cells round a gravel cell where its shade grows ...
export const SALMON_SHADE_WOOD = 6;   // ... and the cover summed there it needs
export const SALMON_PER_CELL = 4;     // spawners a gravel cell holds
export const SALMON_RETURN = 4;       // years until the young come back
export const SALMON_GROW = 3;         // fish back per spawner
export const SALMON_FLOOD = 0.5;      // share of the eggs a wet spring scours
export const SALMON_STRAY = 20;       // fish that stray in to a valley with gravel and no run ...
export const SALMON_STRAY_CHANCE = 0.2; // ... with this chance a year
export const SALMON_POND = 2;         // a beaver pond or a wetland on the run counts as this many gravel cells
export const SALMON_MISS_STREAMS = 40; // Build 108 (D-287): fewer stream cells on the way: the need named is the way
export const SALMON_NEED_GAP = 3;     // years at least between two "what's missing" notes (Claude-led UI) ...
export const SALMON_NEED_AGAIN = 10;  // ... and before the same need is told again
export const SALMON_NEED_FROM = 3;    // the first year a need note may show (the first-minute hints are done)
export const SALMON_INK = 'rgba(172, 40, 28, 0.95)'; // chevrons: the survey's red ink (Claude-led look)
export const SALMON_SPOT_PX = 16;     // at most one chevron in each square this many CSS px wide (Claude-led look)
export const SALMON_PX = 5;           // a chevron's half-width, CSS px (Claude-led look)
export const SALMON_MIN_MARKS = 6;    // a run shows at least this many chevrons (or all its squares) (Claude-led look)
// Salmon 2 (systems/salmon.md § Salmon 2; D-123, Q-035 a, Q-041 a). A red ring where the way nearly reaches gravel:
// gravel above a step of up to SALMON_STEP (just over the leap), or within SALMON_NEAR cells of the way. Invite on a
// ring: once the run reaches it, the water within SALMON_NEAR cells joins the way (over the step or the strip of land),
// and strays come the first autumn there is gravel. Spawned-out fish feed the banks within SALMON_FEED_R of the gravel: soil and growth, by the run's share.
export const SALMON_STEP = 0.04;      // a step this high or less is "just over the leap" (twice SALMON_LEAP)
export const SALMON_NEAR = 6;         // cells: water or gravel this close to the way is "nearly reached" (3 showed rings on 1 seed in 8, 6 on 3)
export const SALMON_RING_TRY = 12;    // sites tried as if invited, the most gravel near first ...
export const SALMON_RING_GAIN = 6;    // ... a ring where an invite would win this many gravel cells or more
export const SALMON_RINGS = 3;        // red rings at most, the most gravel won first ...
export const SALMON_RING_APART = 10;  // ... each this many cells from the others
export const SALMON_FEED_R = 2;       // banks fed: cells within this of the spawning gravel (not under water), or of a lake with salmon put in (its trees only, D-303)
export const SALMON_FEED_SOIL = 0.0002; // soil a fed bank gains a year at a full run (40 years: thin to deep)
export const SALMON_FEED_GROW = 0.1;  // a fed wood grows this × cover × (1 − cover) more a year at a full run (about +45%)
// Stocked salmon (Build 114, D-295, sim/stock.js): put in any water with Invite. Numbers Proposed (Shared: balance).
export const STOCK_FISH = 20;         // salmon a tap puts in
export const STOCK_MAX = 24;          // places with their own fish at most: past it, the oldest goes
export const STOCK_SEEK = 6;          // cells: water that moves this far or less, they follow
export const STOCK_CELLS = 12;        // a lake suits them with this many cells of water ...
export const STOCK_SHADE = 0.25;      // ... and trees on this share of its shore; else half are gone each year
export const STOCK_GROW = 1.5;        // a year where it suits, up to STOCK_PER_CELL a cell
export const STOCK_PER_CELL = 0.5;
export const STOCK_MARKS = 10;        // fish drawn in one lake at most ... (Claude-led look)
export const STOCK_APART = 5;         // ... this many cells apart (Claude-led look)
export const STOCK_NEAR = 18;         // fish this many cells apart can share a SALMON_SPOT_PX square at the widest view
export const STOCK_TAP_PX = 14;       // a tap this near water counts as on it
export const FISH_INK = '#b5533c';    // the fish, salmon red-brown (Claude-led look)
export const FISH_PALE = '#dba794';   // the same fish in water that does not suit them (Build 118, Claude-led look)
export const SALMON_RING_PX = 13;     // a salmon ring's radius, CSS px (Claude-led look)
// § water drawing. Claude-led look picks; change any with one line.
export const WATER_SHOW = 0.01;  // deeper than this is open water, drawn on the map
export const WATER_DEEP = 0.04;  // this deep or more is drawn at the full lake wash
export const RIVER_FLOW = 0.0015;  // a season-long average flow through a cell above this draws it as river
export const RIVER_FULL = 0.006;  // flow at which a river line is drawn at its darkest
export const WATER_REDRAW_SECONDS = 0.2; // the water on the map is repainted at most this often (real seconds)
export const WATER_REDRAW_STEPS = 6;     // ... and only once this many steps have passed (a fifth of a season)
export const WATER_SWEEP_BANDS = 4;      // a repaint is spread over this many frames, a band of rows each (Build 34, Claude-led)
// Shore lines (systems/shores.md, Build 37). Claude-led picks; change any with one line.
export const SHORE_LINE = { color: 'rgba(32, 66, 116, 0.85)', width: 1.1 }; // deep survey blue, CSS px at every zoom
export const SHORE_STEP = 1 / 4;  // depth kept in steps of this × WATER_SHOW near the shore; a smaller move does not retrace
export const SHORE_BLOCKS = 6;    // at most this many 16-cell blocks retraced a frame, never with a water band or a save slice
export const SHORE_TAKE_ROWS = 64; // a new water is compared with the last this many rows a frame (~0.5 ms at 4×)
export const SHORE_TAKE_GAP_MS = 1000; // ... and while blocks wait to retrace, a new water at most this often (real ms)
export const SHORE_BUDGET_MS = 1.5; // ... and no more once this long has gone on them in a frame (Build 38, with the rivers)
export const SHORE_JOIN = 1;      // ... redrawn together if within this many blocks of the first that changed
// The year's high water on the Water sheet (systems/sheets.md, Build 48): dashes `dash` CSS px on and off, `width` CSS px,
// 60% of the shore line's ink. Claude-led picks; change any with one line.
export const HIGH_WATER_LINE = { color: 'rgba(32, 66, 116, 0.51)', width: 1, dash: [3, 3] };
// River lines (systems/shores.md, Shores 2, Build 38). Claude-led picks; change any with one line. A cell whose
// season-long flow passes `min` is drawn (below RIVER_FLOW, a brook with no ink under it: a hairline), `hair` to `max`
// CSS px wide at every zoom, rising with the square root of the flow to `top`, in `widths` steps; flow kept in `step`s;
// a width step holds until the flow passes it by `hold` of a step, a river until its flow falls under `off` × `min`
// (render/rivers.js § the field).
export const RIVER_LINE = { color: 'rgba(30, 62, 112, 0.9)', min: 0.0009, top: 0.006, hair: 0.6, max: 2.4, widths: 6, step: 0.0001, hold: 0.5, off: 0.7,
  alone: 10, join: 2 }; // Shores 3 (Build 49): a line joining nothing within `join` cells of its end needs `alone` cells
export const RIVER_RELINE_EVERY = 4; // a block where only a river changed is redrawn every this many shore turns (Build 38)
export const WATER_BATCH_MAX = 120;  // most steps sent to the Worker in one message (a year; catching up after a load)
export const WATER_MAIN_STEPS_PER_FRAME = 2; // where no Worker can run, at most this many steps a frame on the main thread

// § seasons on the map (systems/seasons.md, D-109): when in the year each look shows, as [starts, full, fading, gone]
// in seasons from the start of spring (0 spring, 1 summer, 2 autumn, 3 winter; past 4 is next spring). Claude-led look
// picks; change any with one line. The map sheet is repainted every WATER_REDRAW_STEPS, so a look comes in over ~2 repaints.
export const AUTUMN_SHOW = [1.8, 2.35, 2.9, 3.2]; // woods turn in late summer, full mid-autumn, bare early in winter
export const FROST_SHOW = [2.9, 3.25, 3.75, 4.15]; // frost from late autumn, full through winter, gone early in spring
export const AUTUMN_ALPHA = 0.6;   // the autumn wash under a closed wood at full autumn (less under thinner cover)
export const FROST_LOW = 0.12;     // the frost wash on the lowest land at full winter ...
export const FROST_HIGH = 0.55;    // ... and on the heights (from FROST_LINE up, rising between)
export const FROST_LINE = [0.25, 0.75]; // land heights (0 to 1) between which frost thickens
export const FROST_UNDER_WOOD = 0.6; // a closed wood's canopy keeps off this share of the frost
export const ICE_MIX = 0.6;        // still lakes go this far toward pale ice at full winter (rivers keep running)
// Snow (Snowmelt 1, render/water.js): dry land under snow deeper than SNOW_SHOW is paper white, SNOW_ALPHA[0] at the
// edge to SNOW_ALPHA[1] from SNOW_FULL deep, stippled with SNOW_DOT every SNOW_DOT_EVERY cells, as a survey sheet marks
// a snowfield. Claude-led look picks; change any with one line. A full winter on the heights lays ~3.6e-4.
export const SNOW_SHOW = 0.00004;  // about three steps of winter snow on the heights
export const SNOW_FULL = 0.00018;  // half a winter's snow on the heights
export const SNOW_ALPHA = [0.55, 0.92];
export const SNOW_WHITE = [253, 253, 251];
export const SNOW_DOT = [104, 146, 190, 0.9];
export const SNOW_DOT_EVERY = 4;
// Spring (Build 33): damp ground greens where the spring water spread, fresh green over the land's own tint, wetter
// ground stronger. Measured on seeds 1, 3, 7 in Year 7: damp 15 to 16% of the valley in late spring, 10 to 12% in
// autumn; in a wet spring 29 to 37%. Gone by early summer, so the next spring's flush reads as new.
export const SPRING_SHOW = [0.1, 0.4, 0.85, 1.25]; // after the thaw, full mid-spring, fading into early summer
export const SPRING_LOW = 0.3;     // the green on ground just damp (above OVERLAY_DAMP) at full spring ...
export const SPRING_HIGH = 0.72;   // ... and on ground nearly awash (just under WATER_SHOW)

// § the water overlay sheet (systems/water.md § the water overlay). Claude-led look picks; change any with one line.
// Depth in four steps: dry, damp (above OVERLAY_DAMP), pooled (above WATER_SHOW), deep (above OVERLAY_DEEP).
// Measured on seeds 1 and 3 after 6 years, in spring: about 16% of the valley is damp or wetter, 5% pooled, 1 to 3% deep.
export const OVERLAY_DAMP = 0.001;
export const OVERLAY_DEEP = 0.025;
export const OVERLAY_FADE = 0.78;    // how far the land fades toward pale paper under the water sheet (0 none, 1 blank)
export const ARROW_SPACING_PX = 30;  // flow arrows: at most one in each square this many CSS px wide, at any zoom

// § the Change sheet (systems/sheets.md, D-115): height lost or gained since Year 1 in three steps. Claude-led; tuned so a
// Year-15 valley shows change on 10 to 25% of its cells, the darkest step on river cuts, fans and strokes (LOG PR 47).
export const CHANGE_STEPS = [0.0045, 0.008, 0.012];

// § lapse (systems/timelapse.md, Build 87, D-264): the valley noted as a small frame every LAPSE_EVERY years, in its own
// storage keys beside the save. Claude-led picks; change any with one line.
export const LAPSE_SIZE = 64;     // a frame is this many blocks a side (4×4 cells each): ~11 KB of storage
export const LAPSE_EVERY = 10;    // a frame as Autumn begins of Year 1 and of every year divisible by this
export const LAPSE_KEEP = 60;     // past this many, every other frame between the first and the last is dropped
export const LAPSE_FPS = 5;       // frames a second when the time-lapse plays, cross-faded
export const LAPSE_KEY = 'watershed.lapse'; // { format 2, seed, years, every, shown500, marks, seen }; each frame at LAPSE_KEY + '.' + year
export const LAPSE_FIRE_SHARE = 0.02; // a fire marks the scrub bar when it burns more than this share of the valley in a year (Build 88)
export const LAPSE_OPEN_YEAR = 500; // the time-lapse opens by itself, once, as the clock first reaches this year
export const LAPSE_CARD = [1080, 1350]; // the share picture, px (a phone post)

// § performance budget (D-207), checked by `npm run perf` at 390×844 on a 4× throttled CPU. Claude-led; change any with one line.
export const FRAME_BUDGET_MS = 20;     // p95 gap between frames: 60 fps with the odd late frame
export const FRAME_WORK_BUDGET_MS = 8; // p95 of the game's own JavaScript per frame: half a frame, the rest is the browser's
export const WATER_STEP_BUDGET_MS = 16; // one 256² water step, run in the Worker: 30 a second at 10× then fills half its core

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
