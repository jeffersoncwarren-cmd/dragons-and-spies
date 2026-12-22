// Playable characters. Each has one power, switched on by its power-up.
// `unlock` = the level you beat to get them (none = there from the start).
// Add a character here plus its art (see scripts/placeholder-art.mjs).
//
// Powers:
//   shot    throws something (B)
//   roll    fast roll that knocks bad guys away (B)
//   fly     hold jump in the air to flap upward
//   spring  extra-high jump (B)
export const CHARACTERS = {
  dragon_fire: {
    team: 'dragons', label: 'Fire Dragon', powerText: 'Throws fireballs', item: 'item_fire',
    power: 'shot',
    opens: 'gem_ice', // fire melts ice
    shot: { texture: 'shot_fire', speed: 380, gravity: true, bounce: 290, life: 1700 },
  },
  dragon_ice: {
    team: 'dragons', label: 'Ice Dragon', powerText: 'Freezes bad guys', item: 'item_ice', unlock: 2,
    power: 'shot',
    shot: { texture: 'shot_ice', speed: 460, gravity: false, life: 1100, freezes: true },
  },
  dragon_fly: {
    team: 'dragons', label: 'Flying Dragon', powerText: 'Hold jump to fly', item: 'item_fly', unlock: 4,
    power: 'fly',
  },
  spy_blaster: {
    team: 'spies', label: 'Blaster Spy', powerText: 'Blasts straight ahead', item: 'item_blaster',
    power: 'shot',
    opens: 'gem_crate', // blasts and rolls break crates
    shot: { texture: 'shot_blaster', speed: 620, gravity: false, life: 900 },
  },
  spy_roll: {
    team: 'spies', label: 'Rolling Spy', powerText: 'Rolls into bad guys', item: 'item_roll', unlock: 2,
    power: 'roll',
    opens: 'gem_crate',
  },
  spy_spring: {
    team: 'spies', label: 'Spring Spy', powerText: 'B jumps extra high', item: 'item_spring', unlock: 4,
    power: 'spring',
  },
};

export const POSES = ['idle', 'run1', 'run2', 'jump'];
