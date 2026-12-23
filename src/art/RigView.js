// Shows a rig in Phaser: one Image per body part, plus a torn cape that bends like cloth.
import { solveHuman, solveBeast, solveGolem, resolveLook, partsFor } from './Rig.js';
import { PS } from './PartPainter.js';
import { capePart } from './Atlas.js';

const N = 9; // cape points
const mul = (a, b) => (Math.round((((a >> 16) & 255) * ((b >> 16) & 255)) / 255) << 16) | (Math.round((((a >> 8) & 255) * ((b >> 8) & 255)) / 255) << 8) | Math.round(((a & 255) * (b & 255)) / 255);
export class RigView {
  constructor(scene, lookIn, depth = 10) { this.scene = scene; this.depth = depth; this.out = {}; this.root = scene.add.container(0, 0).setDepth(depth); this.flashT = 0; this.coat = 0; this.setLook(lookIn); }
  tex(part) { if (!this.scene.textures.exists(part.key)) this.scene.textures.addCanvas(part.key, part.canvas); return part.key; }
  setLook(lookIn) {
    const look = resolveLook(lookIn); this.look = look; this.beast = !!look.beast; this.golem = !!look.golem; this.bulk = this.beast || this.golem ? 1 : look.bulk || 1; this.root.removeAll(true); this.imgs = [];
    for (const { name, part, shade } of partsFor(look, typeof lookIn === 'string' ? lookIn : 'x')) {
      const im = this.scene.add.image(0, 0, this.tex(part)).setScale(1 / PS).setOrigin(part.px / part.w, part.py / part.h); const g = Math.round(255 * shade); const base = (g << 16) | (g << 8) | g;
      this.imgs.push({ name, im, base }); this.root.add(im);
    }
    this.cape?.destroy(); this.cape = null; this.pts = null;
    if (look.cloak) { const p = capePart(look.cloak); this.capeLen = p.w * 0.84; this.cape = this.scene.add.rope(0, 0, this.tex(p), undefined, Array.from({ length: N }, (_, i) => ({ x: -i * 10, y: 0 })), true).setDepth(this.depth - 0.1); }
    this.paint();
  }
  /** Applies the current colours: a flash wins over a solid tint, a solid tint over a shade. */
  paint() {
    const solid = this.flashT > 0 ? this.flashC : this.tintC; const sh = this.shadeC ?? 0xffffff; const on = solid !== null && solid !== undefined;
    for (const i of this.imgs) if (on) i.im.setTintFill(solid); else i.im.setTint(mul(i.base, sh)); if (this.cape) this.cape.setTintFill(on).setColors(on ? solid : sh);
  }
  /** One solid colour for the whole rig (ghosts), or null for normal. */
  tint(c) { this.tintC = c; this.paint(); }
  /** Darkens or colours the art without hiding its detail. */
  shade(c) { if (c === this.shadeC) return; this.shadeC = c; this.paint(); }
  flash(sec, color = 0xffffff) { this.flashT = sec; this.flashC = color; this.paint(); }
  update(dt, pose, x, y, face, scale = 1, alpha = 1) {
    scale *= this.bulk; if (dt > 0) { const v = this.x === undefined ? 0 : ((x - this.x) * face) / dt; this.coat += (Math.max(-26, Math.min(34, v * 0.085)) - this.coat) * (1 - Math.exp(-dt * 9)); } pose.coat = this.coat + Math.sin(this.scene.time.now / 380) * 2.4;
    (this.beast ? solveBeast : this.golem ? solveGolem : solveHuman)(pose, this.out, this.look);
    for (const { name, im } of this.imgs) { const t = this.out[name]; if (t) { im.x = t.x; im.y = t.y; im.rotation = t.rot; } }
    this.root.setPosition(x, y).setScale(face * scale, scale).setAlpha(alpha); this.x = x; this.y = y; this.face = face; this.scale = scale;
    if (this.flashT > 0) { this.flashT -= dt; if (this.flashT <= 0) this.paint(); }
    if (this.cape) this.cloth(dt, alpha);
  }
  /** World position of a named point: tip, mid, hand, eye, chest... */
  at(n) { const p = this.out.pts?.[n]; if (!p) return { x: this.root.x, y: this.root.y }; // not drawn yet
    return { x: this.x + p.x * this.face * this.scale, y: this.y + p.y * this.scale }; }
  /** The cape is a chain of angles: wind, gravity and Kael's own speed set the first link and each next link follows late, so it streams and whips but can never tangle. */
  cloth(dt, alpha) {
    const a = this.at('cape'); const f = this.face; const k = this.scale; const now = this.scene.time.now; const lim = (v) => Math.max(-950, Math.min(950, v)); const live = dt > 0 && this.lx !== undefined && Math.abs(a.x - this.lx) < 120;
    const bx = live ? (lim((a.x - this.lx) / dt)) * f : 0; const by = live ? lim((a.y - this.ly) / dt) : 0; this.lx = a.x; this.ly = a.y;
    // mirrored space: +x is behind the wearer, so the direction is always in the back half
    const x = Math.max(120, 330 + Math.sin(now / 900) * 110 + bx * 2.6); const y = 520 - by * 2.2; const want = Math.max(-1.35, Math.min(1.42, Math.atan2(y, x)));
    if (!this.pts) this.pts = Array(N - 1).fill(want); const P = this.pts; if (dt > 0) for (let i = 0; i < N - 1; i++) { const to = i ? P[i - 1] : want; P[i] += (to - P[i]) * (1 - Math.exp(-dt * (i ? 34 : 11))); }
    const s = (0.84 * k) / PS; const seg = this.capeLen / (N - 1) / 0.84 * PS; const R = this.cape; const speed = Math.min(1, Math.abs(bx) / 260); let px = 0; let py = 0; const floor = (this.y - 3 - a.y) / s;
    for (let i = 0; i < N; i++) { R.points[i].x = -px; R.points[i].y = py; if (i < N - 1) { const u = (i + 1) / N; const w = P[i] + Math.sin(now / (150 - speed * 60) - i * 0.85) * (0.16 + 0.12 * speed) * u; px += Math.cos(w) * seg; py = Math.min(floor, py + Math.sin(w) * seg); } }
    R.setPosition(a.x, a.y).setScale(f * s, s).setAlpha(alpha).setDirty();
  }
  /** A frozen copy that fades out: dash trails. */
  ghost(color, life = 0.3, alpha = 0.5) {
    const c = this.scene.add.container(this.x, this.y).setScale(this.root.scaleX, this.root.scaleY).setDepth(this.depth - 0.2).setAlpha(alpha);
    for (const { im } of this.imgs) c.add(this.scene.add.image(im.x, im.y, im.texture.key).setScale(1 / PS).setOrigin(im.originX, im.originY).setRotation(im.rotation).setTintFill(color));
    this.scene.tweens.add({ targets: c, alpha: 0, duration: life * 1000, onComplete: () => c.destroy() });
  }
  setVisible(v) { this.root.setVisible(v); this.cape?.setVisible(v); }
  destroy() { this.root.destroy(); this.cape?.destroy(); }
}
