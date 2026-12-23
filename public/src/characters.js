// Playable characters. Each has one power, switched on by its power-up.
// `unlock` = the level you beat to get them (none = there from the start).
// `opens`  = the kind of locked gem their power opens (none = neither).
// Picture: public/assets/<key>.png, facing right, feet at the bottom edge.
//
// Powers (code in powers.js):
//   shot   throws something (B)
//   roll   fast roll that knocks bad guys away (B)
//   hook   pulls down bad guys, or zips up to a gold ring (B)
//   cloak  walk right past bad guys for a few seconds (B)
//   zap    hits up to three bad guys ahead at once (B)
//   fly    hold jump in the air to flap upward
//   jet    hold B to blast upward; the flames knock away what's below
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
    shot: { texture: 'shot_ice', speed: 460, gravity: false, life: 1100, does: 'freeze' },
  },
  dragon_fly: {
    team: 'dragons', label: 'Flying Dragon', powerText: 'Hold jump to fly', item: 'item_fly', unlock: 4,
    power: 'fly',
  },
  dragon_bubble: {
    team: 'dragons', label: 'Bubble Dragon', powerText: 'Floats bad guys away', item: 'item_bubble', unlock: 6,
    power: 'shot',
    shot: { texture: 'shot_bubble', speed: 300, gravity: false, life: 1500, does: 'floatAway' },
  },
  dragon_lightning: {
    team: 'dragons', label: 'Lightning Dragon', powerText: 'Zaps three at once', item: 'item_zap', unlock: 8,
    power: 'zap',
    opens: 'gem_crate',
  },
  spy_blaster: {
    team: 'spies', label: 'Blaster Spy', powerText: 'Blasts straight ahead', item: 'item_blaster',
    power: 'shot',
    opens: 'gem_crate', // most spy gear breaks crates
    shot: { texture: 'shot_blaster', speed: 620, gravity: false, life: 900 },
  },
  spy_blaster2: {
    team: 'spies', label: 'Blaster Spy 2', powerText: 'Blasts straight ahead', item: 'item_blaster',
    power: 'shot',
    opens: 'gem_crate',
    shot: { texture: 'shot_blaster', speed: 620, gravity: false, life: 900 },
  },
  spy_roll: {
    team: 'spies', label: 'Rolling Spy', powerText: 'Rolls into bad guys', item: 'item_roll', unlock: 2,
    power: 'roll',
    opens: 'gem_crate',
  },
  spy_hook: {
    team: 'spies', label: 'Hook Spy', powerText: 'Swings from gold rings', item: 'item_hook', unlock: 4,
    power: 'hook',
    opens: 'gem_crate',
  },
  spy_cloak: {
    team: 'spies', label: 'Invisible Spy', powerText: 'Sneaks past bad guys', item: 'item_cloak', unlock: 6,
    power: 'cloak',
  },
  spy_jetpack: {
    team: 'spies', label: 'Jetpack Spy', powerText: 'Hold B to blast off', item: 'item_jet', unlock: 8,
    power: 'jet',
    opens: 'gem_ice', // the flames melt ice
  },
};
