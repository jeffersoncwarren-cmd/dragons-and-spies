import { MenuScene } from './scenes/MenuScene.js';
import { LevelsScene } from './scenes/LevelsScene.js';
import { GameScene } from './scenes/GameScene.js';
import { ControlsScene } from './scenes/ControlsScene.js';
import { ResultsScene } from './scenes/ResultsScene.js';

// Draw at the iPad's real pixel density (Phaser's own resize mode renders at
// half resolution on retina screens). Everything on the canvas is in device px.
const DPR = Math.min(window.devicePixelRatio || 1, 2);
const width = () => Math.round(window.innerWidth * DPR);
const height = () => Math.round(window.innerHeight * DPR);

window.addEventListener('load', () => {
  document.getElementById('boot')?.remove();
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#bfe6ff',
    scale: { mode: Phaser.Scale.NONE, width: width(), height: height(), zoom: 1 / DPR },
    render: { mipmapFilter: 'LINEAR_MIPMAP_LINEAR' }, // see smoothPicture in ui.js
    input: { activePointers: 4 },
    physics: { default: 'arcade', arcade: { gravity: { y: 1500 }, debug: false } },
    scene: [MenuScene, LevelsScene, GameScene, ControlsScene, ResultsScene],
  });
  game.registry.set('dpr', DPR);
  window.addEventListener('resize', () => game.scale.resize(width(), height()));
  window.__game = game; // for the automated play test
});
