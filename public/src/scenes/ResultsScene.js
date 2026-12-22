// Shown over the finished level: score, new characters, and where to go next.
import { CHARACTERS } from '../characters.js';
import { LEVELS } from '../levels.js';
import { progress } from '../storage.js';
import { addButton, addPanel, addText, drawOnResize, fit } from '../ui.js';

export class ResultsScene extends Phaser.Scene {
  constructor() { super('Results'); }

  init(data) { this.result = data; }

  create() { drawOnResize(this); }

  draw() {
    const { width: W, height: H } = this.scale;
    const { character, level, firstTime, coins, seconds } = this.result;
    const w = Math.min(W * 0.86, H * 1.15);
    this.add.rectangle(W / 2, H / 2, W, H, 0x2b2440, 0.35);
    addPanel(this, W / 2, H / 2, w, H * 0.8);

    addText(this, W / 2, H * 0.19, `Level ${level} done!`, H * 0.085);
    const all = LEVELS[level - 1].gems.length;
    fit(addText(this, W / 2, H * 0.275, `${coins} coins    ${progress.gems(level).length} of ${all} gems    ${seconds} seconds`, H * 0.042, '#6a6380'), w * 0.88);

    const fresh = firstTime ? Object.keys(CHARACTERS).filter((k) => CHARACTERS[k].unlock === level) : [];
    const show = fresh.length ? fresh : [character];
    if (fresh.length) addText(this, W / 2, H * 0.35, fresh.length > 1 ? 'New friends!' : 'New friend!', H * 0.06, '#e2459c');
    show.forEach((key, i) => {
      const x = W / 2 + (i - (show.length - 1) / 2) * w * 0.36;
      const pic = this.add.image(x, H * 0.55, `${key}_jump_power`);
      pic.setScale(Math.min((H * 0.22) / 270, (w * 0.34) / pic.width));
      this.tweens.add({ targets: pic, y: pic.y - H * 0.025, duration: 320, yoyo: true, repeat: -1, ease: 'Sine.Out' });
      if (fresh.length) fit(addText(this, x, H * 0.7, CHARACTERS[key].label, H * 0.042), w * 0.32);
    });

    const go = (scene, data) => {
      this.scene.stop('Game');
      this.scene.start(scene, data);
    };
    const buttons = [['MAP', 0x3f7fe0, () => go('Levels', { character })]];
    if (fresh.length) buttons.push(['PICK A FRIEND', 0x9a5fd0, () => go('Menu')]);
    if (level < LEVELS.length) buttons.push(['NEXT LEVEL', 0xe2459c, () => go('Game', { character, level: level + 1 })]);
    const bw = (w * 0.92) / 3;
    buttons.forEach(([label, color, tap], i) => {
      addButton(this, W / 2 + (i - (buttons.length - 1) / 2) * bw, H * 0.81, bw * 0.92, H * 0.1, label, color, tap);
    });
  }
}
