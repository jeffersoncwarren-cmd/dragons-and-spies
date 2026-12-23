// Boss fights. Mixed into GameScene, so `this` is the scene.
// Every boss walks back and forth, stops for a moment (the warning), uses its
// ONE power, and goes again. Four or five hits open the gate.
import { sfx } from './sfx.js';
import { ART, GROUND_Y, T, TALL } from './sizes.js';

const REST_MS = 3600; // between attacks
const WARN_MS = 700;

// Boss powers, by name. Each sends out `dangers`: things that hurt to touch.
const ATTACKS = {
  // One slow smoke puff along the ground. Jump over it.
  puff(b, time) {
    const p = this.danger(b.x + b.dir * 60, GROUND_Y - 24, 'puff', time + 3600);
    p.body.setCircle(48, 18, 12);
    p.setVelocityX(b.dir * 150);
    p.spin = b.dir * 3;
    sfx.bump();
  },

  // A hat that flies out and comes back. Duck under it or jump over it.
  hat(b, time) {
    const p = this.danger(b.x + b.dir * 50, GROUND_Y - 40, 'hat', time + 3200);
    p.body.setSize(100, 42);
    p.setVelocityX(b.dir * 250);
    p.backAt = time + 1300;
    b.busyUntil = time + 3200; // waits for its hat
    sfx.whoosh();
  },

  // A stomp: rocks fall where the shadows are. Step out of the shadow.
  rocks(b, time) {
    this.cameras.main.shake(220, 0.006);
    const near = Phaser.Math.Clamp(this.player.x, b.minX, b.maxX);
    const spots = [near, near - 4.5 * T, near + 4.5 * T].filter((x) => x > b.minX - T && x < b.maxX + T);
    spots.forEach((x) => this.dropRock(x, time, 1000));
    sfx.stomp();
  },
};

export const bosses = {
  addBoss() {
    const { boss, arena: [ax, aw] } = this.level;
    const b = this.addBody(this.baddies, (ax + aw - 4) * T, GROUND_Y - 51, 78, 100, boss.who, TALL.boss);
    b.art.setDepth(4);
    Object.assign(b, { who: boss.who, isBoss: true, health: boss.health, awake: false, okUntil: 0, busyUntil: 0, dir: -1, step: 150 });
    [b.minX, b.maxX] = [(ax + 2) * T, (ax + aw - 2) * T];
    this.boss = b;
    this.healthArt = this.add.graphics().setDepth(9);
    // Too tall to jump; opens when the boss is beaten.
    this.gate = this.block(this.solids, 'gate', (ax + aw) * T, -400, T, GROUND_Y + 400);
  },

  moveBoss(time) {
    const b = this.boss;
    const { speed, attack } = this.level.boss;
    this.drawHealth();
    if (b.beaten || this.state !== 'play') return;
    if (!b.awake) {
      if (this.player.x < (this.level.arena[0] + 1) * T) return;
      b.awake = true;
      b.nextAttackAt = time + 2500;
    }
    const hit = time < b.okUntil;
    b.art.setAlpha(hit && Math.floor(time / 90) % 2 ? 0.45 : 1);
    b.swell = 0;
    if (b.attackAt) {
      b.swell = Phaser.Math.Clamp(1 - (b.attackAt - time) / WARN_MS, 0, 1);
      if (time < b.attackAt) return;
      b.attackAt = 0;
      b.nextAttackAt = time + REST_MS;
      ATTACKS[attack].call(this, b, time);
      return;
    }
    if (time < b.busyUntil) { b.setVelocityX(0); return; }
    if (time > b.nextAttackAt && !hit) {
      b.attackAt = time + WARN_MS;
      b.dir = this.player.x < b.x ? -1 : 1;
      b.setVelocityX(0);
      return;
    }
    if (b.x < b.minX) b.dir = 1;
    if (b.x > b.maxX) b.dir = -1;
    b.setVelocityX(b.dir * speed);
  },

  drawHealth() {
    const { boss: b, healthArt: g } = this;
    g.clear();
    if (!b.awake || b.beaten) return;
    const full = this.level.boss.health;
    const w = 26;
    const y = b.body.bottom - TALL.boss - 26;
    for (let i = 0; i < full; i++) {
      const x = b.x + (i - full / 2) * w;
      g.fillStyle(i < b.health ? 0xe2459c : 0xffffff, 1).fillRoundedRect(x + 2, y, w - 4, 14, 5);
      g.lineStyle(2.5, 0x2b2440).strokeRoundedRect(x + 2, y, w - 4, 14, 5);
    }
  },

  hitBoss() {
    const b = this.boss;
    if (b.beaten || this.time.now < b.okUntil) return;
    b.health -= 1;
    b.okUntil = this.time.now + 1300; // a rest after each hit, for both sides
    this.sparkle(b.x, b.y - 30, 8);
    if (b.health > 0) { sfx.bonk(); return; }
    b.art.setAlpha(1);
    this.tumble(b, this.facing);
    for (const p of this.dangers.getChildren().slice()) this.endDanger(p);
    for (let i = 0; i < 6; i++) this.sparkle(this.gate.x + T / 2, GROUND_Y - 40 - i * 75, 6);
    this.gate.destroy();
    this.gate = null;
    sfx.gem();
  },

  // ---------- things that hurt to touch ----------

  danger(x, y, texture, endAt) {
    const p = this.dangers.create(x, y, texture).setScale(ART).setDepth(4);
    p.endAt = endAt;
    return p;
  },

  // A shadow grows on the ground, then the rock falls on it.
  dropRock(x, time, warnMs) {
    const shade = this.add.image(x, GROUND_Y + 5, 'shadow').setScale(ART * 0.3, ART * 0.5).setDepth(3);
    this.tweens.add({ targets: shade, scaleX: ART, duration: warnMs });
    const p = this.danger(x, -30, 'rock', time + 4000);
    p.body.setCircle(52, 14, 14);
    p.shade = shade;
    this.time.delayedCall(warnMs, () => p.active && p.setVelocityY(620));
  },

  moveDangers(time) {
    this.icicles = this.icicles.filter((i) => i.active);
    for (const i of this.icicles) {
      if (!i.shakeFrom && this.state === 'play' && Math.abs(this.player.x - i.x) < 2.4 * T) i.shakeFrom = time;
      if (!i.shakeFrom || i.body.velocity.y) continue;
      i.setAngle(Math.sin(time / 25) * 5);
      if (time - i.shakeFrom > 700) i.setAngle(0).setVelocityY(560);
    }
    for (const p of this.dangers.getChildren().slice()) {
      if (p.spin) p.setAngle(p.angle + p.spin);
      if (p.backAt) {
        p.setScale(ART * (0.8 + 0.2 * Math.cos(time / 60)), ART);
        if (time > p.backAt) {
          const back = Math.sign(this.boss.x - p.x);
          p.setVelocityX(back * 250);
          if (Math.abs(this.boss.x - p.x) < 40) { this.endDanger(p); continue; }
        }
      }
      const landed = p.body.velocity.y > 0 && p.body.bottom >= GROUND_Y;
      if (time > p.endAt || landed || (this.gate && p.x > this.gate.x - 10)) this.endDanger(p);
    }
  },

  endDanger(p) {
    this.sparkle(p.x, p.y, 3);
    if (p.backAt) this.boss.busyUntil = 0; // caught (or lost) his hat
    p.shade?.destroy();
    p.destroy();
  },
};
