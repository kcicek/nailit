export const INITIAL_BOARD = 500;
export const EXPAND_FACTOR = 1.2;
export const CANVAS_BG = '#fafafa';
export const OVERLAY_SIZE = 140;
export const OVERLAY_MARGIN = 16;
export const BALL_RADIUS = 6;
export const BALL_SPEED = 0.9;
export const MAX_DEV_WORLD = 50;
export const STICK_DEV_MAX = 35;
// Obstacles configuration
// Reduced counts to lower on-board clutter (previously 12 / 4)
export const PEBBLE_COUNT = 4; // further reduced for clearer muddy terrain
export const ROCK_COUNT = 1; // single large rock adds interest without clutter
export const PEBBLE_RADIUS = 6; // world units
export const ROCK_RADIUS = 14; // world units
export const OBSTACLE_MIN_DIST_FROM_PLAYERS = 30; // min distance from starting caps
export const OBSTACLE_MIN_SEPARATION = 18; // min center separation between obstacles
// Environment (mud playground) styling
export const MUD_BASE_COLOR = '#6b4f33';
export const MUD_NOISE_VARIANCE = 14; // +/- lightness jitter
export const MUD_PATTERN_CELL = 42; // world units per noise cell
export const POND_COUNT = 2; // small muddy puddles
export const POND_MIN_RADIUS = 22;
export const POND_MAX_RADIUS = 42;
export const GRASS_TUFT_COUNT = 18; // decorative tufts
export const GRASS_TUFT_MIN = 6;
export const GRASS_TUFT_MAX = 12;
export const GRASS_COLOR_PRIMARY = '#3e6b37';
export const GRASS_COLOR_SECONDARY = '#2f552a';
export const POND_COLOR_EDGE = '#3f4f63';
export const POND_COLOR_CENTER = '#6ea4c9';
//# sourceMappingURL=constants.js.map