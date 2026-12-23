// Draws the scenery, items and effects as PNGs in public/assets. The characters
// and bosses are real pictures in that folder; this script doesn't touch them.
import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public/assets');
const SCALE = 3;

const save = (name, w, h, body) =>
  sharp(Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w * SCALE}" height="${h * SCALE}" viewBox="0 0 ${w} ${h}">${body}</svg>`,
  )).png().toFile(path.join(OUT, `${name}.png`));

const OUTLINE = 'stroke="#2b2440" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';

const jobs = [];
const T = 48;
const gem = (x, y, c, l) =>
  `<path d="M${x} ${y - 14} L${x + 13} ${y - 3} L${x} ${y + 15} L${x - 13} ${y - 3} Z" fill="${c}" ${OUTLINE}/><path d="M${x} ${y - 14} L${x + 4} ${y - 3} L${x} ${y + 15} L${x - 5} ${y - 3} Z" fill="${l}"/>`;

// Lit windows: [x, y, columns, rows] per building, with some left dark
const lights = (blocks, color) => blocks.map(([x, y, cols, rows]) => Array.from({ length: cols * rows }, (_, i) =>
  ((i * 7) % 5 < 3 ? `<rect x="${x + (i % cols) * 14}" y="${y + Math.floor(i / cols) * 16}" width="7" height="9" fill="${color}"/>` : '')).join('')).join('');

