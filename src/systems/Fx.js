// Visual effects: trails, sparks, rings, numbers, telegraphs.
import Phaser from 'phaser';
import { paintSlash, paintSpear, paintFlame, paintShield } from '../art/SlashArt.js';
const ADD = Phaser.BlendModes.ADD;
// how each attack's crescent sweeps: from/to angle, size, squash, offset, up = mirrored
const SWEEP = {
  atk1: { a: -1.25, b: 0.35, s: 1 }, atk2: { a: 1.2, b: -0.4, s: 1, up: 1 }, heavy: { a: -1.5, b: 0.3, s: 1.1, y: 70 }, airAtk: { a: -1.7, b: 0.9, s: 1.08 }, spin: { a: -0.35, b: 0.12, s: 1.05, q: 0.42, y: 44, both: 1 }, atk3: { spear: 1, y: 62 }, thrust: { spear: 1, y: 56 }, rush: { spear: 1, y: 52, dim: 1 }, kick: { a: 0.9, b: -0.3, s: 0.7, up: 1 },
};
/** The front of the hunting dark: solid behind, torn smoke at the edge. */
function paintDread() { const cv = document.createElement('canvas'); cv.width = 750; cv.height = 600; const c = cv.getContext('2d'); c.fillStyle = '#07010f'; c.fillRect(0, 0, 560, 600); for (let i = 0; i < 260; i++) { const y = Math.random() * 600; const x = 545 + Math.random() ** 2 * 170; const r = 60 - (x - 545) * 0.27 + Math.random() * 14; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, i % 6 ? 'rgba(7,1,15,.75)' : 'rgba(86,24,170,.4)'); g.addColorStop(1, 'rgba(7,1,15,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } return cv; }
/** The stone the Guardian throws. */
function paintRock() { const cv = document.createElement('canvas'); cv.width = cv.height = 130; const c = cv.getContext('2d'); c.translate(65, 65); c.beginPath(); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; const r = 44 + ((i * 37) % 13); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); const g = c.createLinearGradient(30, -50, -30, 50); g.addColorStop(0, '#d0dcd0'); g.addColorStop(0.5, '#6f837f'); g.addColorStop(1, '#1c282a'); c.shadowColor = '#5affdc'; c.shadowBlur = 18; c.fillStyle = g; c.fill(); c.shadowBlur = 0; c.lineWidth = 3; c.strokeStyle = '#0a1214'; c.stroke(); c.strokeStyle = '#8fffe6'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-30, -18); c.lineTo(-6, -4); c.lineTo(-12, 16); c.lineTo(14, 30); c.moveTo(-6, -4); c.lineTo(20, -20); c.stroke(); return cv; }
export function fxTexture(scene, kind, color) { const key = `fx-${kind}-${color}`; if (!scene.textures.exists(key)) scene.textures.addCanvas(key, { rock: paintRock, dread: paintDread, slash: paintSlash, spear: paintSpear, flame: paintFlame, shield: paintShield }[kind](color)); return key; }
export class Fx {
  constructor(scene, low) {
    this.s = scene; this.k = low ? 0.5 : 1; this.trails = []; this.tele = []; this.pool = []; this.slashes = []; this.beams = [];
    const em = (tex, o, d = 30) => scene.add.particles(0, 0, tex, { emitting: false, ...o }).setDepth(d);
    this.eSpark = em('fx-spark', { speed: { min: 160, max: 620 }, angle: { min: 0, max: 360 }, scaleX: { start: 0.5, end: 0.1 }, scaleY: { start: 0.42, end: 0.05 }, lifespan: { min: 130, max: 320 }, blendMode: 'ADD', rotate: { onEmit: (p) => (p ? Phaser.Math.RadToDeg(Math.atan2(p.velocityY, p.velocityX)) + 90 : 0) } });
    this.eGlow = em('fx-glow', { speed: { min: 40, max: 260 }, angle: { min: 0, max: 360 }, scale: { start: 0.24, end: 0 }, lifespan: { min: 240, max: 620 }, gravityY: -120, blendMode: 'ADD' });
    this.eSmoke = em('fx-smoke', { speed: { min: 20, max: 90 }, angle: { min: 200, max: 340 }, scale: { start: 0.16, end: 0.5 }, alpha: { start: 0.34, end: 0 }, lifespan: { min: 260, max: 560 }, tint: 0xb8a8c0 }, 9);
    this.eWisp = em('fx-glow', { speedY: { min: -130, max: -50 }, speedX: { min: -30, max: 30 }, scale: { start: 0.3, end: 0 }, alpha: { start: 0.7, end: 0 }, lifespan: { min: 300, max: 700 }, tint: 0x9a45ff, blendMode: 'ADD' }, 13);
    this.eFlame = em('fx-glow', { speed: { min: 330, max: 620 }, scale: { start: 0.35, end: 1.25 }, alpha: { start: 0.75, end: 0 }, lifespan: { min: 300, max: 520 }, tint: [0xff7ae0, 0xb04aff, 0xffc0f0], blendMode: 'ADD' });
    const fl = fxTexture(scene, 'flame', 0x7a2cff); const fo = (a, l, add) => ({ speedY: { min: -150, max: -50 }, speedX: { min: -26, max: 26 }, scaleX: { start: 0.56, end: 0.08 }, scaleY: { start: 0.42, end: 0.3 }, rotate: { min: -16, max: 16 }, alpha: { start: a, end: 0 }, lifespan: { min: l, max: l * 1.7 }, blendMode: add ? 'ADD' : 'NORMAL' });
    this.eAura = em(fl, fo(0.85, 260), 13); this.eAuraF = em(fl, fo(0.32, 170, 1), 15);
    this.trailG = scene.add.graphics().setDepth(21).setBlendMode(ADD); this.markG = scene.add.graphics().setDepth(8).setBlendMode(ADD);
  }
  n(x) { return Math.max(1, Math.round(x * this.k)); }
  emit(e, n, x, y, tint) { if (tint !== undefined) e.setParticleTint(tint); e.emitParticleAt(x, y, this.n(n)); }
  sparks(x, y, dir, color, n = 8) { this.emit(this.eSpark, n, x, y, color); }
  burst(x, y, color, n = 12) { this.emit(this.eGlow, n, x, y, color); }
  dust(x, y, n = 3) { this.emit(this.eSmoke, n, x, y - 4); }
  /** Edge of the hunting dark. */
  dread(x, y) { this.eDread ||= this.s.add.particles(0, 0, 'fx-flame-' + 0x7a2cff, { emitting: false, speedX: { min: 20, max: 150 }, speedY: { min: -60, max: 60 }, rotate: { min: 50, max: 130 }, scale: { start: 1, end: 0.2 }, alpha: { start: 0.9, end: 0 }, lifespan: { min: 260, max: 600 } }).setDepth(35); this.eDread.emitParticleAt(x, y, 1); }
  wisp(x, y) { this.eWisp.emitParticleAt(x, y, 1); }
  /** Burning violet aura around a fighter. k = strength. */
  aura(x, y, h, k = 1) { const n = this.n(k * 2.4); for (let i = 0; i < n; i++) this.eAura.emitParticleAt(x + (Math.random() - 0.5) * 58 * Math.max(0.7, k), y - 4 - Math.random() * h * 0.8, 1); if (Math.random() < 0.35 * k) this.eAuraF.emitParticleAt(x + (Math.random() - 0.5) * 44, y - Math.random() * h * 0.6, 1); }
  /** Big painted crescent (or spear of light) that follows the attacker. */
  slash(ent, clip, color, sec, reach = 90) {
    const S = SWEEP[clip]; if (!S || ent.rig.beast) return; const life = sec + 0.13; const add = (o) => { const key = fxTexture(this.s, S.spear ? 'spear' : 'slash', color); const m = this.s.add.image(0, 0, key).setDepth(o.back || S.spear ? ent.rig.depth - 0.3 : 21); const g = this.s.add.image(0, 0, key).setBlendMode(ADD).setDepth(22); if (S.spear) for (const i of [m, g]) i.setOrigin(0.62, 0.5); else for (const i of [m, g]) i.setOrigin(150 / 360, 0.5); this.slashes.push({ ent, S, m, g, t: 0, life, k: reach / 88, ...o }); }; add({}); if (S.both) add({ back: true });
  }
  flame(x, y, face) { this.eFlame.ops.angle.loadConfig({ angle: face > 0 ? { min: -14, max: 20 } : { min: 160, max: 194 } }); this.eFlame.emitParticleAt(x, y, this.n(3)); }
  /** The Stone Guardian's ray, drawn fresh every frame. */
  beam(x, y, x2, y2) { this.beams.push([x, y, x2, y2]); this.sparks(x2, y2 - 4, 0, 0x8fffe6, 4); if (Math.random() < 0.4) this.dust(x2, y2, 2); }
  /** Hot air (or wind) that carries a gliding Kael. */
  draft(x, y) { this.eDraft ||= this.s.add.particles(0, 0, 'fx-glow', { emitting: false, speedY: { min: -330, max: -190 }, speedX: { min: -14, max: 14 }, scaleX: { start: 0.07, end: 0.02 }, scaleY: { start: 0.8, end: 0.3 }, alpha: { start: 0.55, end: 0 }, lifespan: { min: 500, max: 950 }, blendMode: 'ADD', tint: 0xffd9a0 }).setDepth(7); this.eDraft.emitParticleAt(x, y, 1); }
  img(key, x, y, color, depth = 31) { return this.s.add.image(x, y, key).setTint(color).setBlendMode(ADD).setDepth(depth); }
  tw(o, props, ms, ease = 'Cubic.Out') { this.s.tweens.add({ targets: o, ...props, duration: ms, ease, onComplete: () => o.destroy() }); }
  ring(x, y, color, r = 100, ms = 380) { const i = this.img('fx-ring', x, y, color).setScale(0.1); this.tw(i, { scale: r / 28, alpha: 0 }, ms); }
  flash(x, y, color, size = 2, ms = 160) { const i = this.img('fx-glow', x, y, color).setScale(size); this.tw(i, { scale: size * 0.3, alpha: 0 }, ms); }
  hit(x, y, dir, color, big) { this.sparks(x, y, dir, color, big ? 20 : 11); this.flash(x, y, color, big ? 2.6 : 1.5, 130); const c = this.img('fx-spark', x, y, color).setScale(big ? 1.3 : 0.8, big ? 2.9 : 1.9).setRotation(Math.random() * 3.1); this.tw(c, { scaleY: 0.2, scaleX: 0.2, alpha: 0 }, big ? 220 : 150); }
  parry(x, y) { this.sparks(x, y, 1, 0xfff0b0, 30); this.flash(x, y, 0xfff0c0, 5, 220); this.ring(x, y, 0xfff0b0, 90, 300); const s = this.img('fx-star', x, y, 0xffffff).setScale(1.2); this.tw(s, { scale: 3, alpha: 0, rotation: 0.7 }, 260); }
  /** Soul Link: threads of light run from a broken enemy to Kael. */
  link(x, y, p) { for (let i = 0; i < this.n(16); i++) { const m = this.img(i % 3 ? 'fx-glow' : 'fx-star', x + (Math.random() - 0.5) * 50, y + (Math.random() - 0.5) * 60, i % 2 ? 0xff7ac8 : 0xb26bff).setScale(0.32); this.s.tweens.add({ targets: m, delay: i * 18, x: p.x, y: p.cy, scale: 0.1, duration: 330, ease: 'Quad.In', onComplete: () => m.destroy() }); } }
  impact(x, y, color) { this.dust(x, y, 14); this.sparks(x, y - 6, 0, color, 14); const r = this.img('fx-ring', x, y - 2, color).setScale(0.2, 0.05); this.tw(r, { scaleX: 4.4, scaleY: 0.7, alpha: 0 }, 340); this.flash(x, y - 8, color, 2.6, 180); }
  nova(x, y, color, k = 1) { this.ring(x, y, color, 330 * k, 620); this.ring(x, y, 0xffffff, 210 * k, 420); this.flash(x, y, color, 11 * k, 480); this.burst(x, y, color, 46 * k); this.sparks(x, y, 0, color, 34 * k); }
  number(x, y, txt, color, size = 1) {
    let t = this.pool.pop(); if (!t) t = this.s.add.text(0, 0, '', { fontFamily: 'Cinzel, serif', fontSize: '44px', fontStyle: 'bold', stroke: '#120818', strokeThickness: 9 }).setOrigin(0.5).setDepth(50);
    const k = 0.42 * size; t.setText(txt).setColor(color).setPosition(x, y).setScale(k * 1.7).setAlpha(1).setVisible(true).setActive(true); this.s.tweens.add({ targets: t, scale: k, duration: 130, ease: 'Back.Out' }); this.s.tweens.add({ targets: t, y: y - 42, alpha: 0, delay: 240, duration: 520, onComplete: () => { t.setVisible(false); this.pool.push(t); } });
  }
  alert(e) { this.number(e.x, e.y - e.h - 14, '!', '#ffd166', 1.8); }
  /** Yellow = can be blocked or parried. Red = must be dodged. */
  telegraph(e, red, sec) { this.tele.push({ e, red, t: 0, sec, img: this.img('fx-star', 0, 0, red ? 0xff3a3a : 0xffe27a, 32), g: this.img('fx-glow', 0, 0, red ? 0xff2a2a : 0xffc84a, 31) }); }
  marker(x, y, sec) { this.tele.push({ x, y, t: 0, sec }); }
  trail(ent, sec, color, wide) { this.trails.push({ ent, t: sec, color, wide, pts: [], fade: 0.12 }); }
  update(dt) {
    const g = this.trailG.clear();
    for (const t of this.trails) {
      t.t -= dt; if (t.t > 0 && t.ent.rig.out.pts) { const a = t.ent.rig.at('tip'); const b = t.ent.rig.at('mid'); const l = t.pts[t.pts.length - 1]; if (l) for (let i = 1; i <= 3; i++) { const k = i / 4; t.pts.push({ ax: l.ax + (a.x - l.ax) * k, ay: l.ay + (a.y - l.ay) * k, bx: l.bx + (b.x - l.bx) * k, by: l.by + (b.y - l.by) * k, t: l.t * (1 - k) }); } t.pts.push({ ax: a.x, ay: a.y, bx: b.x, by: b.y, t: 0 }); }
      for (const p of t.pts) p.t += dt; t.pts = t.pts.filter((p) => p.t < 0.13);
      for (let i = 1; i < t.pts.length; i++) { const p = t.pts[i - 1]; const q = t.pts[i]; const k = 1 - q.t / 0.13; const mx = (a, b) => a + (b - a) * (1 - k * 0.9); g.fillStyle(t.color, 0.5 * k).fillPoints([{ x: p.ax, y: p.ay }, { x: q.ax, y: q.ay }, { x: mx(q.ax, q.bx), y: mx(q.ay, q.by) }, { x: mx(p.ax, p.bx), y: mx(p.ay, p.by) }], true); g.lineStyle(t.wide ? 4.5 : 2.6, 0xffffff, 0.85 * k).lineBetween(p.ax, p.ay, q.ax, q.ay); }
    }
    this.trails = this.trails.filter((t) => t.t > 0 || t.pts.length);
    this.slashes = this.slashes.filter((q) => {
      q.t += dt; const u = q.t / q.life; const { S, ent } = q; if (u >= 1 || ent.dead) { q.m.destroy(); q.g.destroy(); return false; }
      const e = 1 - (1 - Math.min(1, u * 1.7)) ** 3; const f = ent.face * (q.back ? -1 : 1); const z = (ent.scale || 1) * q.k; const al = u < 0.12 ? u / 0.12 : u > 0.5 ? (1 - u) / 0.5 : 1; const x = ent.x; const y = ent.y - (S.y || 64) * (ent.scale || 1);
      for (const i of [q.m, q.g]) {
        if (S.spear) { i.setPosition(x + f * ((S.dim ? -30 : 34) + 40 * e) * z, y).setScale(f * z * (0.3 + 0.16 * e), z * 0.42 * (1 - u * 0.55)); } else { const r = S.a + (S.b - S.a) * e; const s = z * S.s * (0.36 + 0.15 * e); i.setPosition(x + f * 12 * z, y).setRotation(r * f).setScale(f * s, s * (S.q || 1) * (S.up ? -1 : 1)); }
      }
      q.m.setAlpha(al * (S.dim ? 0.6 : 1)); q.g.setAlpha(al * (S.spear ? 0.3 : 0.16)); return true;
    });
    for (const [x, y, x2, y2] of this.beams) for (const [k, c, a] of [[26, 0x1f9a88, 0.35], [13, 0x5affdc, 0.7], [5, 0xffffff, 1]]) { g.lineStyle(k, c, a).lineBetween(x, y, x2, y2); g.fillStyle(c, a).fillEllipse(x2, y2, k * 3.4, k * 1.5); } this.beams = [];
    const m = this.markG.clear();
    this.tele = this.tele.filter((t) => {
      t.t += dt; const k = t.e ? t.e.st / (t.e.wT || t.sec) : t.t / t.sec;
      if (!t.e) { if (k >= 1) return false; m.fillStyle(0xff3a4a, 0.2 + 0.25 * k).fillEllipse(t.x, t.y - 2, (60 + 120 * k), 13); m.lineStyle(2.5, 0xff8a8a, 0.9).strokeEllipse(t.x, t.y - 2, 180, 17); return true; }
      if (k >= 1 || t.e.dead || t.e.state !== 'windup') { t.img.destroy(); t.g.destroy(); return false; }
      const p = t.e.rig.at(t.e.rig.beast ? 'eye' : 'tip'); const pop = k < 0.3 ? k / 0.3 : 1 - (k - 0.3) * 0.6; const z = (t.red ? 1.25 : 1) * (t.e.boss ? 1.7 : 1); t.img.setPosition(p.x, p.y).setScale(pop * z * 0.95).setRotation(t.t * 3); t.g.setPosition(p.x, p.y).setScale(pop * z * 1.35).setAlpha(0.7);
      if (t.red) { m.lineStyle(3, 0xff3a3a, 0.35 + 0.4 * k).strokeEllipse(t.e.x, t.e.y - 1, t.e.w * 2.1, 13); } return true;
    });
  }
}
