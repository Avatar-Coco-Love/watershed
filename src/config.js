// All tuning numbers live here (CLAUDE.md). Version: 0.<milestone>.<patch>; the patch counts PRs and never resets.
export const VERSION = '0.0.1';

// § terrain (D-202)
export const MAP_SIZE = 256;        // cells per side (Q-003 may change this)
export const NOISE_OCTAVES = 5;
export const NOISE_BASE_CELLS = 64; // size of the coarsest noise cell, in map cells
export const VALLEY_DEPTH = 0.45;   // how deep the central valley is carved (0..1 of the height range)
export const VALLEY_WIDTH = 0.22;   // half-width of the valley floor, as a share of the map
export const VALLEY_WANDER = 0.12;  // how far the valley line meanders sideways

// § map drawing
export const CONTOUR_STEP = 0.04;   // height between contour lines (0..1 range)
export const INDEX_EVERY = 5;       // every 5th contour is a heavier "index" line, as on survey maps
export const SHADE_STRENGTH = 2.2;  // hill shading from the north-west
