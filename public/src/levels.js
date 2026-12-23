// Levels, easiest first. All positions are in tiles (48px). `h` = tiles above
// the ground. A standing jump clears about 2.8 tiles up and 4 tiles across.
//
//   gaps      [first tile, width] of each hole
//   steps     solid stone rising from the ground
//   ledges    wooden: jump up through them, land on top
//   ladders   climb from the ground to a ledge
//   boxes     question boxes, bumped from below; a power-up lands 2.4 tiles right
//             and flies to the player when they're near
//   coins     [x, h, how many in a row]
//   gems      gem_free: anyone; gem_ice: fire melts it; gem_crate: spies break it.
//             Out of jumping reach = needs flying, the jetpack or the hook.
//             Saved by position in the list, so add new ones at the end.
//   rings     [x, h] gold rings for the hook. Letting go hops about 1 up and 1
//             right, so put a high gem there.
//   bouncers  [x] bouncy mushrooms: about 6 tiles up
//   icicles   [x] shake when the player comes near, then fall
//   baddies   add h to make one fly. Each walks 2 tiles either way, so keep that
//             path clear of holes and boxes: little kids need room to land.
//   arena     boss fight: [first tile, width]; the way on opens when it's beaten
//   look      sky color, tints and which scenery to use
export const LEVELS = [
  {
    // 1: running, jumping, one box. Two small holes, slow bad guys.
    length: 150,
    castle: 141,
    baddieSpeed: 32,
    look: { sky: 0xbfe6ff },
    gaps: [[78, 2], [112, 2]],
    steps: [{ x: 45, w: 3, h: 1 }, { x: 95, w: 3, h: 1 }, { x: 98, w: 3, h: 2 }],
    ledges: [{ x: 58, w: 5, h: 2 }, { x: 122, w: 5, h: 2 }],
    ladders: [],
    boxes: [
      { x: 12, h: 3, gives: 'power' }, { x: 34, h: 3, gives: 'coins' },
      { x: 70, h: 3, gives: 'power' }, { x: 105, h: 3, gives: 'coins' },
    ],
    coins: [
      [7, 0, 4], [20, 0, 3], [45, 1, 3], [58, 2, 5], [78, 2, 2], [88, 0, 3],
      [98, 2, 3], [112, 2, 2], [122, 2, 5], [133, 0, 4],
    ],
    gems: [
      { x: 28, h: 2, type: 'gem_free' }, { x: 60, h: 4, type: 'gem_free' }, { x: 124, h: 4, type: 'gem_free' },
    ],
    baddies: [
      { x: 39, who: 'bad_spy' }, { x: 53, who: 'bad_dragon' }, { x: 90, who: 'bad_spy' }, { x: 131, who: 'bad_dragon' },
    ],
  },
  {
    // 2: ladders and the first locked gems. Every hole is small.
    length: 190,
    castle: 180,
    baddieSpeed: 40,
    look: { sky: 0xffe3c2, hills: 0xffd9b0 },
    gaps: [[32, 2], [68, 2], [98, 2], [140, 2]],
    steps: [
      { x: 24, w: 2, h: 1 }, { x: 50, w: 2, h: 1 }, { x: 52, w: 2, h: 2 },
      { x: 118, w: 3, h: 1 }, { x: 121, w: 3, h: 2 },
    ],
    ledges: [{ x: 40, w: 5, h: 2 }, { x: 78, w: 8, h: 5 }, { x: 108, w: 5, h: 2 }, { x: 150, w: 8, h: 5 }],
    ladders: [{ x: 78, h: 5 }, { x: 150, h: 5 }],
    boxes: [
      { x: 10, h: 3, gives: 'power' }, { x: 63, h: 3, gives: 'coins' }, { x: 73, h: 3, gives: 'power' },
      { x: 92, h: 3, gives: 'coins' }, { x: 127, h: 3, gives: 'power' }, { x: 145, h: 3, gives: 'power' },
    ],
    coins: [
      [5, 0, 3], [24, 1, 2], [32, 2, 2], [40, 2, 5], [52, 2, 2], [68, 2, 2], [80, 5, 3],
      [98, 2, 2], [108, 2, 5], [121, 2, 3], [140, 2, 2], [152, 5, 3], [165, 0, 3], [174, 0, 3],
    ],
    gems: [
      { x: 42, h: 4, type: 'gem_free' }, { x: 84, h: 5, type: 'gem_ice' }, { x: 156, h: 5, type: 'gem_crate' },
    ],
    baddies: [
      { x: 17, who: 'bad_spy' }, { x: 46, who: 'bad_dragon' }, { x: 58, who: 'bad_spy' }, { x: 87, who: 'bad_dragon' },
      { x: 104, who: 'bad_spy' }, { x: 134, who: 'bad_dragon' }, { x: 161, who: 'bad_spy' }, { x: 171, who: 'bad_dragon' },
    ],
  },
  {
    // 3: first boss. The run up to it is short, since losing starts the level over.
    length: 94,
    castle: 84,
    baddieSpeed: 40,
    look: { sky: 0xd9d2f5, hills: 0xc9bdf0, groundTint: 0xc9c4e0 },
    gaps: [[22, 2], [40, 2]],
    steps: [{ x: 30, w: 2, h: 1 }],
    ledges: [{ x: 44, w: 5, h: 2 }],
    ladders: [],
    boxes: [{ x: 10, h: 3, gives: 'power' }, { x: 63, h: 3, gives: 'power', refills: true }],
    coins: [[5, 0, 3], [22, 2, 2], [30, 1, 2], [40, 2, 2], [44, 2, 5], [76, 0, 4]],
    gems: [{ x: 27, h: 2, type: 'gem_free' }, { x: 46, h: 4, type: 'gem_free' }, { x: 79, h: 2, type: 'gem_free' }],
    baddies: [{ x: 17, who: 'bad_spy' }, { x: 34, who: 'bad_dragon' }, { x: 51, who: 'bad_spy' }],
    arena: [56, 18],
    boss: { who: 'boss_king', health: 4, speed: 65, attack: 'puff' },
  },
  {
    // 4: bigger holes and the first flying bad dragon.
    length: 215,
    castle: 205,
    baddieSpeed: 46,
    look: { sky: 0xc9f0e4, hills: 0xb9e8ff },
    gaps: [[20, 2], [44, 2], [66, 3], [96, 2], [124, 3], [158, 2], [182, 2]],
    steps: [
      { x: 28, w: 2, h: 1 }, { x: 30, w: 2, h: 2 }, { x: 82, w: 2, h: 1 }, { x: 84, w: 2, h: 2 },
      { x: 136, w: 2, h: 2 }, { x: 171, w: 2, h: 1 },
    ],
    ledges: [
      { x: 36, w: 5, h: 2 }, { x: 54, w: 4, h: 2 }, { x: 59, w: 4, h: 4 },
      { x: 104, w: 8, h: 5 }, { x: 142, w: 8, h: 5 }, { x: 190, w: 5, h: 2 },
    ],
    ladders: [{ x: 104, h: 5 }, { x: 142, h: 5 }],
    rings: [[67, 4], [86, 5], [125, 4]],
    boxes: [
      { x: 10, h: 3, gives: 'power' }, { x: 49, h: 3, gives: 'power' }, { x: 73, h: 3, gives: 'coins' },
      { x: 90, h: 3, gives: 'power' }, { x: 118, h: 3, gives: 'power' }, { x: 131, h: 3, gives: 'coins' },
      { x: 152, h: 3, gives: 'power' }, { x: 177, h: 3, gives: 'coins' },
    ],
    coins: [
      [5, 0, 3], [20, 2, 2], [30, 2, 2], [36, 2, 5], [44, 2, 2], [59, 4, 4], [66, 2, 3], [84, 2, 2],
      [96, 2, 2], [106, 5, 3], [124, 2, 3], [136, 2, 2], [144, 5, 3], [158, 2, 2], [182, 2, 2], [190, 2, 5], [199, 0, 3],
    ],
    gems: [
      { x: 87, h: 6, type: 'gem_free' }, { x: 110, h: 5, type: 'gem_ice' }, { x: 148, h: 5, type: 'gem_crate' },
    ],
    baddies: [
      { x: 15, who: 'bad_spy' }, { x: 39, who: 'bad_dragon' }, { x: 57, who: 'bad_spy' }, { x: 78, who: 'bad_dragon' },
      { x: 101, who: 'bad_spy' }, { x: 113, who: 'bad_dragon' }, { x: 147, who: 'bad_spy' },
      { x: 165, who: 'bad_dragon', h: 2.6 }, { x: 188, who: 'bad_dragon' }, { x: 197, who: 'bad_spy' },
    ],
  },
  {
    // 5: the family's first test level.
    baddieSpeed: 50,
    look: { sky: 0xffd9d0, hills: 0xffc2b0 },
    length: 232,
    gaps: [[22, 2], [46, 2], [70, 3], [97, 2], [112, 3], [140, 3], [165, 2], [170, 2], [198, 3]],
    steps: [
      { x: 30, w: 2, h: 1 }, { x: 34, w: 2, h: 2 },
      { x: 84, w: 2, h: 1 }, { x: 86, w: 2, h: 2 }, { x: 88, w: 2, h: 1 },
      { x: 128, w: 2, h: 2 },
      { x: 150, w: 2, h: 1 }, { x: 152, w: 2, h: 2 }, { x: 154, w: 2, h: 1 },
      { x: 209, w: 2, h: 1 }, { x: 211, w: 2, h: 2 },
    ],
    ledges: [
      { x: 38, w: 5, h: 2 },
      { x: 56, w: 4, h: 2 }, { x: 61, w: 5, h: 4 },
      { x: 101, w: 8, h: 5 },
      { x: 117, w: 5, h: 2 },
      { x: 175, w: 8, h: 5 },
      { x: 190, w: 4, h: 2 },
    ],
    ladders: [{ x: 101, h: 5 }, { x: 175, h: 5 }],
    rings: [[71, 4], [124, 5], [141, 4], [199, 4]],
    boxes: [
      { x: 10, h: 3, gives: 'power' }, { x: 19, h: 3, gives: 'coins' },
      { x: 52, h: 3, gives: 'power' }, { x: 76, h: 3, gives: 'coins' },
      { x: 92, h: 3, gives: 'power' }, { x: 133, h: 3, gives: 'power' },
      { x: 162, h: 3, gives: 'power' }, { x: 186, h: 3, gives: 'power' },
    ],
    coins: [
      [5, 0, 3], [22, 2, 2], [38, 2, 5], [46, 2, 2], [56, 2, 4], [66, 0, 3],
      [70, 2, 3], [86, 3, 2], [103, 5, 3], [112, 2, 3], [117, 2, 5], [128, 2, 2],
      [140, 2, 3], [152, 3, 2], [165, 2, 2], [170, 2, 2], [177, 5, 3], [190, 2, 4],
      [198, 2, 3], [204, 0, 4],
    ],
    gems: [
      { x: 64, h: 4, type: 'gem_free' },
      { x: 107, h: 5, type: 'gem_ice' },
      { x: 181, h: 5, type: 'gem_crate' },
      { x: 125, h: 6, type: 'gem_free' },
    ],
    baddies: [
      { x: 15, who: 'bad_spy' }, { x: 28, who: 'bad_dragon' }, { x: 42, who: 'bad_spy' },
      { x: 59, who: 'bad_dragon' }, { x: 80, who: 'bad_dragon', h: 2.6 },
      { x: 106, who: 'bad_spy' }, { x: 119, who: 'bad_dragon' },
      { x: 147, who: 'bad_spy' }, { x: 157, who: 'bad_dragon' },
      { x: 180, who: 'bad_spy' }, { x: 191, who: 'bad_dragon' },
      { x: 205, who: 'bad_dragon', h: 2.6 },
    ],
    castle: 222,
  },
  {
    // 6: city at night, second boss (throws his hat).
    length: 112,
    castle: 101,
    baddieSpeed: 50,
    look: { sky: 0x2c3166, clouds: 0x59609c, far: 'city_far', near: 'city_near', ground: 'street' },
    gaps: [[19, 2], [36, 3], [52, 2]],
    steps: [{ x: 26, w: 2, h: 1 }, { x: 28, w: 2, h: 2 }],
    ledges: [{ x: 42, w: 5, h: 2 }, { x: 58, w: 8, h: 5 }],
    ladders: [{ x: 58, h: 5 }],
    rings: [[32, 5], [37, 4], [68, 4]],
    boxes: [
      { x: 10, h: 3, gives: 'power' }, { x: 48, h: 3, gives: 'power' }, { x: 69, h: 3, gives: 'power' },
      { x: 80, h: 3, gives: 'power', refills: true },
    ],
    coins: [[5, 0, 3], [19, 2, 2], [28, 2, 2], [36, 2, 3], [42, 2, 5], [52, 2, 2], [60, 5, 3], [94, 0, 4]],
    gems: [
      { x: 44, h: 4, type: 'gem_free' }, { x: 64, h: 5, type: 'gem_ice' }, { x: 33, h: 6, type: 'gem_free' },
    ],
    baddies: [
      { x: 15, who: 'bad_spy' }, { x: 23, who: 'bad_dragon' }, { x: 44, who: 'bad_spy' }, { x: 62, who: 'bad_spy' },
    ],
    arena: [73, 18],
    boss: { who: 'boss_hat', health: 4, speed: 70, attack: 'hat' },
  },
  {
    // 7: mountain top. Bouncy mushrooms lead to the high ledges.
    length: 230,
    castle: 220,
    baddieSpeed: 52,
    look: { sky: 0xd4e8ff, far: 'peaks_far', near: 'peaks_near' },
    gaps: [[20, 2], [44, 3], [69, 2], [92, 3], [118, 3], [125, 3], [150, 2], [176, 3], [201, 2]],
    steps: [
      { x: 30, w: 2, h: 1 }, { x: 32, w: 2, h: 2 }, { x: 34, w: 2, h: 3 }, { x: 80, w: 2, h: 2 },
      { x: 136, w: 2, h: 1 }, { x: 138, w: 2, h: 2 }, { x: 140, w: 2, h: 1 }, { x: 188, w: 2, h: 2 },
    ],
    ledges: [
      { x: 56, w: 6, h: 5 }, { x: 105, w: 6, h: 5 }, { x: 162, w: 8, h: 5 }, { x: 206, w: 5, h: 2 },
    ],
    ladders: [],
    bouncers: [[26], [55], [104], [161]],
    rings: [[45, 4], [93, 4], [126, 4], [146, 5], [177, 4]],
    boxes: [
      { x: 10, h: 3, gives: 'power' }, { x: 39, h: 3, gives: 'power' }, { x: 65, h: 3, gives: 'coins' },
      { x: 74, h: 3, gives: 'power' }, { x: 99, h: 3, gives: 'power' }, { x: 131, h: 3, gives: 'power' },
      { x: 155, h: 3, gives: 'coins' }, { x: 172, h: 3, gives: 'power' }, { x: 193, h: 3, gives: 'coins' },
    ],
    coins: [
      [5, 0, 3], [20, 2, 2], [26, 3, 1], [26, 4, 1], [34, 3, 2], [44, 2, 3], [57, 5, 4], [69, 2, 2], [80, 2, 2],
      [92, 2, 3], [106, 5, 3], [118, 2, 3], [125, 2, 3], [138, 2, 2], [150, 2, 2], [163, 5, 4],
      [176, 2, 3], [188, 2, 2], [201, 2, 2], [206, 2, 5], [214, 0, 3],
    ],
    gems: [
      { x: 26, h: 6, type: 'gem_free' }, { x: 110, h: 5, type: 'gem_ice' }, { x: 168, h: 5, type: 'gem_crate' },
      { x: 147, h: 6, type: 'gem_free' },
    ],
    baddies: [
      { x: 15, who: 'bad_spy' }, { x: 50, who: 'bad_dragon' }, { x: 60, who: 'bad_spy' }, { x: 86, who: 'bad_dragon' },
      { x: 108, who: 'bad_spy' }, { x: 114, who: 'bad_dragon', h: 2.6 }, { x: 145, who: 'bad_dragon' },
      { x: 166, who: 'bad_spy' }, { x: 183, who: 'bad_dragon' }, { x: 197, who: 'bad_spy' }, { x: 213, who: 'bad_dragon', h: 2.6 },
    ],
  },
  {
    // 8: ice cave. Icicles fall a moment after you go under them: keep moving.
    length: 240,
    castle: 230,
    baddieSpeed: 54,
    look: {
      sky: 0x35598c, clouds: false, hills: 0x6f98c8, far: 'peaks_far', near: 'peaks_near', ground: 'snow', roof: 'ice_roof',
    },
    gaps: [[20, 2], [43, 3], [64, 2], [69, 2], [90, 3], [117, 3], [142, 3], [172, 3], [199, 3], [215, 2]],
    steps: [
      { x: 28, w: 2, h: 1 }, { x: 30, w: 2, h: 2 }, { x: 82, w: 2, h: 2 },
      { x: 104, w: 2, h: 1 }, { x: 106, w: 2, h: 2 }, { x: 108, w: 2, h: 1 },
      { x: 160, w: 2, h: 2 }, { x: 186, w: 2, h: 1 }, { x: 188, w: 2, h: 2 },
    ],
    ledges: [
      { x: 34, w: 5, h: 2 }, { x: 52, w: 4, h: 2 }, { x: 57, w: 4, h: 4 }, { x: 122, w: 8, h: 5 },
      { x: 150, w: 5, h: 2 }, { x: 178, w: 7, h: 5 }, { x: 205, w: 5, h: 2 },
    ],
    ladders: [{ x: 122, h: 5 }],
    bouncers: [[177]],
    rings: [[44, 4], [91, 4], [138, 5], [173, 4], [200, 4]],
    icicles: [25, 41, 49, 79, 99, 102, 132, 139, 157, 170, 192, 212, 223],
    boxes: [
      { x: 10, h: 3, gives: 'power' }, { x: 24, h: 3, gives: 'coins' }, { x: 47, h: 3, gives: 'power' },
      { x: 75, h: 3, gives: 'power' }, { x: 97, h: 3, gives: 'coins' }, { x: 112, h: 3, gives: 'power' },
      { x: 134, h: 3, gives: 'power' }, { x: 166, h: 3, gives: 'power' }, { x: 194, h: 3, gives: 'power' },
      { x: 220, h: 3, gives: 'coins' },
    ],
    coins: [
      [5, 0, 3], [20, 2, 2], [30, 2, 2], [34, 2, 5], [43, 2, 3], [57, 4, 4], [64, 2, 2], [69, 2, 2], [82, 2, 2],
      [90, 2, 3], [106, 2, 2], [117, 2, 3], [124, 5, 3], [142, 2, 3], [150, 2, 5], [160, 2, 2], [172, 2, 3],
      [179, 5, 4], [188, 2, 2], [199, 2, 3], [205, 2, 5], [215, 2, 2],
    ],
    gems: [
      { x: 59, h: 6, type: 'gem_free' }, { x: 128, h: 5, type: 'gem_ice' }, { x: 183, h: 5, type: 'gem_crate' },
      { x: 139, h: 6, type: 'gem_free' },
    ],
    baddies: [
      { x: 15, who: 'bad_spy' }, { x: 36, who: 'bad_dragon' }, { x: 54, who: 'bad_spy' }, { x: 60, who: 'bad_dragon' },
      { x: 78, who: 'bad_dragon', h: 2.6 }, { x: 86, who: 'bad_spy' }, { x: 101, who: 'bad_dragon' },
      { x: 126, who: 'bad_spy' }, { x: 152, who: 'bad_dragon' }, { x: 181, who: 'bad_spy' }, { x: 207, who: 'bad_spy' },
      { x: 225, who: 'bad_dragon', h: 2.6 },
    ],
  },
  {
    // 9: volcano, third boss (stomps rocks loose; the shadows show where).
    length: 133,
    castle: 121,
    baddieSpeed: 54,
    look: {
      sky: 0xf2a07a, clouds: 0xd98a7c, hills: 0xb0636e, far: 'peaks_far', near: 'hills_near', ground: 'rock', pit: 'lava',
    },
    gaps: [[19, 2], [33, 3], [46, 3], [52, 2], [70, 3]],
    steps: [{ x: 26, w: 2, h: 1 }, { x: 28, w: 2, h: 2 }, { x: 60, w: 2, h: 2 }],
    ledges: [{ x: 38, w: 5, h: 2 }, { x: 77, w: 7, h: 5 }],
    ladders: [],
    bouncers: [[76]],
    rings: [[34, 4], [47, 4], [63, 5], [71, 4]],
    boxes: [
      { x: 10, h: 3, gives: 'power' }, { x: 55, h: 3, gives: 'power' }, { x: 85, h: 3, gives: 'power' },
      { x: 97, h: 3, gives: 'power', refills: true },
    ],
    coins: [
      [5, 0, 3], [19, 2, 2], [28, 2, 2], [33, 2, 3], [38, 2, 5], [46, 2, 3], [52, 2, 2], [60, 2, 2],
      [70, 2, 3], [78, 5, 3], [114, 0, 4],
    ],
    gems: [
      { x: 40, h: 4, type: 'gem_free' }, { x: 82, h: 5, type: 'gem_crate' }, { x: 64, h: 6, type: 'gem_free' },
    ],
    baddies: [
      { x: 15, who: 'bad_spy' }, { x: 23, who: 'bad_dragon' }, { x: 41, who: 'bad_spy' }, { x: 64, who: 'bad_dragon' },
      { x: 80, who: 'bad_spy' },
    ],
    arena: [89, 20],
    boss: { who: 'boss_volcano', health: 5, speed: 65, attack: 'rocks' },
  },
];