jobs.push(
  // Terrain: grass top sits on the first ground row, dirt repeats below.
  save('ground_top', T, T, '<rect width="48" height="48" fill="#b9804a"/><circle cx="12" cy="32" r="3" fill="#a06b3a"/><circle cx="34" cy="38" r="4" fill="#a06b3a"/><rect width="48" height="15" fill="#5cbf4a"/><path d="M0 14 q6 9 12 0 q6 9 12 0 q6 9 12 0 q6 9 12 0 Z" fill="#5cbf4a"/><rect width="48" height="5" fill="#86dd6b"/>'),
  save('ground_fill', T, T, '<rect width="48" height="48" fill="#b9804a"/><circle cx="10" cy="12" r="4" fill="#a06b3a"/><circle cx="36" cy="22" r="3" fill="#a06b3a"/><circle cx="18" cy="38" r="3" fill="#a06b3a"/>'),
  save('step', T, T, '<rect width="48" height="48" fill="#8f96ad"/><path d="M0 0 H48 V5 H0 Z" fill="#b7bdd0"/><path d="M0 46.5 H48 M0 24 H48 M24 0 V24 M1 24 V48" stroke="#646b85" stroke-width="3"/>'),
  save('ledge', T, 20, '<rect width="48" height="20" fill="#c98b4e"/><rect width="48" height="6" fill="#e8b478"/><path d="M0 18.5 H48 M1 0 V20" stroke="#7d5229" stroke-width="3"/>'),
  save('ladder', T, T, '<path d="M10 0 V48 M38 0 V48" stroke="#7d5229" stroke-width="6"/><path d="M10 12 H38 M10 36 H38" stroke="#c98b4e" stroke-width="6"/>'),
  save('box', T, T, `<rect x="1.5" y="1.5" width="45" height="45" rx="7" fill="#ffc93c" ${OUTLINE}/><path d="M17 18 Q17 10 24.500 10 Q32 10 32 18 Q32 23 24.500 26 V30" fill="none" stroke="#8a5a00" stroke-width="5" stroke-linecap="round"/><circle cx="24.500" cy="38" r="3" fill="#8a5a00"/>`),
  save('box_used', T, T, `<rect x="1.5" y="1.5" width="45" height="45" rx="7" fill="#b59c77" ${OUTLINE}/>`),
  save('coin', 30, 30, '<circle cx="15" cy="15" r="13" fill="#ffd23f" stroke="#b77900" stroke-width="2.5"/><circle cx="15" cy="15" r="7.500" fill="none" stroke="#b77900" stroke-width="2"/>'),
  save('gem_free', T, T, gem(24, 24, '#e2459c', '#ff9fd2')),
  save('gem_ice', T, T, `${gem(24, 24, '#e2459c', '#ff9fd2')}<rect x="1.5" y="1.5" width="45" height="45" rx="6" fill="#9fe3ff" fill-opacity="0.65" stroke="#4aa9d6" stroke-width="3"/><path d="M8 18 L18 8 M8 28 L28 8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`),
  save('gem_crate', T, T, `<rect x="1.5" y="1.5" width="45" height="45" rx="3" fill="#8d6b48" ${OUTLINE}/><path d="M3 14 H45 M3 34 H45" stroke="#5e4427" stroke-width="3"/>${gem(24, 24, '#e2459c', '#ff9fd2')}<path d="M6 6 l5 6 l-3 5 M42 42 l-5 -6 l3 -5" stroke="#2b2440" stroke-width="2" fill="none"/>`),
  save('item_fire', 40, 40, '<path d="M20 2 Q34 14 34 26 Q34 38 20 38 Q6 38 6 26 Q6 18 12 13 Q13 20 17 20 Q14 10 20 2 Z" fill="#f0632f" stroke="#a33310" stroke-width="2.5"/><path d="M20 18 Q28 26 26 31 Q24 36 20 36 Q13 35 14 28 Q17 28 20 18 Z" fill="#ffd23f"/>'),
  save('item_blaster', 40, 40, `<path d="M3 11 H33 V23 H19 V34 H8 V23 H3 Z" fill="#35c4e8" ${OUTLINE}/><circle cx="35" cy="17" r="4" fill="#ffe14d" stroke="#2b2440" stroke-width="1.5"/>`),
  save('item_ice', 40, 40, '<path d="M20 3 V37 M5 11.500 L35 28.500 M35 11.500 L5 28.500" stroke="#2b7fae" stroke-width="8" stroke-linecap="round"/><path d="M20 3 V37 M5 11.500 L35 28.500 M35 11.500 L5 28.500" stroke="#bdf0ff" stroke-width="4" stroke-linecap="round"/>'),
  save('item_fly', 40, 40, `<path d="M20 32 Q2 30 3 8 Q12 10 20 22 Q28 10 37 8 Q38 30 20 32 Z" fill="#ffd34d" ${OUTLINE}/>`),
  save('item_roll', 40, 40, `<circle cx="20" cy="20" r="16" fill="#8ff0d8" ${OUTLINE}/><path d="M12 22 Q14 11 25 13 M28 18 Q26 29 15 27" fill="none" stroke="#a82a72" stroke-width="4" stroke-linecap="round"/>`),
  // Other worlds
  save('street_top', T, T, '<rect width="48" height="48" fill="#4b4f6b"/><rect width="48" height="14" fill="#8a90ad"/><rect width="48" height="4" fill="#b7bdd6"/><path d="M1 0 V14 M0 14 H48" stroke="#33364d" stroke-width="2.500"/><path d="M8 32 H30" stroke="#e8c95a" stroke-width="4"/>'),
  save('street_fill', T, T, '<rect width="48" height="48" fill="#4b4f6b"/><path d="M0 1 H48 M0 25 H48 M12 0 V24 M36 24 V48" stroke="#3b3f58" stroke-width="3"/>'),
  save('snow_top', T, T, '<rect width="48" height="48" fill="#7fa9cf"/><path d="M10 28 L18 40 L8 44 Z M34 26 L42 36 L30 40 Z" fill="#97bfe0"/><rect width="48" height="14" fill="#f4fbff"/><path d="M0 13 q8 10 16 0 q8 6 16 0 q8 10 16 0 Z" fill="#f4fbff"/>'),
  save('snow_fill', T, T, '<rect width="48" height="48" fill="#7fa9cf"/><path d="M8 8 L18 20 L6 24 Z M30 24 L42 34 L28 42 Z" fill="#97bfe0"/>'),
  save('rock_top', T, T, '<rect width="48" height="48" fill="#5d4a57"/><path d="M8 26 L20 24 L16 38 Z M30 32 L42 28 L40 42 Z" fill="#6e5967"/><rect width="48" height="12" fill="#8a7180"/><path d="M0 11 l8 7 l8 -7 l10 9 l9 -9 l7 6 l6 -6 Z" fill="#8a7180"/><rect width="48" height="4" fill="#a98fa0"/>'),
  save('rock_fill', T, T, '<rect width="48" height="48" fill="#5d4a57"/><path d="M6 8 L18 6 L14 20 Z M28 26 L42 22 L38 38 Z" fill="#6e5967"/>'),
  save('lava', T, 72, '<rect width="48" height="72" fill="#f0632f"/><path d="M0 8 q6 -10 12 0 q6 -10 12 0 q6 -10 12 0 q6 -10 12 0 V20 H0 Z" fill="#ffd23f"/><circle cx="14" cy="38" r="5" fill="#ff9f43"/><circle cx="35" cy="54" r="4" fill="#ff9f43"/>'),
  save('ice_roof', T, 60, '<path d="M0 0 H48 V34 L42 50 L36 36 L26 58 L18 38 L10 46 L4 36 L0 34 Z" fill="#6f98c4"/><path d="M0 0 H48 V24 L42 38 L36 26 L26 44 L18 28 L10 34 L4 26 L0 24 Z" fill="#8fb8de"/>'),
  save('city_far', 480, 260, `<path d="M0 260 V120 H40 V90 H90 V140 H120 V50 H140 V30 H150 V50 H170 V130 H210 V80 H270 V150 H300 V60 H350 V110 H390 V40 H440 V120 H480 V260 Z" fill="#3d4478"/>${lights([[52, 104, 2, 7], [126, 64, 3, 9], [220, 94, 4, 8], [310, 74, 3, 9], [398, 54, 3, 10]], '#8f93c9')}`),
  save('city_near', 480, 200, `<path d="M0 200 V90 H50 V60 H110 V110 H150 V40 H215 V120 H250 V80 H330 V130 H360 V30 H430 V90 H480 V200 Z" fill="#292e57"/>${lights([[60, 74, 3, 6], [160, 54, 4, 7], [262, 94, 4, 5], [370, 44, 4, 8]], '#ffd97a')}`),
  save('peaks_far', 480, 260, '<path d="M0 260 V170 L70 60 L130 150 L210 20 L300 160 L370 70 L480 170 V260 Z" fill="#b9c7e6"/><path d="M70 60 L48 95 L64 90 L74 102 L92 94 Z M210 20 L176 74 L196 66 L212 84 L228 66 L242 70 Z M370 70 L346 101 L364 96 L378 108 L398 95 Z" fill="#ffffff"/>'),
  save('peaks_near', 480, 200, '<path d="M0 200 V130 L60 60 L120 130 L190 40 L280 140 L350 70 L420 140 L480 130 V200 Z" fill="#93a5cf"/>'),

  // Powers
  save('item_bubble', 40, 40, `<circle cx="17" cy="23" r="14" fill="#c9f2ff" ${OUTLINE}/><circle cx="32" cy="9" r="6" fill="#ffc9ec" ${OUTLINE}/><circle cx="12" cy="18" r="4" fill="#fff"/>`),
  save('item_zap', 40, 40, `<path d="M23 2 L7 23 H18 L14 38 L33 15 H21 Z" fill="#ffe14d" ${OUTLINE}/>`),
  save('item_hook', 40, 40, `<path d="M20 12 V30 M20 32 Q6 32 6 20 M20 32 Q34 32 34 20" fill="none" stroke="#2b2440" stroke-width="8" stroke-linecap="round"/><path d="M20 12 V30 M20 32 Q6 32 6 20 M20 32 Q34 32 34 20" fill="none" stroke="#c9cede" stroke-width="4" stroke-linecap="round"/><circle cx="20" cy="7" r="5" fill="#ffd23f" ${OUTLINE}/>`),
  save('item_cloak', 40, 40, `<path d="M20 3 Q33 6 31 18 L36 37 Q28 33 20 37 Q12 33 4 37 L9 18 Q7 6 20 3 Z" fill="#8a7be0" ${OUTLINE}/><path d="M20 9 Q27 11 26 19 Q20 25 14 19 Q13 11 20 9 Z" fill="#2b2440"/>`),
  save('item_jet', 40, 40, `<path d="M9 28 L13 39 L17 28 Z M23 28 L27 39 L31 28 Z" fill="#ff9f43" stroke="#a85a10" stroke-width="2"/><rect x="6" y="5" width="13" height="25" rx="6" fill="#e25555" ${OUTLINE}/><rect x="21" y="5" width="13" height="25" rx="6" fill="#e25555" ${OUTLINE}/><path d="M6 17 H34" stroke="#ffd34d" stroke-width="4"/>`),
  save('shot_bubble', 34, 34, '<circle cx="17" cy="17" r="15" fill="#c9f2ff" fill-opacity="0.75" stroke="#4aa9d6" stroke-width="2.500"/><circle cx="12" cy="11" r="4" fill="#fff"/>'),
  save('bubble', 92, 92, '<circle cx="46" cy="46" r="43" fill="#c9f2ff" fill-opacity="0.4" stroke="#4aa9d6" stroke-width="3"/><path d="M18 36 Q24 18 42 14" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="66" cy="68" r="4" fill="#ffc9ec"/>'),
  save('hook', 26, 26, '<path d="M13 24 V8 M13 6 Q2 6 3 17 M13 6 Q24 6 23 17" fill="none" stroke="#2b2440" stroke-width="7" stroke-linecap="round"/><path d="M13 24 V8 M13 6 Q2 6 3 17 M13 6 Q24 6 23 17" fill="none" stroke="#c9cede" stroke-width="3.500" stroke-linecap="round"/>'),
  save('ring', 44, 44, '<circle cx="22" cy="22" r="16" fill="none" stroke="#8a5a00" stroke-width="10"/><circle cx="22" cy="22" r="16" fill="none" stroke="#ffd23f" stroke-width="6"/><path d="M10 15 Q14 9 20 8" fill="none" stroke="#fff6c9" stroke-width="3" stroke-linecap="round"/>'),

  // Things that bounce or fall
  save('bouncer', T, T, `<path d="M17 24 H31 L34 46 H14 Z" fill="#fff1d0" ${OUTLINE}/><path d="M2 28 Q2 8 24 8 Q46 8 46 28 Q24 36 2 28 Z" fill="#e2459c" ${OUTLINE}/><circle cx="15" cy="19" r="4" fill="#fff"/><circle cx="30" cy="15" r="3.500" fill="#fff"/><circle cx="37" cy="24" r="3" fill="#fff"/>`),
  save('icicle', 32, 60, '<path d="M2 2 H30 L24 26 L16 58 L8 26 Z" fill="#bdeaff" stroke="#4a86b8" stroke-width="2.500" stroke-linejoin="round"/><path d="M10 6 L14 32" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'),
  save('hat', 60, 32, `<path d="M14 22 Q14 3 30 3 Q46 3 46 22 Z" fill="#6b3fa0" ${OUTLINE}/><path d="M14 17 H46 V22 H14 Z" fill="#b4e04a"/><path d="M2 22 H58 Q57 30 48 30 H12 Q3 30 2 22 Z" fill="#6b3fa0" ${OUTLINE}/>`),
  save('rock', 44, 44, `<path d="M12 4 L32 3 L42 18 L38 36 L22 42 L6 36 L2 18 Z" fill="#6e5967" ${OUTLINE}/><path d="M12 14 L20 22 L16 32 M30 10 L28 20 L36 26" fill="none" stroke="#ff9f43" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`),
  save('shadow', 56, 12, '<ellipse cx="28" cy="6" rx="27" ry="5.500" fill="#2b2440" fill-opacity="0.55"/>'),
  save('shot_ice', 26, 26, '<circle cx="13" cy="13" r="11.500" fill="#5fc3ee"/><circle cx="13" cy="13" r="7.500" fill="#d9f6ff"/><circle cx="10" cy="10" r="3" fill="#fff"/>'),
  save('frozen', 56, 56, '<rect x="2" y="2" width="52" height="52" rx="8" fill="#9fe3ff" fill-opacity="0.6" stroke="#4aa9d6" stroke-width="3"/><path d="M9 22 L22 9 M9 34 L34 9" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'),
  save('puff', 44, 40, '<path d="M10 36 Q1 35 3 26 Q-1 14 11 13 Q15 1 27 6 Q40 5 40 18 Q45 32 33 36 Z" fill="#b9a3dc" stroke="#54398a" stroke-width="2.500"/><path d="M15 24 Q17 17 24 19 Q29 22 24 26" fill="none" stroke="#54398a" stroke-width="2.500" stroke-linecap="round"/>'),
  save('gate', T, T, '<rect width="48" height="48" fill="#6b5236"/><path d="M8 0 V48 M24 0 V48 M40 0 V48" stroke="#8d6b48" stroke-width="9"/><path d="M0 12 H48 M0 36 H48" stroke="#3a3550" stroke-width="5"/>'),
  save('shot_fire', 26, 26, '<circle cx="13" cy="13" r="11.500" fill="#f0632f"/><circle cx="13" cy="13" r="7" fill="#ffb320"/><circle cx="11" cy="11" r="3" fill="#fff3b0"/>'),
  save('shot_blaster', 34, 12, '<rect x="1" y="1" width="32" height="10" rx="5" fill="#35c4e8"/><rect x="7" y="3.500" width="22" height="5" rx="2.500" fill="#e6fbff"/>'),
  save('star', 24, 24, '<path d="M12 1 L15 9 L23 9 L17 14 L19 22 L12 17 L5 22 L7 14 L1 9 L9 9 Z" fill="#ffe14d" stroke="#b77900" stroke-width="1.5"/>'),
  save('castle', 240, 260, `
    <path d="M20 90 H220 V260 H20 Z" fill="#c9cede" ${OUTLINE}/>
    <path d="M20 90 V72 H44 V84 H64 V72 H88 V84 H108 V72 H132 V84 H152 V72 H176 V84 H196 V72 H220 V92 Z" fill="#aab1c8" ${OUTLINE}/>
    <path d="M4 110 H50 V260 H4 Z M190 110 H236 V260 H190 Z" fill="#dfe3ef" ${OUTLINE}/>
    <path d="M0 110 L27 60 L54 110 Z M186 110 L213 60 L240 110 Z" fill="#3f7fe0" ${OUTLINE}/>
    <path d="M84 260 V190 Q84 154 120 154 Q156 154 156 190 V260 Z" fill="#5e4427" ${OUTLINE}/>
    <path d="M120 72 V12" stroke="#2b2440" stroke-width="4"/><path d="M122 12 L166 25 L122 40 Z" fill="#f0632f" ${OUTLINE}/>
    <rect x="18" y="135" width="18" height="26" rx="9" fill="#2b2440"/><rect x="204" y="135" width="18" height="26" rx="9" fill="#2b2440"/>`),
  save('hills_far', 480, 260, '<path d="M0 260 V150 Q60 60 130 130 Q190 20 270 120 Q340 60 400 130 Q450 110 480 150 V260 Z" fill="#a9dcc9"/>'),
  save('hills_near', 480, 200, '<path d="M0 200 V120 Q80 20 170 110 Q250 40 330 110 Q410 60 480 120 V200 Z" fill="#7fcb8f"/>'),
  save('cloud', 140, 70, '<path d="M28 62 Q4 62 6 44 Q8 28 28 30 Q36 6 64 10 Q88 4 96 28 Q132 26 132 46 Q130 62 108 62 Z" fill="#fff" fill-opacity="0.9"/>'),
);

await Promise.all(jobs);
console.log(`${jobs.length} images written to ${OUT}`);
