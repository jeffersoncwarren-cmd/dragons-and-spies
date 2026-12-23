import { bosses } from '../bosses.js';
import { CHARACTERS } from '../characters.js';
import { LEVELS } from '../levels.js';
import { powers } from '../powers.js';
import { sfx } from '../sfx.js';
import { ART, GROUND_Y, T, TALL, WORLD_H } from '../sizes.js';
import { progress } from '../storage.js';
import { FONT } from '../ui.js';

const RUN = 230;
const JUMP = 640;
const CLIMB = 150;
const COYOTE_MS = 110; // can still jump just after walking off an edge
const BUFFER_MS = 130; // a jump pressed just before landing still counts
const ROLL_SPEED = 430;
const BOUNCE = 900; // off a bouncy mushroom: about 5.5 tiles up
const PLAYER = { w: 28, h: 58, low: 26 }; // body; low = ducking or rolling

export class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  init({ character, level }) {
    this.key = character;
    this.levelNumber = level;
    this.level = LEVELS[level - 1];
    this.character = CHARACTERS[character];
    this.state = 'play'; // play | oops | won
    this.score = { coins: 0, gems: 0, powered: false };
    this.climbing = null;
    this.ducking = false;
    this.safeUntil = 0;
    this.lastGrounded = 0;
    this.jumpAskedAt = -9999;
    this.nextPowerAt = 0;
    this.rollUntil = 0;
    this.cloakUntil = 0;
    this.fuel = 0; // flying and jetpack time left
    this.rope = null;
    this.zip = null;
    this.lastRing = null;
    this.gemsFound = [];
    this.boss = null;
    this.facing = 1;
    this.elapsed = 0;
  }

  create() {
    const width = this.level.length * T;
    // Open bottom so characters can fall through holes.
    this.physics.world.setBounds(0, -400, width, WORLD_H + 1200);

    this.addBackground(width);
    this.solids = this.physics.add.staticGroup();
    this.ledges = this.physics.add.staticGroup();
    this.boxes = this.physics.add.staticGroup();
    this.coins = this.physics.add.staticGroup();
    this.gems = this.physics.add.staticGroup();
    this.baddies = this.physics.add.group();
    this.items = this.physics.add.group();
    this.dangers = this.physics.add.group({ allowGravity: false });
    this.bouncers = this.physics.add.staticGroup();
    this.shots = this.physics.add.group();
    this.addTerrain(width);
    this.addThings();
    if (this.level.boss) this.addBoss();
    this.addPlayer();
    this.addCollisions();
    this.events.on('postupdate', this.drawEveryone, this);
    this.events.once('shutdown', () => this.events.off('postupdate', this.drawEveryone, this));

    this.scene.launch('Controls', { character: this.key, gemsInLevel: this.level.gems.length });
    this.controls = this.scene.get('Controls');

    this.cameras.main.setBounds(0, 0, width, WORLD_H).startFollow(this.player, true, 0.15, 1);
    this.fitCamera();
    this.scale.on('resize', this.fitCamera, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.fitCamera, this));
  }

  fitCamera() {
    this.cameras.main.setZoom(this.scale.height / WORLD_H);
  }

  // ---------- building the level ----------

  addBackground(width) {
    const { look } = this.level;
    this.cameras.main.setBackgroundColor(look.sky);
    const strip = (key, h, bottom, factor) => this.add
      .tileSprite(-2000, bottom - h, width + 4000, h, key)
      .setOrigin(0).setTileScale(ART).setScrollFactor(factor, 1);
    for (let i = 0; i < 40 && look.clouds !== false; i++) {
      this.add.image(-600 + i * 330, 60 + ((i * 97) % 150), 'cloud')
        .setScale(ART * (0.8 + (i % 3) * 0.25)).setScrollFactor(0.2, 1).setTint(look.clouds ?? 0xffffff);
    }
    strip(look.far ?? 'hills_far', 260, GROUND_Y + 20, 0.3).setTint(look.hills ?? 0xffffff);
    strip(look.near ?? 'hills_near', 200, GROUND_Y + 20, 0.55).setTint(look.hills ?? 0xffffff);
    if (look.roof) this.add.tileSprite(0, 0, width, 60, look.roof).setOrigin(0).setTileScale(ART);
    this.add.image(this.level.castle * T, GROUND_Y + 4, 'castle').setOrigin(0.5, 1).setScale(ART * 1.35);
  }

  // A static block with a repeating picture. x, y = top left.
  block(group, texture, x, y, w, h) {
    const art = this.add.tileSprite(x, y, w, h, texture).setOrigin(0).setTileScale(ART);
    group.add(art);
    art.body.setSize(w, h).reset(x, y);
    art.body.position.set(x, y);
    art.body.updateCenter();
    this.physics.world.staticTree.remove(art.body);
    this.physics.world.staticTree.insert(art.body);
    return art;
  }

  addTerrain(width) {
    const { look } = this.level;
    const ground = look.ground ?? 'ground';
    const tint = look.groundTint ?? 0xffffff;
    let start = 0;
    for (const [gx, gw] of [...this.level.gaps, [this.level.length, 0]]) {
      const x = start * T;
      const w = (gx - start) * T;
      this.block(this.solids, `${ground}_top`, x, GROUND_Y, w, T).setTint(tint);
      this.add.tileSprite(x, GROUND_Y + T, w, 2 * T, `${ground}_fill`).setOrigin(0).setTileScale(ART).setTint(tint);
      if (look.pit && gw) this.add.tileSprite(gx * T, GROUND_Y + 1.4 * T, gw * T, 1.6 * T, look.pit).setOrigin(0).setTileScale(ART);
      start = gx + gw;
    }
    for (const s of this.level.steps) {
      this.block(this.solids, 'step', s.x * T, GROUND_Y - s.h * T, s.w * T, s.h * T);
    }
    for (const l of this.level.ledges) {
      const { body } = this.block(this.ledges, 'ledge', l.x * T, GROUND_Y - l.h * T, l.w * T, 20);
      body.checkCollision.down = body.checkCollision.left = body.checkCollision.right = false;
    }
    this.ladders = this.level.ladders.map((l) => {
      const top = GROUND_Y - l.h * T;
      this.add.tileSprite(l.x * T, top, T, l.h * T, 'ladder').setOrigin(0).setTileScale(ART);
      return { x: (l.x + 0.5) * T, top, bottom: GROUND_Y };
    });
    // Walls at both ends of the world
    this.block(this.solids, 'step', -T, -400, T, WORLD_H + 400).setVisible(false);
    this.block(this.solids, 'step', width, -400, T, WORLD_H + 400).setVisible(false);
  }

  addThings() {
    const put = (group, key, x, h) => group.create((x + 0.5) * T, GROUND_Y - (h + 0.5) * T, key)
      .setScale(ART).refreshBody();
    for (const b of this.level.boxes) {
      const box = put(this.boxes, 'box', b.x, b.h);
      box.gives = b.gives;
      box.refills = b.refills;
    }
    for (const [x, h, n] of this.level.coins) {
      for (let i = 0; i < n; i++) put(this.coins, 'coin', x + i, h);
    }
    const had = progress.gems(this.levelNumber);
    this.level.gems.forEach((g, i) => {
      const gem = put(this.gems, g.type, g.x, g.h);
      gem.number = i;
      if (had.includes(i)) gem.setAlpha(0.55); // found on an earlier try
      gem.locked = g.type !== 'gem_free' && g.type;
    });
    for (const b of this.level.baddies) this.addBaddie(b);
    for (const [x, h = 0] of this.level.bouncers ?? []) {
      put(this.bouncers, 'bouncer', x, h).setOrigin(0.5).body.setSize(56, 30).setOffset(-4, 18);
    }
    this.icicles = (this.level.icicles ?? []).map((x) => {
      const i = this.danger((x + 0.5) * T, 56, 'icicle', Infinity).setOrigin(0.5, 0);
      i.body.setSize(50, 130).setOffset(23, 10);
      return i;
    });
    // Gold rings, drawn only for someone who can use them
    this.rings = this.character.power !== 'hook' ? [] : (this.level.rings ?? []).map(([x, h]) => {
      const r = { x: (x + 0.5) * T, y: GROUND_Y - (h + 0.5) * T, isRing: true };
      this.add.image(r.x, r.y, 'ring').setScale(ART);
      return r;
    });
  }

  // An invisible body with a picture (`art`) that follows it; see drawEveryone.
  addBody(group, x, y, w, h, texture, tall) {
    const s = group.create(x, y, 'star').setVisible(false);
    s.full = h;
    this.setBody(s, w, h);
    s.tall = tall;
    s.art = this.add.image(x, y, texture);
    s.once('destroy', () => [s.art, s.ice, s.bubble].forEach((o) => o?.destroy()));
    return s;
  }

  // Shorter bodies keep their feet where they were.
  setBody(s, w, h) {
    s.body.setSize(w, h, false);
    s.body.setOffset((s.width - w) / 2, s.height / 2 + s.full / 2 - h);
  }

  addBaddie({ x, who, h }) {
    const flying = h !== undefined;
    const b = this.addBody(this.baddies, (x + 0.5) * T, GROUND_Y - (flying ? h * T : 27), 34, 50, who, TALL.baddie);
    b.who = who;
    b.flying = flying;
    b.body.setAllowGravity(!flying);
    b.homeY = b.y;
    [b.minX, b.maxX] = flying ? [b.x - 100, b.x + 100] : this.patrolRange(x);
    b.setVelocityX(-this.level.baddieSpeed);
  }

  // Up to 2.5 tiles each way, stopping short of holes and steps.
  patrolRange(x) {
    const blocked = (t) => this.level.gaps.some(([g, w]) => t >= g && t < g + w)
      || this.level.steps.some((s) => t >= s.x && t < s.x + s.w);
    let lo = x;
    let hi = x;
    while (x - lo < 2 && !blocked(lo - 1)) lo--;
    while (hi - x < 2 && !blocked(hi + 1)) hi++;
    return [(lo + 0.5) * T, (hi + 0.5) * T];
  }

  addPlayer() {
    this.ropeArt = this.add.graphics().setDepth(4);
    this.hookArt = this.add.image(0, 0, 'hook').setScale(ART).setDepth(4).setVisible(false);
    this.player = this.addBody(this.physics.add.group(), 4.2 * T, GROUND_Y - 40, PLAYER.w, PLAYER.h, this.key, TALL.small);
    this.player.body.setMaxVelocityY(950);
    this.player.art.setDepth(5);
  }

  addCollisions() {
    const { physics: { add }, player } = this;
    const playing = () => this.state === 'play';
    add.collider(player, this.solids, null, () => this.state !== 'oops');
    add.overlap(player, this.bouncers, (p, m) => this.bounce(m), (p) => playing() && p.body.velocity.y > 60);
    add.collider(player, this.ledges, null, () => this.state !== 'oops' && !this.climbing && !this.zip);
    add.collider(player, this.boxes, (p, box) => {
      if (p.body.touching.up && box.body.touching.down) this.bumpBox(box);
    }, () => playing() && !this.climbing && !this.zip);
    add.overlap(player, this.coins, (p, c) => { c.destroy(); this.getCoins(1); }, playing);
    // Locked gems are solid; open ones are collected.
    add.collider(player, this.gems, (p, g) => {
      if (this.rolling()) this.tryOpen(g);
    }, (p, g) => playing() && !!g.locked);
    add.overlap(player, this.gems, (p, g) => this.getGem(g), (p, g) => playing() && !g.locked);
    add.overlap(player, this.items, (p, item) => this.getPower(item), playing);
    add.overlap(player, this.baddies, (p, b) => this.meetBaddie(b), (p, b) => playing() && !b.beaten);
    add.overlap(player, this.dangers, (p, d) => { this.endDanger(d); this.hurt(); }, playing);
    add.overlap(this.shots, this.dangers, (shot, d) => { this.endShot(shot); this.endDanger(d); });

    const standing = (b) => !b.beaten && !b.flying;
    add.collider(this.baddies, this.solids, null, standing);
    add.collider(this.items, this.solids);
    add.collider(this.items, this.ledges);
    add.collider(this.items, this.boxes);

    const land = (shot) => this.shotLands(shot);
    add.collider(this.shots, this.solids, land);
    add.collider(this.shots, this.ledges, land);
    add.collider(this.shots, this.boxes, land);
    add.overlap(this.shots, this.gems, (shot, gem) => { this.endShot(shot); this.tryOpen(gem); }, (shot, gem) => !!gem.locked);
    add.overlap(this.shots, this.baddies, (shot, b) => this.shotHits(shot, b), (shot, b) => !b.beaten);
  }

  // ---------- playing ----------

  update(time, delta) {
    this.moveBaddies(time);
    if (this.boss) this.moveBoss(time);
    this.moveDangers(time);
    this.stopItems();
    if (this.state === 'play') {
      this.elapsed += delta;
      this.movePlayer(time, delta);
      this.usePower(time, delta);
      if (this.player.y > WORLD_H + 40) this.oops(false);
      if (this.player.x > this.level.castle * T && this.player.body.blocked.down && !this.rolling()) this.win();
    }
    for (const s of this.shots.getChildren().slice()) {
      if (time > s.endAt || s.y > WORLD_H + 60) s.destroy();
    }
  }

  movePlayer(time, delta) {
    const { pad } = this.controls;
    if (!pad) return;
    const { player } = this;
    const { body } = player;
    const grounded = body.blocked.down || body.touching.down;
    if (grounded) this.lastGrounded = time;
    if (pad.jumpTap) this.jumpAskedAt = time;
    pad.jumpTap = false;
    if (this.zip) { this.moveZip(time); return; }

    // Ladders
    const feet = body.bottom;
    const ladder = this.ladders.find((l) => Math.abs(player.x - l.x) < 26 && feet > l.top - 6 && body.top < l.bottom);
    if (!this.climbing && ladder) {
      const goUp = pad.up && feet > ladder.top + 6;
      const goDown = pad.down && grounded && feet < ladder.top + 6;
      if (goUp || goDown) {
        this.climbing = ladder;
        body.setAllowGravity(false);
        player.x = ladder.x;
      }
    }
    if (this.climbing) {
      const l = this.climbing;
      const wantsJump = time - this.jumpAskedAt < BUFFER_MS;
      player.setVelocity(0, (pad.down ? CLIMB : 0) - (pad.up ? CLIMB : 0));
      const atTop = pad.up && feet <= l.top + 2;
      const atBottom = pad.down && grounded && feet >= l.bottom - 4;
      if (atTop) {
        player.y -= feet - l.top;
        player.setVelocityY(0);
      }
      if (atTop || atBottom || wantsJump || !ladder) {
        this.climbing = null;
        body.setAllowGravity(true);
        if (wantsJump) this.lastGrounded = time;
      } else return;
    }

    // Duck (a roll is just as low)
    const rolling = this.rolling();
    const duck = rolling || (pad.down && grounded);
    if (duck !== this.ducking) {
      this.ducking = duck;
      this.setBody(player, PLAYER.w, duck ? PLAYER.low : PLAYER.h);
    }

    if (rolling) {
      player.setVelocityX(this.facing * ROLL_SPEED);
      return;
    }

    // Run
    const want = duck ? 0 : ((pad.right ? 1 : 0) - (pad.left ? 1 : 0)) * RUN;
    const change = (want === 0 ? 1500 : 1300) * (delta / 1000);
    const vx = body.velocity.x;
    player.setVelocityX(vx < want ? Math.min(vx + change, want) : Math.max(vx - change, want));
    if (want !== 0) this.facing = Math.sign(want);

    // Jump: hold for higher, tap for a hop
    if (time - this.jumpAskedAt < BUFFER_MS && time - this.lastGrounded < COYOTE_MS) {
      player.setVelocityY(-JUMP);
      this.jumpAskedAt = this.lastGrounded = -9999;
      this.jumping = true;
      sfx.jump();
    }
    if (this.jumping && !pad.jump && body.velocity.y < -260) player.setVelocityY(-260);
    if (body.velocity.y >= 0) this.jumping = false;
  }

  bounce(mushroom) {
    if (this.player.body.bottom > mushroom.body.center.y + 12) return;
    this.player.setVelocityY(-BOUNCE);
    this.jumping = false; // full height without holding jump
    this.tweens.add({ targets: mushroom, scaleY: ART * 0.6, duration: 90, yoyo: true });
    sfx.bounce();
  }

  // ---------- pictures ----------

  // One picture per character, so walking, jumping and the rest are done by
  // tilting, squashing and bobbing it. Runs after the bodies have moved.
  drawEveryone(time) {
    this.drawPlayer(time);
    for (const b of this.baddies.getChildren()) this.drawBaddie(b, time);
    this.drawRope(time);
  }

  // lift = px off the ground; sx, sy = stretch; middle = spin around the middle
  place(s, { tall = s.tall, left = false, lift = 0, tilt = 0, sx = 1, sy = 1, middle = false }) {
    const scale = tall / s.art.height;
    s.art.setOrigin(0.5, middle ? 0.5 : 1)
      .setPosition(s.x, s.body.bottom - lift - (middle ? tall / 2 : 0))
      .setScale(scale * sx, scale * sy).setAngle(tilt).setFlipX(left);
  }

  drawPlayer(time) {
    const { player, facing } = this;
    const { body } = player;
    const { powered } = this.score;
    // Bigger with a power, like the old mushroom
    const want = powered ? TALL.powered : TALL.small;
    player.tall += (want - player.tall) * 0.2;
    const look = { left: facing < 0 };
    const step = Math.sin(time / 65);
    const grounded = body.blocked.down || body.touching.down;
    if (this.state === 'oops') Object.assign(look, { middle: true, tilt: player.angle });
    else if (this.rolling()) Object.assign(look, { middle: true, tilt: time * 1.1 * facing, tall: player.tall * 0.72 });
    else if (this.climbing) look.tilt = body.velocity.y ? Math.sin(time / 90) * 9 : 0;
    else if (this.flying) Object.assign(look, { tilt: 8 * facing, sx: 1 + step * 0.07, sy: 1 - step * 0.05 });
    else if (!grounded) Object.assign(look, body.velocity.y < 0 ? { tilt: -7 * facing, sx: 0.95, sy: 1.05 } : { tilt: 5 * facing });
    else if (this.ducking) Object.assign(look, { sx: 1.12, sy: 0.6 });
    else if (Math.abs(body.velocity.x) > 20) Object.assign(look, { lift: Math.abs(step) * 6, tilt: 4 * facing + step * 4 });
    else look.sy = 1 + Math.sin(time / 300) * 0.015;
    this.place(player, look);
    const blink = time < this.safeUntil && Math.floor(time / 90) % 2;
    // Nearly gone while hidden, then flickers just before it wears off
    const left = this.cloakUntil - time;
    const cloaked = left > 0 && (left > 1000 || Math.floor(time / 120) % 2);
    player.art.setAlpha(blink || cloaked ? 0.35 : 1);
    if (powered && this.state === 'play' && time > (this.nextTwinkleAt || 0)) {
      this.nextTwinkleAt = time + 380;
      const s = this.add.image(player.x + Phaser.Math.Between(-26, 26), body.bottom - Phaser.Math.Between(10, player.tall), 'star').setScale(ART * 0.6).setDepth(6);
      this.tweens.add({ targets: s, y: s.y - 24, alpha: 0, duration: 500, onComplete: () => s.destroy() });
    }
  }

  drawBaddie(b, time) {
    const { velocity } = b.body;
    const left = b.isBoss ? b.dir < 0 : b.ice || !velocity.x ? b.art.flipX : velocity.x < 0;
    const step = Math.sin(time / (b.step ?? 95) + b.minX);
    if (b.bubble) {
      b.bubble.setPosition(b.x, b.y).setAngle(step * 6);
      this.place(b, { left, middle: true, tilt: step * 14, tall: b.tall * 0.85 });
    } else if (b.beaten) this.place(b, { left, middle: true, tilt: b.angle });
    else if (b.ice) this.place(b, { left });
    else if (b.flying) this.place(b, { left, tilt: step * 5, sy: 1 + step * 0.05 });
    else if (b.isBoss && b.swell) this.place(b, { left, sx: 1 + b.swell * 0.14, sy: 1 + b.swell * 0.05 });
    else if (Math.abs(velocity.x) > 5) this.place(b, { left, lift: Math.abs(step) * 4, tilt: step * 5 });
    else this.place(b, { left });
  }

  // ---------- boxes and prizes ----------

  bumpBox(box) {
    if (box.used) return;
    box.used = true;
    box.setTexture('box_used');
    this.tweens.add({ targets: box, y: box.y - 10, duration: 80, yoyo: true });
    if (box.gives === 'power' && !this.score.powered) {
      const item = this.items.create(box.x, box.y - 44, this.character.item).setScale(ART);
      item.setVelocity(95, -200);
      item.boxY = box.y;
      sfx.bump();
    } else {
      for (let i = 0; i < 3; i++) {
        const c = this.add.image(box.x + (i - 1) * 26, box.y - 30, 'coin').setScale(ART);
        this.tweens.add({ targets: c, y: c.y - 60, alpha: 0, delay: i * 80, duration: 450, onComplete: () => c.destroy() });
      }
      this.getCoins(3);
    }
    if (box.refills) {
      this.time.delayedCall(6000, () => {
        box.used = false;
        box.setTexture('box');
      });
    }
  }

  // Power-ups slide off the box, then fly to a player close by (so running
  // past one still counts). Otherwise they land and wait.
  stopItems() {
    const { player } = this;
    for (const i of this.items.getChildren()) {
      i.setAngle(Math.sin(this.time.now / 160) * 8);
      if (i.y <= i.boxY) continue;
      const dx = player.x - i.x;
      const dy = player.y - i.y;
      const near = this.state === 'play' && Math.hypot(dx, dy) < 4 * T;
      i.body.setAllowGravity(!near);
      if (near) {
        const v = 440 / Math.max(1, Math.hypot(dx, dy));
        i.setVelocity(dx * v, dy * v);
      } else if (i.body.blocked.down) i.setVelocityX(0);
    }
  }

  getCoins(n) {
    this.score.coins += n;
    this.controls.showScore(this.score);
    sfx.coin();
  }

  getGem(gem) {
    this.sparkle(gem.x, gem.y, 8);
    this.gemsFound.push(gem.number);
    gem.destroy();
    this.score.gems += 1;
    this.controls.showScore(this.score);
    sfx.gem();
  }

  getPower(item) {
    this.sparkle(item.x, item.y, 8);
    item.destroy();
    this.score.powered = true;
    this.controls.showScore(this.score);
    sfx.power();
  }

  // ---------- bad team ----------

  moveBaddies(time) {
    for (const b of this.baddies.getChildren().slice()) {
      if (b.beaten) {
        if (b.y > WORLD_H + 80 || b.y < -80) b.destroy();
        continue;
      }
      if (b.isBoss) continue;
      if (b.ice) {
        if (time < b.frozenUntil) continue;
        this.thaw(b);
      }
      const speed = this.level.baddieSpeed;
      if (b.x < b.minX || b.body.blocked.left) b.setVelocityX(speed);
      if (b.x > b.maxX || b.body.blocked.right) b.setVelocityX(-speed);
      if (b.flying) b.y = b.homeY + Math.sin(time / 450) * 10;
    }
  }

  meetBaddie(b) {
    const { body } = this.player;
    const { pad } = this.controls;
    // Landing anywhere on the top half counts as a head jump.
    if (body.velocity.y > 40 && body.bottom < b.body.center.y + 6) {
      this.player.setVelocityY(pad.jump || b.isBoss ? -600 : -380);
      this.jumping = false;
      if (b.isBoss) this.hitBoss();
      else this.tumble(b, this.facing);
      return;
    }
    if (this.hidden()) return;
    if (b.isBoss) {
      if (this.time.now < b.okUntil) return;
      if (this.rolling()) {
        this.rollUntil = 0;
        this.player.setVelocity(-this.facing * 260, -420);
        this.hitBoss();
        return;
      }
    } else if (b.ice || this.rolling()) {
      this.tumble(b, this.facing);
      return;
    }
    this.hurt();
  }

  // Touched something bad: lose the power, or start over without one.
  hurt() {
    if (this.time.now < this.safeUntil || this.state !== 'play') return;
    if (!this.score.powered) {
      this.oops(true);
      return;
    }
    this.score.powered = false;
    this.stopPower();
    this.controls.showScore(this.score);
    this.safeUntil = this.time.now + 1600;
    sfx.hurt();
  }

  // Beaten: spin and fall off the bottom of the screen.
  tumble(b, dir) {
    b.beaten = true;
    b.ice?.destroy();
    b.ice = null;
    b.art.setDepth(6);
    b.body.setAllowGravity(true);
    b.setVelocity(dir * 110, -420);
    b.setAngularVelocity(dir * 420);
    this.sparkle(b.x, b.y);
    sfx.bonk();
  }

  // ---------- endings ----------

  oops(tumble) {
    if (this.state !== 'play') return;
    this.state = 'oops';
    this.climbing = null;
    this.stopPower();
    this.player.body.setAllowGravity(true);
    if (tumble) {
      this.player.setVelocity(-this.facing * 90, -460).setAngularVelocity(-this.facing * 300);
      this.player.art.setDepth(7);
    }
    this.cameras.main.stopFollow();
    sfx.hurt();
    this.banner('Oops! Try again!');
    this.time.delayedCall(1500, () => this.scene.restart({ character: this.key, level: this.levelNumber }));
  }

  win() {
    this.state = 'won';
    this.stopPower();
    this.player.setVelocity(0, 0);
    sfx.win();
    this.time.addEvent({
      delay: 160, repeat: 14,
      callback: () => this.sparkle(this.player.x + Phaser.Math.Between(-160, 160), Phaser.Math.Between(120, 400), 6),
    });
    const firstTime = !progress.isCleared(this.levelNumber);
    progress.clear(this.levelNumber);
    this.gemsFound.forEach((i) => progress.addGem(this.levelNumber, i));
    this.banner('You did it!');
    this.time.delayedCall(1800, () => {
      this.scene.stop('Controls');
      this.scene.launch('Results', {
        character: this.key, level: this.levelNumber, firstTime,
        coins: this.score.coins, seconds: Math.round(this.elapsed / 1000),
      });
    });
  }

  banner(message) {
    const cam = this.cameras.main;
    const t = this.add.text(cam.midPoint.x, 190, message, {
      fontFamily: FONT, fontSize: '60px', fontStyle: 'bold', color: '#ffffff', align: 'center', resolution: 2,
    }).setOrigin(0.5).setStroke('#2b2440', 12).setDepth(20).setScale(0.2);
    this.tweens.add({ targets: t, scale: 1, duration: 260, ease: 'Back.Out' });
  }

  sparkle(x, y, n = 5) {
    for (let i = 0; i < n; i++) {
      const s = this.add.image(x, y, 'star').setScale(ART).setDepth(8);
      const a = (i / n) * Math.PI * 2;
      this.tweens.add({
        targets: s, x: x + Math.cos(a) * 46, y: y + Math.sin(a) * 46, alpha: 0, angle: 180,
        duration: 420, onComplete: () => s.destroy(),
      });
    }
  }
}

Object.assign(GameScene.prototype, powers, bosses);
