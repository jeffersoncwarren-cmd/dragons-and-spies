// Draws the stand-in art as PNGs in public/assets. Real art replaces these
// files one for one (same names, facing right), so no game code changes.
import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public/assets');
const SCALE = 3;

const save = (name, w, h, body) =>
  sharp(Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w * SCALE}" height="${h * SCALE}" viewBox="0 0 ${w} ${h}">${body}</svg>`,
  )).png().toFile(path.join(OUT, `${name}.png`));

// Leg offsets per pose: [back leg x, front leg x, lift back, lift front]
const POSES = {
  idle: [0, 0, 0, 0],
  run1: [-7, 6, 0, 3],
  run2: [6, -7, 3, 0],
  jump: [-5, 5, 5, 5],
};

const OUTLINE = 'stroke="#2b2440" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';

function dragon({ body, belly, wing, horn, grumpy, puff = ['#ffb320', '#e2571e'] }, pose, powered) {
  const [bx, fx, bl, fl] = POSES[pose];
  const wingPath = pose === 'jump'
    ? 'M34 44 L12 14 L24 20 L30 10 L38 20 L48 14 L46 44 Z'
    : 'M34 46 L10 30 L22 30 L24 20 L34 28 L44 22 L46 46 Z';
  const leg = (x, lift) =>
    `<path d="M${x} 66 v${20 - lift} h12 v-4 l-3 -2 v-${14 - lift} Z" fill="${body}" ${OUTLINE}/>`;
  return `<g transform="translate(0 2)">
    <path d="M32 72 Q12 78 6 58 L0 60 L6 46 L16 54 L11 57 Q16 68 32 60 Z" fill="${body}" ${OUTLINE}/>
    ${powered ? `<path d="M7 48 Q-2 38 7 26 Q8 34 14 36 Q17 44 7 48 Z" fill="${puff[0]}" stroke="${puff[1]}" stroke-width="2"/>` : ''}
    ${leg(34 + bx, bl)}
    <path d="${wingPath}" fill="${wing}" ${OUTLINE}/>
    <ellipse cx="46" cy="58" rx="18" ry="19" fill="${body}" ${OUTLINE}/>
    <ellipse cx="53" cy="61" rx="9" ry="13" fill="${belly}"/>
    ${leg(46 + fx, fl)}
    <path d="M54 14 L48 2 L62 10 Z M66 11 L66 -1 L75 11 Z" fill="${horn}" ${OUTLINE}/>
    <path d="M46 28 Q46 10 66 10 Q80 10 82 24 L90 27 Q95 34 88 41 Q76 47 62 45 Q46 44 46 28 Z" fill="${body}" ${OUTLINE}/>
    <circle cx="69" cy="24" r="7" fill="#fff" stroke="#2b2440" stroke-width="1.5"/>
    <circle cx="71.5" cy="24.5" r="3.5" fill="#2b2440"/>
    <circle cx="87" cy="30" r="1.6" fill="#2b2440"/>
    ${grumpy
      ? '<path d="M61 14 L77 20" stroke="#2b2440" stroke-width="4" stroke-linecap="round"/><path d="M73 41 Q80 35 87 38" fill="none" stroke="#2b2440" stroke-width="2.5" stroke-linecap="round"/>'
      : '<path d="M71 36 Q79 42 88 36" fill="none" stroke="#2b2440" stroke-width="2.5" stroke-linecap="round"/>'}</g>`;
}

