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
//             h 6 and up needs flying or spring shoes. Saved by position in the
//             list, so add new ones at the end.
//   baddies   add h to make one fly. Each walks 2 tiles either way, so keep that
//             path clear of holes and boxes: little kids need room to land.
//   arena     boss fight: [first tile, width]; the way on opens when it's beaten
//   look      sky color and tints, until each world has its own art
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
    look: { sky: 0xd9d2f5, hills: 0xc9bdf0, ground: 0xc9c4e0 },
    gaps: [[22, 2], [40, 2]],
    steps: [{ x: 30, w: 2, h: 1 }],
    ledges: [{ x: 44, w: 5, h: 2 }],
    ladders: [],
    boxes: [{ x: 10, h: 3, gives: 'power' }, { x: 63, h: 3, gives: 'power', refills: true }],
    coins: [[5, 0, 3], [22, 2, 2], [30, 1, 2], [40, 2, 2], [44, 2, 5], [76, 0, 4]],
    gems: [{ x: 27, h: 2, type: 'gem_free' }, { x: 46, h: 4, type: 'gem_free' }, { x: 79, h: 2, type: 'gem_free' }],
    baddies: [{ x: 17, who: 'bad_spy' }, { x: 34, who: 'bad_dragon' }, { x: 51, who: 'bad_spy' }],
    arena: [56, 18],
    boss: { who: 'bad_dragon', health: 4, speed: 65 },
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
];
