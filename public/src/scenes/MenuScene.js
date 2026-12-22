import { CHARACTERS, POSES } from '../characters.js';
import { progress } from '../storage.js';
import { addPanel, addText, drawOnResize, fit } from '../ui.js';

export class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  preload() {
    const img = (k) => this.load.image(k, `assets/${k}.png`);
    for (const [key, c] of Object.entries(CHARACTERS)) {
      POSES.forEach((p) => { img(`${key}_${p}`); img(`${key}_${p}_power`); });
      img(c.item);
      if (c.shot) img(c.shot.texture);
    }
    ['bad_dragon', 'bad_spy'].forEach((key) => POSES.forEach((p) => img(`${key}_${p}`)));
    ['ground_top', 'ground_fill', 'step', 'ledge', 'ladder', 'box', 'box_used', 'coin', 'gem_free',
      'gem_ice', 'gem_crate', 'star', 'frozen', 'puff', 'gate',
      'castle', 'hills_far', 'hills_near', 'cloud'].forEach(img);
  }

  create() { drawOnResize(this); }

  draw() {
    const { width: W, height: H } = this.scale;
    const title = addText(this, W / 2, H * 0.1, 'Dragons and Spies', H * 0.1, '#ffffff')
      .setStroke('#2b2440', H * 0.02);
    fit(title, W * 0.92);
    addText(this, W / 2, H * 0.205, 'Pick who you want to be', H * 0.042);

    // One row per team
    ['dragons', 'spies'].forEach((team, row) => {
      const mine = Object.keys(CHARACTERS).filter((k) => CHARACTERS[k].team === team);
      const cardW = Math.min((W * 0.94) / mine.length / 1.06, H * 0.42);
      mine.forEach((key, i) => {
        this.card(key, W / 2 + (i - (mine.length - 1) / 2) * cardW * 1.06, H * (0.425 + row * 0.365), cardW, H * 0.345);
      });
    });
  }

  card(key, x, y, w, h) {
    const c = CHARACTERS[key];
    const open = progress.hasCharacter(c);
    addPanel(this, x, y, w, h, open ? 0xffffff : 0xdfe5ef);
    const pic = this.add.image(x, y - h * 0.14, `${key}_idle_power`);
    pic.setScale(Math.min((w * 0.7) / pic.width, (h * 0.56) / pic.height));
    if (!open) pic.setTintFill(0x9aa3b8); // a shadow to wonder about
    fit(addText(this, x, y + h * 0.24, open ? c.label : '?', h * 0.105), w * 0.88);
    const line = addText(this, x, y + h * 0.375, open ? c.powerText : `Beat level ${c.unlock}`, h * 0.075, '#6a6380');
    fit(line, w * 0.88);
    if (open) {
      this.add.zone(x, y, w, h).setInteractive()
        .on('pointerup', () => this.scene.start('Levels', { character: key }));
    }
  }
}
