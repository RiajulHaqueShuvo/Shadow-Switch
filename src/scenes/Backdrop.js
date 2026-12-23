// Parallax background shared by the title, camp, story and game scenes.
import { LW, paintSky, paintLayer, paintFront, paintDot, paintVignette, THEME } from '../art/Scenery.js';

export function ensureFx(scene) { for (const k of ['glow', 'smoke', 'spark', 'ring', 'star']) if (!scene.textures.exists(`fx-${k}`)) scene.textures.addCanvas(`fx-${k}`, paintDot(k)); if (!scene.textures.exists('fx-vig')) scene.textures.addCanvas('fx-vig', paintVignette()); }
const FACTOR = [0.08, 0.22, 0.45];
export class Backdrop {
  constructor(scene, theme, { front = true, baseY = 0 } = {}) {
    ensureFx(scene); this.scene = scene; this.theme = theme; this.baseY = baseY; const T = THEME[theme];
    // keep only the current theme in GPU memory
    for (const t of Object.keys(THEME)) if (t !== theme) for (const k of ['sky', '0', '1', '2', 'front']) if (scene.textures.exists(`bg-${t}-${k}`)) scene.textures.remove(`bg-${t}-${k}`);
    const tx = (k, f) => { const key = `bg-${theme}-${k}`; if (!scene.textures.exists(key)) scene.textures.addCanvas(key, f()); return key; };
    this.sky = scene.add.image(0, 0, tx('sky', () => paintSky(theme))).setOrigin(0).setDepth(-100);
    this.layers = FACTOR.map((f, i) => { const key = tx(String(i), () => paintLayer(theme, i)); return { f, h: 640, dy: -90, imgs: [0, 1, 2].map(() => scene.add.image(0, 0, key).setOrigin(0).setScale(1 / 1.5).setDepth(-90 + i * 10)) }; });
    if (front) this.layers.push({ f: 1.35, h: 130, front: true, imgs: [0, 1, 2].map(() => scene.add.image(0, 0, tx('front', () => paintFront(theme))).setOrigin(0).setDepth(60)) });
    this.motes = scene.add.particles(0, 0, 'fx-glow', { x: { min: 0, max: LW }, y: { min: 0, max: 560 }, lifespan: 5200, speedX: { min: -30, max: 14 }, speedY: { min: -34, max: -6 }, scale: { start: 0.11, end: 0 }, alpha: { start: 0.85, end: 0 }, tint: T.ember, blendMode: 'ADD', frequency: 110 }).setDepth(40);
    this.vig = scene.add.image(0, 0, 'fx-vig').setDepth(80);
  }
  update(v) {
    this.sky.setPosition(v.x, v.y).setDisplaySize(Math.max(v.width, v.height * 2), v.height * 1.02);
    const up = Math.max(-40, Math.min(170, this.baseY - v.y));
    for (const L of this.layers) { const off = -(((v.x * L.f) % LW) + LW) % LW; const y = L.front ? v.y + v.height - 104 + Math.max(0, up) * 1.2 : v.y + v.height - L.h + 84 + up * L.f * 0.7; L.imgs.forEach((im, i) => im.setPosition(v.x + off + i * LW, y)); }
    this.motes.setPosition(v.x, v.y); this.vig.setPosition(v.centerX, v.centerY).setDisplaySize(v.width + 4, v.height + 4);
  }
}
/** Fits the camera so the view is always `h` units tall. */
export function fitCamera(scene, h = 540) { const z = scene.scale.height / h; scene.cameras.main.setZoom(z); return z; }
