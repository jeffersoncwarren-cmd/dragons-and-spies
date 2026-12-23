// What each power does. These are mixed into GameScene, so `this` is the scene.
import { sfx } from './sfx.js';
import { ART, T } from './sizes.js';

const ROLL = { ms: 480, restMs: 750 };
const FLY = { rise: 165, ms: 1700 }; // hold jump in the air; refills on landing
const JET = { rise: 320, ms: 950 }; // hold B; refills on landing
const HOOK = { reach: 7.5 * T, throwMs: 130, speed: 640, restMs: 450 };
const CLOAK = { ms: 4500, restMs: 6500 };
const ZAP = { reach: 6 * T, restMs: 900, most: 3 };
const FROZEN_MS = 6000;

export const powers = {
  usePower(time, delta) {
    const { pad } = this.controls;
    if (!pad) return;
    const tapped = pad.powerTap;
    pad.powerTap = false;
    this.flying = false;
    this.controls.resting = time < this.nextPowerAt;
    if (!this.score.powered || this.climbing) return;
    const { power } = this.character;
    if (power === 'fly') this.fly(time, delta, pad);
    else if (power === 'jet') this.jet(time, delta, pad);
    else if (tapped && time >= this.nextPowerAt) this[power](time);
  },

  // Losing the power stops whatever it was doing.
  stopPower() {
    this.rollUntil = 0;
    this.cloakUntil = 0;
    this.nextPowerAt = 0;
    this.endZip();
  },

  // Everything the player could aim at ahead, nearest first
  targets(reach, tall) {
    const { player, facing } = this;
    const ahead = (o) => {
      const dx = (o.x - player.x) * facing;
      return dx > -10 && dx < reach && Math.abs(o.y - player.y) < tall;
    };
    const locked = this.gems.getChildren().filter((g) => g.locked && g.locked === this.character.opens);
    return [...this.baddies.getChildren().filter((b) => !b.beaten), ...locked]
      .filter(ahead)
      .sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x));
  },

  // Hit one thing with a power that doesn't need to touch it
  strike(o, dir) {
    if (o.locked) this.tryOpen(o);
    else if (o.isBoss) this.hitBoss();
    else if (!o.beaten) this.tumble(o, dir);
  },

  shot(time) {
    this.nextPowerAt = time + 320;
    const { shot } = this.character;
    const s = this.shots.create(this.player.x + this.facing * 26, this.player.body.center.y - 2, shot.texture).setScale(ART).setDepth(4);
    s.dir = this.facing;
    s.endAt = time + shot.life;
    s.body.setAllowGravity(shot.gravity);
    s.setVelocity(this.facing * shot.speed, shot.gravity ? 120 : 0);
    s.setFlipX(this.facing < 0);
    if (shot.does === 'floatAway') sfx.bubble();
    else sfx.shoot();
  },

  shotLands(shot) {
    const { body } = shot;
    const { shot: kind } = this.character;
    if (body.blocked.left || body.blocked.right || body.touching.left || body.touching.right || !kind.bounce) this.endShot(shot);
    else if (body.blocked.down || body.touching.down) shot.setVelocityY(-kind.bounce);
  },

  shotHits(shot, b) {
    this.endShot(shot);
    const { does } = this.character.shot;
    if (b.isBoss) this.hitBoss();
    else if (does) this[does](b);
    else this.tumble(b, shot.dir);
  },

  endShot(shot) {
    this.sparkle(shot.x, shot.y, 3);
    shot.destroy();
  },

  // Frozen bad guys can't hurt anyone; bump into one to knock it away.
  freeze(b) {
    b.frozenUntil = this.time.now + FROZEN_MS;
    if (b.ice) return;
    b.setVelocity(0, 0);
    b.ice = this.add.image(b.x, b.body.bottom - 34, 'frozen').setScale(ART * 1.35).setDepth(6);
    sfx.freeze();
  },

  thaw(b) {
    b.ice.destroy();
    b.ice = null;
    b.setVelocityX(-this.level.baddieSpeed);
  },

  // Caught in a bubble: drifts up and off the top of the screen.
  floatAway(b) {
    b.beaten = true;
    b.bubble = this.add.image(b.x, b.y, 'bubble').setScale(ART).setDepth(6);
    b.body.setAllowGravity(false);
    b.setVelocity(0, -130);
    sfx.bubble();
  },

  roll(time) {
    this.rollUntil = time + ROLL.ms;
    this.nextPowerAt = time + ROLL.restMs;
    sfx.roll();
  },

  rolling() { return this.state === 'play' && this.time.now < this.rollUntil; },

  // Hold jump: the jump finishes as usual, then flapping takes over.
  fly(time, delta, pad) {
    const { body } = this.player;
    if (body.blocked.down || body.touching.down) { this.fuel = FLY.ms; return; }
    if (!pad.jump || this.fuel <= 0 || body.velocity.y < -FLY.rise) return;
    this.flying = true;
    this.fuel -= delta;
    this.jumping = false;
    this.player.setVelocityY(this.player.y > 50 ? -FLY.rise : 0);
    if (time > (this.nextFlapAt || 0)) {
      this.nextFlapAt = time + 220;
      sfx.flap();
    }
  },

  jet(time, delta, pad) {
    const { player } = this;
    const { body } = player;
    if (body.blocked.down || body.touching.down) this.fuel = JET.ms;
    if (!pad.power || this.fuel <= 0) return;
    this.flying = true;
    this.fuel -= delta;
    this.jumping = false;
    player.setVelocityY(player.y > 50 ? Math.max(body.velocity.y - delta * 3.2, -JET.rise) : 0);
    const below = (o) => Math.abs(o.x - player.x) < 40 && o.y > player.y && o.y - body.bottom < 90;
    [...this.baddies.getChildren().filter((b) => !b.beaten), ...this.gems.getChildren().filter((g) => g.locked === this.character.opens)]
      .filter(below).forEach((o) => this.strike(o, this.facing));
    if (time > (this.nextFlapAt || 0)) {
      this.nextFlapAt = time + 60;
      const f = this.add.image(player.x - this.facing * 14 + Phaser.Math.Between(-5, 5), body.bottom - 14, 'shot_fire').setScale(ART * 0.8).setDepth(4);
      this.tweens.add({ targets: f, y: f.y + 60, alpha: 0, scale: 0.05, duration: 260, onComplete: () => f.destroy() });
      sfx.jet();
    }
  },

  // Goes for the nearest of: a bad guy ahead, a crate, or a gold ring above.
  hook(time) {
    this.nextPowerAt = time + HOOK.restMs;
    const { player } = this;
    const far = (o) => Math.hypot(o.x - player.x, o.y - player.y);
    const rings = this.rings.filter((r) => far(r) < HOOK.reach && r.y < player.y - T
      && (r.x - player.x) * this.facing > -T && r !== this.lastRing);
    const target = [...this.targets(HOOK.reach * 0.8, 1.6 * T), ...rings].sort((a, b) => far(a) - far(b))[0];
    const end = target || { x: player.x + this.facing * 3 * T, y: player.y - T };
    this.rope = { from: time, x: end.x, y: end.y, until: time + HOOK.throwMs * 2 };
    sfx.hook();
    if (!target) return;
    this.time.delayedCall(HOOK.throwMs, () => {
      if (this.state !== 'play' || !this.score.powered) return;
      if (!target.isRing) {
        if (target.active) this.strike(target, -this.facing);
        return;
      }
      this.zip = { ring: target, until: this.time.now + 1300 };
      this.lastRing = target;
      player.body.setAllowGravity(false);
    });
  },

  // Riding the rope up to a ring. Lets go with a hop at the top.
  moveZip(time) {
    const { player, zip: { ring, until } } = this;
    const dx = ring.x - player.x;
    const dy = ring.y - player.y;
    const dist = Math.hypot(dx, dy);
    this.rope = { from: 0, x: ring.x, y: ring.y, until: time + 60 };
    this.jumpAskedAt = -9999;
    if (dist < 24 || time > until) {
      this.endZip();
      player.setVelocity(this.facing * 230, -430);
      return;
    }
    player.setVelocity((dx / dist) * HOOK.speed, (dy / dist) * HOOK.speed);
  },

  endZip() {
    if (!this.zip) return;
    this.zip = null;
    this.jumping = false;
    this.player.body.setAllowGravity(true);
    this.time.delayedCall(700, () => { this.lastRing = null; });
  },

  drawRope(time) {
    const { player, rope, ropeArt: g } = this;
    g.clear();
    this.hookArt.setVisible(!!rope && time < rope.until);
    if (!this.hookArt.visible) return;
    // Out, then (if it isn't holding a ring) back in
    const k = rope.from ? 1 - Math.abs((time - rope.from) / HOOK.throwMs - 1) : 1;
    const x = player.x + (rope.x - player.x) * k;
    const y = player.y - 8 + (rope.y - player.y + 8) * k;
    g.lineStyle(5, 0x2b2440).lineBetween(player.x, player.y - 8, x, y);
    g.lineStyle(2.5, 0xe8b478).lineBetween(player.x, player.y - 8, x, y);
    this.hookArt.setPosition(x, y).setRotation(Math.atan2(rope.y - player.y, rope.x - player.x) + Math.PI / 2);
  },

  cloak(time) {
    this.cloakUntil = time + CLOAK.ms;
    this.nextPowerAt = time + CLOAK.restMs;
    this.sparkle(this.player.x, this.player.y, 8);
    sfx.cloak();
  },

  hidden() { return this.time.now < this.cloakUntil; },

  zap(time) {
    this.nextPowerAt = time + ZAP.restMs;
    const { player, facing } = this;
    const hits = this.targets(ZAP.reach, 2.2 * T).slice(0, ZAP.most);
    const points = [{ x: player.x + facing * 24, y: player.y - 6 }, ...hits.map(({ x, y }) => ({ x, y }))];
    if (!hits.length) points.push({ x: player.x + facing * 3.5 * T, y: player.y - 6 });
    const g = this.add.graphics().setDepth(7);
    for (const [w, color] of [[9, 0xffb320], [4, 0xfffbe0]]) {
      g.lineStyle(w, color).beginPath().moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        const [a, b] = [points[i - 1], points[i]];
        for (let n = 1; n <= 5; n++) {
          g.lineTo(a.x + (b.x - a.x) * (n / 5), a.y + (b.y - a.y) * (n / 5) + (n < 5 ? (n % 2 ? -13 : 13) : 0));
        }
      }
      g.strokePath();
    }
    this.tweens.add({ targets: g, alpha: 0, delay: 90, duration: 160, onComplete: () => g.destroy() });
    hits.forEach((o) => this.strike(o, facing));
    sfx.zap();
  },

  tryOpen(gem) {
    if (gem.locked !== this.character.opens) { sfx.bump(); return; }
    gem.locked = false;
    gem.setTexture('gem_free');
    this.sparkle(gem.x, gem.y);
    sfx.power();
  },
};
