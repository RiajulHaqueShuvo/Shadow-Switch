// The Shadow Nest: a pulsing cocoon of roots and crystal. Same small interface as RigView.
import { fxTexture } from '../systems/Fx.js';
const S = 3;
function paint() {
  const cv = document.createElement('canvas'); cv.width = 110 * S; cv.height = 112 * S; const c = cv.getContext('2d'); c.scale(S, S); c.translate(55, 106); c.lineCap = 'round'; let r = 9; const n = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
  const g = c.createRadialGradient(0, -42, 2, 0, -42, 40); g.addColorStop(0, '#ffffff'); g.addColorStop(0.2, '#ff9ad8'); g.addColorStop(0.5, '#a01e78'); g.addColorStop(1, '#1a0620'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -40, 29, 38, 0, 0, 7); c.fill();
  for (let i = 0; i < 46; i++) { const x = (n() - 0.5) * 84; const up = 40 + n() * 50; const w = 2 + n() * 5; for (const [col, k, o] of [['#0b0412', 1.35, 0], ['#3a1a44', 1, 0], ['#8a4a90', 0.32, -0.26]]) { c.strokeStyle = col; c.lineWidth = w * k; c.beginPath(); c.moveTo(x + w * o, 0); c.bezierCurveTo(x * 1.15 + w * o, -up * 0.4, x * 0.8 + (i % 2 ? 16 : -16) + w * o, -up * 0.7, x * 0.16 + w * o, -up); c.stroke(); } }
  for (const [x, a, h] of [[-26, -0.5, 34], [24, 0.45, 40], [2, 0.05, 30]]) { c.save(); c.translate(x, -24 - Math.abs(x) * 0.3); c.rotate(a); const q = c.createLinearGradient(0, -h, 0, 0); q.addColorStop(0, '#ffe0f6'); q.addColorStop(0.4, '#e04aa8'); q.addColorStop(1, '#30083a'); c.fillStyle = q; c.beginPath(); c.moveTo(-6, 0); c.lineTo(-5, -h * 0.7); c.lineTo(0, -h); c.lineTo(5, -h * 0.6); c.lineTo(6, 0); c.fill(); c.restore(); } return cv;
}
export class Nest {
  constructor(scene) { this.scene = scene; this.depth = 10; this.out = {}; this.root = scene.add.container(0, 0).setDepth(10); if (!scene.textures.exists('nest')) scene.textures.addCanvas('nest', paint()); this.im = scene.add.image(0, 0, 'nest').setOrigin(0.5, 106 / 112).setScale(1 / S); this.g = scene.add.image(0, -42, 'fx-glow').setTint(0xff4ab0).setBlendMode('ADD').setScale(2.4); this.root.add([this.im, this.g]); this.t = Math.random() * 6; fxTexture(scene, 'flame', 0x7a2cff); }
  update(dt, pose, x, y, face, scale, alpha) { this.t += dt; const b = Math.sin(this.t * 3.2); this.x = x; this.y = y; this.im.setScale((1 + b * 0.025) / S, (1 + b * 0.045) / S); this.g.setAlpha(0.4 + b * 0.18); this.root.setPosition(x, y).setAlpha(alpha); if (this.f > 0 && (this.f -= dt) <= 0) this.im.clearTint(); }
  flash(s) { this.f = s; this.im.setTintFill(0xffffff); } at() { return { x: this.x || 0, y: (this.y || 0) - 44 }; } ghost() {} tint() {} shade() {} setVisible(v) { this.root.setVisible(v); } destroy() { this.root.destroy(); }
}
