import { CHARACTERS } from '../characters.js';
import { LEVELS } from '../levels.js';
import { sfx } from '../sfx.js';
import { progress } from '../storage.js';
import { FONT } from '../ui.js';

const T = 48;
const ROWS = 13; // tiles top to bottom on screen
const GROUND_Y = 10 * T; // walking surface; 3 rows of ground below it
const WORLD_H = ROWS * T;
const ART = 1 / 3; // art is drawn at 3x
const WHO = 64 / 288; // characters: 288px art shown 64 wide

const RUN = 230;
const JUMP = 640;
const CLIMB = 150;
const COYOTE_MS = 110; // can still jump just after walking off an edge
const BUFFER_MS = 130; // a jump pressed just before landing still counts
const ROLL = { speed: 430, ms: 480, restMs: 750 };
const FLY = { rise: 165, ms: 1700 }; // hold jump in the air; refills on landing
const SPRING = 960; // about 6 tiles up
const FROZEN_MS = 6000;
const BOSS_SIZE = 2; // times a regular character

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
    this.flyLeft = 0;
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
    this.puffs = this.physics.add.group({ allowGravity: false });
    this.shots = this.physics.add.group();
    this.addTerrain(width);
    this.addThings();
    if (this.level.boss) this.addBoss();
    this.addPlayer();
    this.addCollisions();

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
    for (let i = 0; i < 40; i++) {
      this.add.image(-600 + i * 330, 60 + ((i * 97) % 150), 'cloud')
        .setScale(ART * (0.8 + (i % 3) * 0.25)).setScrollFactor(0.2, 1);
    }
    strip('hills_far', 260, GROUND_Y + 20, 0.3).setTint(look.hills ?? 0xffffff);
    strip('hills_near', 200, GROUND_Y + 20, 0.55).setTint(look.hills ?? 0xffffff);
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
    let start = 0;
    for (const [gx, gw] of [...this.level.gaps, [this.level.length, 0]]) {
      const x = start * T;
      const w = (gx - start) * T;
      const tint = this.level.look.ground ?? 0xffffff;
      this.block(this.solids, 'ground_top', x, GROUND_Y, w, T).setTint(tint);
      this.add.tileSprite(x, GROUND_Y + T, w, 2 * T, 'ground_fill').setOrigin(0).setTileScale(ART).setTint(tint);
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
  }

  addBaddie({ x, who, h }) {
    const flying = h !== undefined;
    const b = this.baddies.create((x + 0.5) * T, GROUND_Y - (flying ? h * T : 40), `${who}_idle`).setScale(WHO);
    this.setBody(b, 32, 42);
    b.who = who;
    b.flying = flying;
    b.body.setAllowGravity(!flying);
    b.homeY = b.y;
    [b.minX, b.maxX] = flying ? [b.x - 100, b.x + 100] : this.patrolRange(x);
    b.setVelocityX(-this.level.baddieSpeed);
    b.setFlipX(true);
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

  // Body size in world px, with its bottom at the feet of the art.
  setBody(sprite, w, h, scale = WHO) {
    sprite.body.setSize(w / scale, h / scale, false);
    sprite.body.setOffset((288 - w / scale) / 2, 264 - h / scale);
  }

  addBoss() {
    const { boss, arena: [ax, aw] } = this.level;
    const b = this.baddies.create((ax + aw - 4) * T, GROUND_Y - 80, `${boss.who}_idle`).setScale(WHO * BOSS_SIZE).setDepth(4);
    this.setBody(b, 66, 84, WHO * BOSS_SIZE);
    Object.assign(b, { who: boss.who, isBoss: true, health: boss.health, awake: false, okUntil: 0 });
    [b.minX, b.maxX] = [(ax + 2) * T, (ax + aw - 2) * T];
    b.setFlipX(true);
    this.boss = b;
    this.healthArt = this.add.graphics().setDepth(9);
    // Too tall to jump; opens when the boss is beaten.
    this.gate = this.block(this.solids, 'gate', (ax + aw) * T, -400, T, GROUND_Y + 400);
  }

  addPlayer() {
    this.player = this.physics.add.sprite(4.2 * T, GROUND_Y - 40, `${this.key}_idle`).setScale(WHO).setDepth(5);
    this.player.body.setMaxVelocityY(850);
    this.setBody(this.player, 28, 44);
  }

  addCollisions() {
    const { physics: { add }, player } = this;
    const playing = () => this.state === 'play';
    add.collider(player, this.solids, null, () => this.state !== 'oops');
    add.collider(player, this.ledges, null, () => this.state !== 'oops' && !this.climbing);
    add.collider(player, this.boxes, (p, box) => {
      if (p.body.touching.up && box.body.touching.down) this.bumpBox(box);
    }, () => playing() && !this.climbing);
    add.overlap(player, this.coins, (p, c) => { c.destroy(); this.getCoins(1); }, playing);
    // Locked gems are solid; open ones are collected.
    add.collider(player, this.gems, (p, g) => {
      if (this.rolling()) this.tryOpen(g);
    }, (p, g) => playing() && !!g.locked);
    add.overlap(player, this.gems, (p, g) => this.getGem(g), (p, g) => playing() && !g.locked);
    add.overlap(player, this.items, (p, item) => this.getPower(item), playing);
    add.overlap(player, this.baddies, (p, b) => this.meetBaddie(b), (p, b) => playing() && !b.beaten);
    add.overlap(player, this.puffs, (p, puff) => { this.endPuff(puff); this.hurt(); }, playing);
    add.overlap(this.shots, this.puffs, (shot, puff) => { this.endShot(shot); this.endPuff(puff); });

    const standing = (b) => !b.beaten && !b.flying;
    add.collider(this.baddies, this.solids, null, standing);
    add.collider(this.items, this.solids);
    add.collider(this.items, this.ledges);
    add.collider(this.items, this.boxes);

    const land = (shot) => this.shotLands(shot);
    add.collider(this.shots, this.solids, land);
    add.collider(this.shots, this.ledges, land);
    add.collider(this.shots, this.boxes, land);
    add.overlap(this.shots, this.gems, (shot, gem) => this.shotHitsGem(shot, gem), (shot, gem) => !!gem.locked);
    add.overlap(this.shots, this.baddies, (shot, b) => {
      this.endShot(shot);
      if (b.isBoss) this.hitBoss();
      else if (this.character.shot.freezes) this.freeze(b);
      else this.tumble(b, shot.dir);
    }, (shot, b) => !b.beaten);
  }

  // ---------- playing ----------

  update(time, delta) {
    this.moveBaddies(time);
    if (this.boss) this.moveBoss(time);
    this.stopItems();
    if (this.state === 'play') {
      this.elapsed += delta;
      this.movePlayer(time, delta);
      this.usePower(time, delta);
      if (this.player.y > WORLD_H + 40) this.oops(false);
      if (this.player.x > this.level.castle * T && this.player.body.blocked.down && !this.rolling()) this.win();
    }
    this.pose(time);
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
      this.setBody(player, 28, duck ? 26 : 44);
    }

    if (rolling) {
      player.setVelocityX(this.facing * ROLL.speed);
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

  pose(time) {
    const { player } = this;
    const { body } = player;
    let p = 'idle';
    if (this.climbing) p = body.velocity.y && Math.floor(time / 140) % 2 ? 'run1' : 'jump';
    else if (this.flying) p = Math.floor(time / 110) % 2 ? 'run1' : 'jump';
    else if (!(body.blocked.down || body.touching.down)) p = 'jump';
    else if (Math.abs(body.velocity.x) > 20) p = Math.floor(time / 110) % 2 ? 'run1' : 'run2';
    player.setTexture(`${this.key}_${p}${this.score.powered ? '_power' : ''}`);
    player.setFlipX(this.facing < 0);
    player.setAlpha(time < this.safeUntil && Math.floor(time / 90) % 2 ? 0.35 : 1);
    if (this.state !== 'oops') player.setAngle(this.rolling() ? (time * 1.1 * this.facing) % 360 : 0);
  }

  // ---------- powers ----------

  usePower(time, delta) {
    const { pad } = this.controls;
    if (!pad) return;
    const tapped = pad.powerTap;
    pad.powerTap = false;
    this.flying = false;
    if (!this.score.powered || this.climbing) return;
    const { power } = this.character;
    if (power === 'fly') this.fly(time, delta, pad);
    else if (tapped && time >= this.nextPowerAt) this[power](time);
  }

  shot(time) {
    this.nextPowerAt = time + 320;
    const { shot } = this.character;
    const s = this.shots.create(this.player.x + this.facing * 26, this.player.body.center.y - 2, shot.texture).setScale(ART).setDepth(4);
    s.dir = this.facing;
    s.endAt = time + shot.life;
    s.body.setAllowGravity(shot.gravity);
    s.setVelocity(this.facing * shot.speed, shot.gravity ? 120 : 0);
    s.setFlipX(this.facing < 0);
    sfx.shoot();
  }

  roll(time) {
    this.rollUntil = time + ROLL.ms;
    this.nextPowerAt = time + ROLL.restMs;
    sfx.roll();
  }

  rolling() { return this.state === 'play' && this.time.now < this.rollUntil; }

  spring(time) {
    if (time - this.lastGrounded > COYOTE_MS) return;
    this.lastGrounded = this.jumpAskedAt = -9999;
    this.jumping = false; // full height no matter how long B is held
    this.player.setVelocityY(-SPRING);
    this.sparkle(this.player.x, this.player.body.bottom, 6);
    sfx.spring();
  }

  // Hold jump: the jump finishes as usual, then flapping takes over.
  fly(time, delta, pad) {
    const { body } = this.player;
    if (body.blocked.down || body.touching.down) { this.flyLeft = FLY.ms; return; }
    if (!pad.jump || this.flyLeft <= 0 || body.velocity.y < -FLY.rise) return;
    this.flying = true;
    this.flyLeft -= delta;
    this.jumping = false;
    this.player.setVelocityY(this.player.y > 50 ? -FLY.rise : 0);
    if (time > (this.nextFlapAt || 0)) {
      this.nextFlapAt = time + 220;
      sfx.flap();
    }
  }

  shotLands(shot) {
    const { body } = shot;
    const { shot: kind } = this.character;
    if (body.blocked.left || body.blocked.right || body.touching.left || body.touching.right || !kind.bounce) this.endShot(shot);
    else if (body.blocked.down || body.touching.down) shot.setVelocityY(-kind.bounce);
  }

  shotHitsGem(shot, gem) {
    this.endShot(shot);
    this.tryOpen(gem);
  }

  tryOpen(gem) {
    if (gem.locked !== this.character.opens) { sfx.bump(); return; }
    gem.locked = false;
    gem.setTexture('gem_free');
    this.sparkle(gem.x, gem.y);
    sfx.power();
  }

  endShot(shot) {
    this.sparkle(shot.x, shot.y, 3);
    shot.destroy();
  }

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
        if (b.y > WORLD_H + 80) b.destroy();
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
      b.setFlipX(b.body.velocity.x < 0);
      b.setTexture(`${b.who}_${b.flying ? (Math.floor(time / 200) % 2 ? 'jump' : 'idle') : (Math.floor(time / 180) % 2 ? 'run1' : 'run2')}`);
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
    this.rollUntil = 0;
    this.controls.showScore(this.score);
    this.safeUntil = this.time.now + 1600;
    sfx.hurt();
  }

  // Frozen bad guys can't hurt anyone; bump into one to knock it away.
  freeze(b) {
    b.frozenUntil = this.time.now + FROZEN_MS;
    if (b.ice) return;
    b.setVelocity(0, 0);
    b.ice = this.add.image(b.x, b.y + 4, 'frozen').setScale(ART * 1.1).setDepth(6);
    sfx.freeze();
  }

  thaw(b) {
    b.ice.destroy();
    b.ice = null;
    b.setVelocityX(-this.level.baddieSpeed);
  }

  // Beaten: spin and fall off the bottom of the screen.
  tumble(b, dir) {
    b.beaten = true;
    b.ice?.destroy();
    b.ice = null;
    b.setDepth(6);
    b.body.setAllowGravity(true);
    b.setVelocity(dir * 110, -420);
    b.setAngularVelocity(dir * 420);
    this.sparkle(b.x, b.y);
    sfx.bonk();
  }

  // ---------- boss ----------

  // Walks back and forth. Every few seconds it stops, puffs up, and sends one
  // slow smoke puff along the ground to jump over.
  moveBoss(time) {
    const b = this.boss;
    const { speed } = this.level.boss;
    this.drawHealth();
    for (const p of this.puffs.getChildren().slice()) {
      p.setAngle(p.angle + p.dir * 3);
      if (time > p.endAt || p.x > this.gate.x - 10) this.endPuff(p);
    }
    if (b.beaten || this.state !== 'play') return;
    if (!b.awake) {
      if (this.player.x < (this.level.arena[0] + 1) * T) return;
      b.awake = true;
      b.dir = -1;
      b.nextPuffAt = time + 2500;
    }
    const hit = time < b.okUntil;
    b.setAlpha(hit && Math.floor(time / 90) % 2 ? 0.45 : 1);
    if (b.puffAt) {
      const k = 1 - (b.puffAt - time) / 700;
      b.setScale(WHO * BOSS_SIZE * (1 + 0.1 * Math.max(0, Math.min(1, k))));
      if (time >= b.puffAt) {
        b.puffAt = 0;
        b.setScale(WHO * BOSS_SIZE);
        b.nextPuffAt = time + 3600;
        const p = this.puffs.create(b.x + b.dir * 60, GROUND_Y - 24, 'puff').setScale(ART).setDepth(4);
        p.body.setCircle(48, 18, 12);
        Object.assign(p, { dir: b.dir, endAt: time + 3600 });
        p.setVelocityX(b.dir * 150);
        sfx.bump();
      }
      return;
    }
    if (time > b.nextPuffAt && !hit) {
      b.puffAt = time + 700;
      b.dir = this.player.x < b.x ? -1 : 1;
      b.setVelocityX(0).setFlipX(b.dir < 0).setTexture(`${b.who}_idle`);
      return;
    }
    if (b.x < b.minX) b.dir = 1;
    if (b.x > b.maxX) b.dir = -1;
    b.setVelocityX(b.dir * speed).setFlipX(b.dir < 0);
    b.setTexture(`${b.who}_${Math.floor(time / 200) % 2 ? 'run1' : 'run2'}`);
  }

  drawHealth() {
    const { boss: b, healthArt: g } = this;
    g.clear();
    if (!b.awake || b.beaten) return;
    const full = this.level.boss.health;
    const w = 26;
    for (let i = 0; i < full; i++) {
      const x = b.x + (i - full / 2) * w;
      g.fillStyle(i < b.health ? 0xe2459c : 0xffffff, 1).fillRoundedRect(x + 2, b.y - 88, w - 4, 14, 5);
      g.lineStyle(2.5, 0x2b2440).strokeRoundedRect(x + 2, b.y - 88, w - 4, 14, 5);
    }
  }

  hitBoss() {
    const b = this.boss;
    if (this.time.now < b.okUntil) return;
    b.health -= 1;
    b.okUntil = this.time.now + 1300; // a rest after each hit, for both sides
    this.sparkle(b.x, b.y - 30, 8);
    if (b.health > 0) { sfx.bonk(); return; }
    this.tumble(b, this.facing);
    for (const p of this.puffs.getChildren().slice()) this.endPuff(p);
    for (let i = 0; i < 6; i++) this.sparkle(this.gate.x + T / 2, GROUND_Y - 40 - i * 75, 6);
    this.gate.destroy();
    sfx.gem();
  }

  endPuff(p) {
    this.sparkle(p.x, p.y, 3);
    p.destroy();
  }

  // ---------- endings ----------

  oops(tumble) {
    if (this.state !== 'play') return;
    this.state = 'oops';
    this.climbing = null;
    this.player.body.setAllowGravity(true);
    if (tumble) {
      this.player.setVelocity(-this.facing * 90, -460).setAngularVelocity(-this.facing * 300).setDepth(7);
    }
    this.cameras.main.stopFollow();
    sfx.hurt();
    this.banner('Oops! Try again!');
    this.time.delayedCall(1500, () => this.scene.restart({ character: this.key, level: this.levelNumber }));
  }

  win() {
    this.state = 'won';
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
