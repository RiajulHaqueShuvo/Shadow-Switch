import Phaser from 'phaser';
import '@fontsource/cinzel/600.css';
import '@fontsource/cinzel/800.css';
import '@fontsource/alegreya-sans/400.css';
import '@fontsource/alegreya-sans/500.css';
import '@fontsource/alegreya-sans/700.css';
import './ui/style.css';
import { Save } from './systems/SaveSystem.js';
import { Input } from './systems/InputSystem.js';
import { Audio } from './systems/AudioSystem.js';
import { UI } from './ui/UI.js';
import { loadAtlas } from './art/Atlas.js';
import { CampScene } from './scenes/CampScene.js';
import { StoryScene } from './scenes/StoryScene.js';
import { GameScene } from './scenes/GameScene.js';

const touch = matchMedia('(pointer: coarse)').matches;
let auto = 1; // drops when the device cannot keep up
const dpr = () => auto * Math.min(devicePixelRatio || 1, Save.settings.quality === 'low' ? 1 : touch ? 1.75 : 2);
class Boot extends Phaser.Scene { constructor() { super('Boot'); } create() { this.scene.start('Camp', { title: true }); } }

async function start() {
  Save.load(); Input.init(); for (const t of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(t, () => Audio.unlock()); // phones allow sound only when the finger lifts
  await loadAtlas(); await Promise.race([Promise.all(['600 20px Cinzel', '800 20px Cinzel', '500 16px "Alegreya Sans"'].map((f) => document.fonts.load(f))), new Promise((r) => { setTimeout(r, 2500); })]);
  const size = () => [Math.max(320, Math.round(innerWidth * dpr())), Math.max(200, Math.round(innerHeight * dpr()))]; const [width, height] = size();
  const game = new Phaser.Game({ type: Phaser.AUTO, parent: 'game', width, height, backgroundColor: '#07030d', scale: { mode: Phaser.Scale.NONE }, render: { antialias: true, powerPreference: 'high-performance' }, audio: { noAudio: true }, input: { keyboard: false, mouse: false, touch: false }, banner: false, scene: [Boot, CampScene, StoryScene, GameScene] });
  const fit = () => { game.scale.resize(...size()); game.canvas.style.width = '100%'; game.canvas.style.height = '100%'; UI.rotate(); }; addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 250)); game.events.once('ready', fit);
  UI.init(game, fit); UI.slower = () => { if (auto > 0.55 && Save.settings.quality !== 'low') { auto -= 0.2; fit(); } }; game.events.on('step', () => Input.pad(!UI.world || !!document.querySelector('#over > *'))); Audio.warm(); window.SHADOW = { game, UI, Save, Input, Audio };
}
start();
