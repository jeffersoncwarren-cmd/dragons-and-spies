// Buttons and score, drawn over the game at a fixed size.
// GameScene reads `this.pad` each frame; jump/power presses are latched so a
// quick tap between frames still counts.
import { CHARACTERS } from '../characters.js';
import { FONT, INK } from '../ui.js';

export class ControlsScene extends Phaser.Scene {
  constructor() { super('Controls'); }

  init({ character, gemsInLevel }) {
    this.key = character;
    this.character = CHARACTERS[character];
    this.gemsInLevel = gemsInLevel;
    this.pad = { left: false, right: false, up: false, down: false, jump: false, power: false, jumpTap: false, powerTap: false };
    this.score = { coins: 0, gems: 0, powered: false };
  }

  create() {
    this.keys = this.input.keyboard.addKeys('LEFT,RIGHT,UP,DOWN,SPACE,Z,X');
    ['SPACE', 'Z'].forEach((k) => this.keys[k].on('down', () => { this.pad.jumpTap = true; }));
    this.keys.X.on('down', () => { this.pad.powerTap = true; });
    this.input.on('pointerdown', (p) => {
      const hit = this.buttonAt(p);
      if (hit === 'jump') this.pad.jumpTap = true;
      if (hit === 'power') this.pad.powerTap = true;
    });

    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.layout, this));
  }

  layout() {
    this.children.removeAll(true);
    const { width: W, height: H } = this.scale;
    const dpr = this.registry.get('dpr');
    // The ground is 3 of the 13 tiles on screen, so buttons this size sit on the dirt.
    const b = this.b = Math.max(H / 13, 50 * dpr);
    const edge = b * 0.45;
    this.dpad = { x: edge + b * 1.5, y: H - edge * 0.6 - b * 1.4 };
    this.aBtn = { x: W - edge - b * 0.85, y: H - b * 2.0, r: b * 0.85 };
    this.bBtn = { x: W - edge - b * 2.85, y: H - b * 1.25, r: b * 0.85 };

    this.padArt = this.add.graphics();
    this.btnArt = this.add.graphics();
    const label = (x, y, s, size) => this.add.text(x, y, s, {
      fontFamily: FONT, fontSize: `${Math.round(size)}px`, fontStyle: 'bold', color: '#ffffff', align: 'center',
    }).setOrigin(0.5).setStroke('#2b2440', size * 0.18);
    label(this.aBtn.x, this.aBtn.y - b * 0.1, 'A', b * 0.7);
    label(this.aBtn.x, this.aBtn.y + b * 0.42, 'JUMP', b * 0.24);
    label(this.bBtn.x, this.bBtn.y - b * 0.1, 'B', b * 0.7);
    label(this.bBtn.x, this.bBtn.y + b * 0.42, 'POWER', b * 0.24);

    const s = b * 0.6;
    const pic = (x, key) => {
      const im = this.add.image(x, s * 0.95, key);
      return im.setScale((s * 0.9) / im.height);
    };
    const num = (x) => label(x, s * 0.95, '', s * 0.7).setOrigin(0, 0.5);
    const right = W - edge;
    pic(right - s * 2.1, 'gem_free').setScale((s * 1.3) / 144);
    this.gemText = num(right - s * 1.5);
    pic(right - s * 4.7, 'coin');
    this.coinText = num(right - s * 4.1);
    this.powerPic = pic(right - s * 6.4, this.character.item);

    const home = this.add.graphics();
    home.fillStyle(0xffffff, 0.85).fillRoundedRect(edge, s * 0.4, s * 2.6, s * 1.15, s * 0.3);
    home.lineStyle(dpr * 2, INK).strokeRoundedRect(edge, s * 0.4, s * 2.6, s * 1.15, s * 0.3);
    this.add.text(edge + s * 1.3, s * 0.98, 'MAP', {
      fontFamily: FONT, fontSize: `${Math.round(s * 0.55)}px`, fontStyle: 'bold', color: '#2b2440',
    }).setOrigin(0.5);
    this.add.zone(edge + s * 1.3, s * 0.98, s * 2.9, s * 1.5).setInteractive().on('pointerup', () => {
      this.scene.stop('Game');
      this.scene.start('Levels', { character: this.key });
    });
    this.showScore(this.score);
  }

  showScore(score) {
    this.score = { ...score };
    this.coinText.setText(String(score.coins));
    this.gemText.setText(`${score.gems}/${this.gemsInLevel}`);
    this.powerPic.setAlpha(score.powered ? 1 : 0.25);
  }

  // Touch areas are bigger than the drawn buttons, and thumbs can slide.
  buttonAt(p) {
    const { dpad, aBtn, bBtn, b } = this;
    if (p.x < this.scale.width / 2) {
      const dx = p.x - dpad.x;
      const dy = p.y - dpad.y;
      const dist = Math.hypot(dx, dy);
      if (dist > b * 2.8 || dist < b * 0.2) return null;
      // Favor left/right so a drifting thumb doesn't duck or climb.
      if (Math.abs(dx) > Math.abs(dy) * 0.75) return dx < 0 ? 'left' : 'right';
      return dy < 0 ? 'up' : 'down';
    }
    const da = Math.hypot(p.x - aBtn.x, p.y - aBtn.y);
    const db = Math.hypot(p.x - bBtn.x, p.y - bBtn.y);
    if (Math.min(da, db) > b * 1.7) return null;
    return da <= db ? 'jump' : 'power';
  }

  update() {
    const { pad, keys } = this;
    const held = new Set();
    for (const p of this.input.manager.pointers) {
      if (p && p.isDown) held.add(this.buttonAt(p));
    }
    pad.left = held.has('left') || keys.LEFT.isDown;
    pad.right = held.has('right') || keys.RIGHT.isDown;
    pad.up = held.has('up') || keys.UP.isDown;
    pad.down = held.has('down') || keys.DOWN.isDown;
    pad.jump = held.has('jump') || keys.SPACE.isDown || keys.Z.isDown;
    pad.power = held.has('power') || keys.X.isDown;
    this.drawButtons();
  }

  drawButtons() {
    const { dpad, aBtn, bBtn, b, pad } = this;
    const g = this.padArt.clear();
    const arm = b * 0.98;
    const dirs = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
    g.fillStyle(INK, 0.6).fillRect(dpad.x - arm / 2, dpad.y - arm / 2, arm, arm);
    for (const [dir, [dx, dy]] of Object.entries(dirs)) {
      const x = dpad.x + dx * arm;
      const y = dpad.y + dy * arm;
      g.fillStyle(pad[dir] ? 0xffc93c : INK, pad[dir] ? 0.95 : 0.6);
      g.fillRoundedRect(x - arm / 2, y - arm / 2, arm, arm, b * 0.16);
      const t = arm * 0.24;
      g.fillStyle(0xffffff, 0.95).fillTriangle(
        x + dx * t, y + dy * t,
        x - dx * t - dy * t, y - dy * t - dx * t,
        x - dx * t + dy * t, y - dy * t + dx * t,
      );
    }
    const c = this.btnArt.clear();
    const round = (btn, color, on, alpha) => {
      c.fillStyle(on ? 0xffc93c : color, alpha).fillCircle(btn.x, btn.y, btn.r);
      c.lineStyle(b * 0.06, INK, 0.9).strokeCircle(btn.x, btn.y, btn.r);
    };
    round(aBtn, 0xe2459c, pad.jump, 0.9);
    round(bBtn, 0x3f7fe0, pad.power, this.score.powered && !this.resting ? 0.9 : 0.35);
  }
}