function spy({ coat, hat, band, skin, grumpy, gadget }, pose, powered) {
  const [bx, fx, bl, fl] = POSES[pose];
  const leg = (x, lift) =>
    `<path d="M${x} 68 h9 v${15 - lift} h4 v5 h-13 Z" fill="#33304a" ${OUTLINE}/>`;
  const arm = powered && !gadget
    ? `<path d="M50 50 L70 50 v8 H50 Z" fill="${coat}" ${OUTLINE}/>
       <path d="M68 44 h20 v9 h-11 v8 h-7 Z" fill="#35c4e8" ${OUTLINE}/><circle cx="90" cy="48.5" r="3.5" fill="#ffe14d" stroke="#2b2440" stroke-width="1.5"/>`
    : `<path d="M50 48 L60 ${pose === 'jump' ? 38 : 62} l6 3 L58 ${pose === 'jump' ? 58 : 68} Z" fill="${coat}" ${OUTLINE}/>`;
  return `
    ${leg(34 + bx, bl)}${leg(48 + fx, fl)}
    <path d="M36 42 H60 L68 76 H28 Z" fill="${coat}" ${OUTLINE}/>
    <path d="M48 44 V75 M31 60 H65" stroke="#2b2440" stroke-width="2"/>
    <rect x="44" y="57" width="8" height="6" fill="#ffd34d" stroke="#2b2440" stroke-width="1.5"/>
    <path d="M36 44 L48 52 L60 44 L56 38 H40 Z" fill="${band}" ${OUTLINE}/>
    <rect x="33" y="17" width="32" height="25" rx="11" fill="${skin}" ${OUTLINE}/>
    <path d="M44 23 H67 Q68 32 61 32 Q56 32 55 27 Q54 32 49 32 Q44 32 44 23 Z" fill="#1d1a2b"/>
    <path d="M47 25 l4 0 M59 25 l4 0" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>
    ${grumpy
      ? '<path d="M52 38 Q56 34 61 37" fill="none" stroke="#2b2440" stroke-width="2.2" stroke-linecap="round"/>'
      : '<path d="M51 35.5 Q56 39.5 61 35" fill="none" stroke="#2b2440" stroke-width="2.2" stroke-linecap="round"/>'}
    <path d="M34 17 Q35 3 48 5 Q62 2 64 17 Z" fill="${hat}" ${OUTLINE}/>
    <path d="M34 13 H64 V18 H34 Z" fill="${band}"/>
    <path d="M25 18 H74 Q74 23 68 23 H30 Q25 23 25 18 Z" fill="${hat}" ${OUTLINE}/>
    ${arm}${powered ? GEAR[gadget]?.(bx, fx, bl, fl) ?? '' : ''}`;
}

// Gear a powered-up spy wears instead of carrying a blaster
const GEAR = {
  pads: () => `<circle cx="34" cy="58" r="7" fill="#8ff0d8" ${OUTLINE}/><circle cx="62" cy="66" r="7" fill="#8ff0d8" ${OUTLINE}/>`,
  springs: (bx, fx, bl, fl) => [[34 + bx, bl], [48 + fx, fl]].map(([x, lift]) =>
    `<path d="M${x - 1} ${80 - lift} h14 l-14 4 h14 l-14 4 h14" fill="none" stroke="#ff9f43" stroke-width="3.500" stroke-linejoin="round"/>`).join(''),
};

const CAST = {
  dragon_fire: [dragon, { body: '#f0632f', belly: '#ffd98a', wing: '#ffa23e', horn: '#fff1d0' }],
  spy_blaster: [spy, { coat: '#3f7fe0', hat: '#2f5fb3', band: '#ffd34d', skin: '#f2c9a1' }],
  dragon_ice: [dragon, { body: '#5fc3ee', belly: '#eafaff', wing: '#a9e6ff', horn: '#ffffff', puff: ['#d9f6ff', '#3a9fd0'] }],
  dragon_fly: [dragon, { body: '#45b86b', belly: '#e3f7b8', wing: '#ffd34d', horn: '#fff1d0', puff: ['#fff3b0', '#d9a400'] }],
  spy_roll: [spy, { coat: '#e2459c', hat: '#a82a72', band: '#8ff0d8', skin: '#c98e66', gadget: 'pads' }],
  spy_spring: [spy, { coat: '#2fa58c', hat: '#1f7363', band: '#ff9f43', skin: '#f2c9a1', gadget: 'springs' }],
  bad_dragon: [dragon, { body: '#7a55b8', belly: '#c9b3ea', wing: '#54398a', horn: '#d9d4e6', grumpy: true }],
  bad_spy: [spy, { coat: '#6b4a9c', hat: '#372a52', band: '#c94f6d', skin: '#e2b48f', grumpy: true }],
};

const jobs = [];
for (const [key, [draw, look]] of Object.entries(CAST)) {
  for (const pose of Object.keys(POSES)) {
    jobs.push(save(`${key}_${pose}`, 96, 90, draw(look, pose, false)));
    if (!look.grumpy) jobs.push(save(`${key}_${pose}_power`, 96, 90, draw(look, pose, true)));
  }
}

const T = 48;
const gem = (x, y, c, l) =>
  `<path d="M${x} ${y - 14} L${x + 13} ${y - 3} L${x} ${y + 15} L${x - 13} ${y - 3} Z" fill="${c}" ${OUTLINE}/><path d="M${x} ${y - 14} L${x + 4} ${y - 3} L${x} ${y + 15} L${x - 5} ${y - 3} Z" fill="${l}"/>`;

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
  save('item_spring', 40, 40, '<path d="M8 5 H32 M8 35 H32 M10 11 L30 15 L10 20 L30 25 L10 29" fill="none" stroke="#a85a10" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 5 H32 M8 35 H32 M10 11 L30 15 L10 20 L30 25 L10 29" fill="none" stroke="#ff9f43" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>'),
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
