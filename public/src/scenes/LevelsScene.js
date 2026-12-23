// The map: pick a level. Each opens when the one before it is beaten.
import { LEVELS } from '../levels.js';
import { progress } from '../storage.js';
import { INK, addButton, addText, drawOnResize, fit } from '../ui.js';

const PER_ROW = 5;

export class LevelsScene extends Phaser.Scene {
  constructor() { super('Levels'); }

  init({ character }) { this.character = character; }

  create() { drawOnResize(this); }

  draw() {
    const { width: W, height: H } = this.scale;
    fit(addText(this, W / 2, H * 0.1, 'Pick a level', H * 0.09, '#ffffff').setStroke('#2b2440', H * 0.018), W * 0.5);
    const bw = Math.min(W * 0.18, H * 0.26);
    addButton(this, W * 0.03 + bw / 2, H * 0.1, bw, Math.min(H * 0.1, bw * 0.5), 'BACK', 0x3f7fe0, () => this.scene.start('Menu'));

    const rows = Math.ceil(LEVELS.length / PER_ROW);
    const r = Math.min(W / PER_ROW * 0.36, (H * 0.7) / rows / 4);
    // Every other row runs right to left, so the path never doubles back
    const col = (i) => (Math.floor(i / PER_ROW) % 2 ? PER_ROW - 1 - (i % PER_ROW) : i % PER_ROW);
    const spot = (i) => ({
      x: W * (0.12 + 0.19 * col(i)),
      y: H * 0.6 + (Math.floor(i / PER_ROW) - (rows - 1) / 2) * r * 3.8 + (col(i) % 2 ? r * 0.5 : -r * 0.5),
    });

    const path = this.add.graphics().lineStyle(r * 0.16, 0xffffff, 0.9);
    for (let i = 1; i < LEVELS.length; i++) {
      const [a, b] = [spot(i - 1), spot(i)];
      path.lineBetween(a.x, a.y, b.x, b.y);
    }

    let next = null; // the first level not beaten yet
    LEVELS.forEach((level, i) => {
      const n = i + 1;
      const { x, y } = spot(i);
      const open = progress.isOpen(n);
      const done = progress.isCleared(n);
      const g = this.add.graphics();
      g.fillStyle(done ? 0x5cbf4a : open ? 0xe2459c : 0xaab1c8).fillCircle(x, y, r);
      g.lineStyle(r * 0.08, INK).strokeCircle(x, y, r);
      addText(this, x, y - (level.boss ? r * 0.12 : 0), String(n), r * 0.95, '#ffffff').setStroke('#2b2440', r * 0.14);
      if (level.boss) addText(this, x, y + r * 0.55, 'BOSS', r * 0.3, '#ffffff').setStroke('#2b2440', r * 0.08);
      const found = progress.gems(n);
      level.gems.forEach((_, k) => {
        const gem = this.add.image(x + (k - (level.gems.length - 1) / 2) * r * 0.52, y + r * 1.4, 'gem_free').setScale((r * 0.6) / 144);
        if (!found.includes(k)) gem.setTintFill(0x9cc3e2);
      });
      if (open && !done && !next) next = { x, y };
      if (open) {
        this.add.zone(x, y, r * 2.2, r * 2.2).setInteractive()
          .on('pointerup', () => this.scene.start('Game', { character: this.character, level: n }));
      }
    });

    const at = next || spot(LEVELS.length - 1);
    const pic = this.add.image(at.x, at.y - r * 1.45, this.character);
    pic.setScale((r * 1.25) / pic.height);
    this.tweens.add({ targets: pic, y: pic.y - r * 0.15, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }
}
