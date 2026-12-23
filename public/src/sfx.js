// Small synthesized sounds, so there are no audio files to load.
let ctx = null;

// iPad Safari only allows sound after a tap.
const unlock = () => {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== 'running') ctx.resume();
  } catch (e) { /* no audio */ }
};
['touchend', 'mousedown', 'keydown'].forEach((e) => window.addEventListener(e, unlock));

function tone(from, to, dur, type = 'square', delay = 0, vol = 0.06) {
  if (!ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur);
}

export const sfx = {
  jump: () => tone(280, 620, 0.16),
  coin: () => { tone(988, 988, 0.07); tone(1319, 1319, 0.18, 'square', 0.07); },
  gem: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, 0.12, 'triangle', i * 0.08, 0.12)),
  power: () => [392, 523, 659, 784].forEach((f, i) => tone(f, f, 0.1, 'square', i * 0.07)),
  shoot: () => tone(700, 220, 0.14, 'sawtooth', 0, 0.05),
  roll: () => tone(180, 420, 0.3, 'sawtooth', 0, 0.05),
  bounce: () => tone(220, 1100, 0.3),
  bubble: () => tone(420, 900, 0.18, 'sine', 0, 0.12),
  hook: () => tone(900, 380, 0.12, 'triangle', 0, 0.1),
  jet: () => tone(130, 90, 0.09, 'sawtooth', 0, 0.04),
  cloak: () => [880, 660, 494].forEach((f, i) => tone(f, f * 0.9, 0.14, 'sine', i * 0.08, 0.1)),
  zap: () => { tone(1500, 200, 0.12, 'sawtooth', 0, 0.06); tone(900, 1700, 0.08, 'square', 0.08, 0.04); },
  whoosh: () => tone(260, 720, 0.3, 'sine', 0, 0.1),
  stomp: () => tone(120, 45, 0.35, 'triangle', 0, 0.22),
  flap: () => tone(240, 330, 0.08, 'triangle', 0, 0.08),
  freeze: () => { tone(1400, 1900, 0.12, 'triangle', 0, 0.1); tone(1900, 2300, 0.14, 'triangle', 0.08, 0.08); },
  bonk: () => tone(320, 110, 0.18, 'triangle', 0, 0.16),
  bump: () => tone(180, 140, 0.08),
  hurt: () => tone(420, 160, 0.3, 'triangle', 0, 0.14),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, 0.16, 'square', i * 0.13)),
};
