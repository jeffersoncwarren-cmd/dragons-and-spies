// Sizes shared by the game code, in world px
export const T = 48; // one tile
export const ROWS = 13; // tiles top to bottom on screen
export const GROUND_Y = 10 * T; // walking surface; 3 rows of ground below it
export const WORLD_H = ROWS * T;
export const ART = 1 / 3; // scenery and items are drawn at 3x

// How tall the character pictures are shown
export const TALL = { small: 68, powered: 82, baddie: 66, boss: 134 };
