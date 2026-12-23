// Shared look for menus and buttons.
export const FONT = '"Arial Rounded MT Bold", ui-rounded, -apple-system, system-ui, sans-serif';
export const INK = 0x2b2440;

export const addText = (scene, x, y, s, size, color = '#2b2440') => scene.add.text(x, y, s, {
  fontFamily: FONT, fontSize: `${Math.round(size)}px`, color, fontStyle: 'bold', align: 'center',
}).setOrigin(0.5);

// Shrink a line of text that is wider than its space
export const fit = (text, w) => (text.width > w ? text.setScale(w / text.width) : text);

export function addPanel(scene, x, y, w, h, color = 0xffffff, alpha = 1) {
  const r = Math.min(w, h) * 0.12;
  const g = scene.add.graphics();
  g.fillStyle(color, alpha).fillRoundedRect(x - w / 2, y - h / 2, w, h, r);
  g.lineStyle(Math.max(3, scene.scale.height * 0.006), INK).strokeRoundedRect(x - w / 2, y - h / 2, w, h, r);
  return g;
}

export function addButton(scene, x, y, w, h, label, color, onTap) {
  addPanel(scene, x, y, w, h, color);
  const t = addText(scene, x, y, label, h * 0.42, '#ffffff').setStroke('#2b2440', h * 0.08);
  fit(t, w * 0.9);
  scene.add.zone(x, y, w, h).setInteractive().on('pointerup', onTap);
}

// Redraw a menu scene whenever the screen size changes.
export function drawOnResize(scene) {
  const draw = () => { scene.children.removeAll(true); scene.draw(); };
  draw();
  scene.scale.on('resize', draw);
  scene.events.once('shutdown', () => scene.scale.off('resize', draw));
}

// The character pictures are drawn at a third of their size or less, which looks
// jagged unless the graphics card keeps smaller copies. It only does that for
// pictures whose sides are powers of two, so put each one on a canvas that size.
export function smoothPicture(scene, key) {
  const { textures } = scene;
  if (textures.get(key).has('pic')) return;
  const img = textures.get(key).getSourceImage();
  const up = (n) => 2 ** Math.ceil(Math.log2(n));
  const canvas = document.createElement('canvas');
  canvas.width = up(img.width);
  canvas.height = up(img.height);
  canvas.getContext('2d').drawImage(img, 0, 0);
  textures.remove(key);
  textures.addCanvas(key, canvas).add('pic', 0, 0, 0, img.width, img.height);
}
