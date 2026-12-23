// The running mission: level, physics, encounters, triggers and results.
// `step(dt, intent)` is the whole simulation. It never reads the keyboard or the screen.
import { Fx, fxTexture } from './Fx.js';
import { Loot } from './LootSystem.js';
import { BossPhases } from './BossPhaseSystem.js';
import { Audio } from './AudioSystem.js';
import { Save } from './SaveSystem.js';
import { Progression } from './CharacterProgressionSystem.js';
import { Inventory } from './InventorySystem.js';
import { Player } from '../entities/Player.js';
import { Enemy } from '../entities/Enemy.js';
import { Ally } from '../entities/Ally.js';
import { overlap } from '../entities/Fighter.js';
import { RigView } from '../art/RigView.js';
import { AnimationController } from './AnimationController.js';
import { MISSIONS } from '../data/missions.js';
import { ENEMIES, DIFFICULTY } from '../data/enemies.js';
import { BOSSES } from '../data/bosses.js';
import { TALK } from '../data/story.js';
import { paintGround, paintPlatform, paintSpikes, paintProp, paintChest, paintPiston, THEME_PROPS, PROPS, rng, GS } from '../art/Scenery.js';

const GRAV = 2000; const RANK = { normal: 0, hard: 1, nightmare: 2 };
const NONE = { x: 0 };
export class World {
  constructor(scene, id, ui) {
    this.scene = scene; this.ui = ui; const M = (this.mission = structuredClone(MISSIONS.find((m) => m.id === id))); const d = Save.data.difficulty; this.diff = { ...DIFFICULTY[d], id: d, parry: { normal: 0.21, hard: 0.17, nightmare: 0.13 }[d] };
    Object.assign(this, { time: 0, enemies: [], shots: [], drops: [], timers: [], mode: 'play', stop: 0, slowT: 0, slowK: 1, trauma: 0, enc: null, done: new Set(), said: new Set(), hinted: new Set(), bounds: null, shadowK: 0, echoT: 0, hold: 0, chase: null, ended: false, focus: null, floor: true });
    this.stat = { parries: 0, potions: 0, combo: 0, falls: 0, deaths: 0, kills: 0, taken: 0, chests: 0, memory: false, secs: 0, xp: 0, gold: 0 };
    Progression.refillPotions(); this.fx = new Fx(scene, Save.settings.quality === 'low'); this.build(M); this.player = new Player(this, 230, 440); this.check = { x: 230, y: 440 };
    if (M.ally) this.ally = new Ally(this, M.ally, 150, 440);
    if (M.npcAtExit) this.npc = { rig: new RigView(scene, M.npcAtExit, 11), anim: new AnimationController(), x: M.exit - 90, y: 440 };
    this.placeSleepers();
  }
  // ------------------------------------------------------------ level
  build(M) {
    const s = this.scene; const r = rng(M.num * 97); const tx = (key, f) => { if (!s.textures.exists(key)) s.textures.addCanvas(key, f()); return key; }; this.keys = [];
    const put = (key, f, x, y, depth) => { this.keys.push(key); return s.add.image(x, y, tx(key, f)).setOrigin(0).setScale(1 / GS).setDepth(depth); };
    this.solids = []; this.plats = []; this.spikes = [];
    const block = (x, y, w, h, n) => { this.solids.push({ x, y, w, h }); for (let o = 0; o < w; o += 500) { const k = Math.min(500, w - o); put(`g-${M.id}-${n}-${o}`, () => paintGround(M.theme, k, h, n * 31 + o), x + o, y - 14, 0); } };
    M.ground.forEach(([a, b, y = 440], i) => block(a, y, b - a, 640 - y, i)); M.solids.forEach(([x, y, w, h], i) => block(x, y, w, h, 50 + i));
    M.plats.forEach(([x, y, w]) => { this.plats.push({ x, y, w }); put(`p-${M.theme}-${w}`, () => paintPlatform(M.theme, w), x - 15, y - 15, 1); });
    (M.crumble || []).forEach(([x, y, w]) => { const p = { x, y, w, y0: y, soft: 0 }; this.plats.push(p); p.img = put(`p-${M.theme}-${w}`, () => paintPlatform(M.theme, w), x - 15, y - 15, 1).setTint(0xc8b8b0); });
    // stone lifts: [x, y, width, moveX, moveY, seconds]
    this.lifts = (M.lifts || []).map(([x, y, w, dx, dy, T]) => { const p = { x, y, w, x0: x, y0: y, dx, dy, T, lift: true, mx: 0, my: 0 }; this.plats.push(p); p.img = put(`p-${M.theme}-${w}`, () => paintPlatform(M.theme, w), x - 15, y - 15, 1).setTint(0xb8fff0); p.glow = s.add.image(x + w / 2, y + 16, 'fx-glow').setTint(0x5affdc).setBlendMode('ADD').setAlpha(0.4).setScale(w / 60, 0.8).setDepth(1); return p; });
    // pistons: [x, width, seconds, start]
    this.pistons = (M.pistons || []).map(([x, w, T, o]) => { const q = { x, y: -400, w, h: 620, T, o, piston: true, top: -400 }; this.solids.push(q); q.img = put(`pst-${w}`, () => paintPiston(M.theme, w), x - 6, q.y, 2); q.mark = s.add.image(x + w / 2, 438, 'fx-glow').setTint(0xff4a3a).setBlendMode('ADD').setScale(w / 34, 0.5).setAlpha(0).setDepth(7); return q; });
    this.shadowImgs = M.shadow.map(([x, y, w]) => { this.plats.push({ x, y, w, shadow: true }); return put(`p-shadow-${w}`, () => paintPlatform(M.theme, w, true), x - 15, y - 15, 3); });
    M.spikes.forEach(([x, w, y = 440]) => { this.spikes.push({ x, y, w }); put(`spk-${w}`, () => paintSpikes(w), x, y - 24, 1); });
    const names = THEME_PROPS[M.theme]; let i = 0; M.ground.forEach(([a, b, y = 440]) => { for (let x = a + 60 + r() * 60; x < b - 60; x += 130 + r() * 190) { if (this.pistons.some((q) => x > q.x - 60 && x < q.x + q.w + 60) || (M.drafts || []).some((q) => x > q[0] - 50 && x < q[0] + q[1] + 50) || M.solids.some((q) => x > q[0] - 60 && x < q[0] + q[2] + 60) || M.spikes.some((q) => x > q[0] - 50 && x < q[0] + q[1] + 50)) continue; const n = names[i++ % names.length]; const key = `prop-${M.theme}-${n}`; this.keys.push(key); const k = 0.9 + r() * 0.3; s.add.image(x, y + 4, tx(key, () => paintProp(n, M.theme))).setOrigin(0.5, 1).setScale(k / GS).setDepth(-5 + r()); if (n === 'brazier' || n === 'house') this.fire(x, y - (n === 'house' ? 150 : 48) * k, n === 'house'); if (PROPS[n] && (n === 'lamp' || n === 'candles' || n === 'crystal' || n === 'shroom')) { const g = s.add.image(x, y - 40, 'fx-glow').setBlendMode('ADD').setTint({ lamp: 0xffc070, candles: 0xffb050, crystal: 0xb050ff, shroom: 0x50ffc0 }[n]).setAlpha(0.22).setScale(3.4).setDepth(-3); s.tweens.add({ targets: g, alpha: 0.34, scale: 3.9, duration: 900 + r() * 900, yoyo: true, repeat: -1 }); } } });
    tx('chest0', () => paintChest(false)); tx('chest1', () => paintChest(true)); this.chests = M.chests.map(([x, y, loot], k) => ({ x, y, loot, k, img: s.add.image(x, y + 2, 'chest0').setOrigin(0.5, 1).setScale(1 / 3).setDepth(4), open: false }));
    const [mx, my, mid] = M.memory; this.mem = { x: mx, y: my - 38, id: mid, img: s.add.image(mx, my - 38, 'fx-star').setTint(0x9fe8ff).setBlendMode('ADD').setDepth(17), glow: s.add.image(mx, my - 38, 'fx-glow').setTint(0x59c8ff).setBlendMode('ADD').setAlpha(0.6).setScale(1.8).setDepth(16) };
    this.exitImg = s.add.image(M.exit, 440, 'fx-glow').setTint(0xffe0a8).setBlendMode('ADD').setDepth(6).setScale(2.4, 9).setAlpha(0.15);
  }
  fire(x, y, big) { this.scene.add.particles(x, y, 'fx-glow', { x: { min: big ? -34 : -9, max: big ? 34 : 9 }, speedY: { min: -130, max: -50 }, speedX: { min: -16, max: 16 }, scale: { start: big ? 0.8 : 0.42, end: 0 }, alpha: { start: 0.6, end: 0 }, lifespan: { min: 380, max: 900 }, tint: [0xff7a2c, 0xffb04a, 0xff5a2c], blendMode: 'ADD', frequency: big ? 65 : 75 }).setDepth(-4); }
  /** Frees the textures that only this level used. */
  /** Frees the ground pictures and the big beasts of this mission. */
  dispose() { for (const k of Object.keys(this.scene.textures.list)) if (/^(bs:|fx-dread|camp-g-|story-g-)/.test(k)) this.scene.textures.remove(k); for (const k of new Set(this.keys)) if (this.scene.textures.exists(k)) this.scene.textures.remove(k); }
  // ------------------------------------------------------------ helpers
  after(sec, fn) { this.timers.push({ t: sec, fn }); }
  shake(n) { if (Save.settings.shake) this.trauma = Math.min(1, this.trauma + n); }
  hitstop(s) { this.stop = Math.max(this.stop, s); }
  /** Time Echo: enemies and arrows slow down, Kael does not. */
  echo() { this.echoT = 1.6; Audio.play('echo'); this.fx.ring(this.player.x, this.player.cy, 0x9fdcff, 260, 520); this.fx.flash(this.player.x, this.player.cy, 0x9fdcff, 7, 260); }
  slow(k, sec) { this.slowK = k; this.slowT = sec; }
  /** Rising air at this place? Only a gliding Kael feels it. */
  draftAt(x, y) { return (this.mission.drafts || []).some(([a, w, top]) => x > a && x < a + w && y > top); }
  tokens() { return this.enemies.filter((e) => !e.dead && !e.boss && (e.state === 'windup' || e.state === 'active')).length; }
  clampX(x) { const b = this.bounds; return b ? Math.max(b.l + 24, Math.min(b.r - 24, x)) : Math.max(20, Math.min(this.mission.width - 20, x)); }
  nearest(x, y, range, face = 0) { let best = null; let bd = range; for (const e of this.enemies) { if (e.dead || e.state === 'spawn' || e.state === 'sleep' || e.alpha < 0.3) continue; let d = Math.abs(e.x - x) - e.w / 3 + Math.abs(e.y - y) * 0.6; if (face && Math.sign(e.x - x) !== face) d += 120; if (d < bd) { bd = d; best = e; } } return best; }
  floorAt(x, y) { let f = 9999; for (const s of this.solids) if (x >= s.x && x <= s.x + s.w && s.y >= y - 4) f = Math.min(f, s.y); for (const p of this.plats) if (!p.shadow && x >= p.x && x <= p.x + p.w && p.y >= y - 4) f = Math.min(f, p.y); return f; }
  groundAhead(b, dir, d = 34) { const x = b.x + dir * (b.w / 2 + d); if (this.bounds && (x < this.bounds.l || x > this.bounds.r)) return true; const f = this.floorAt(x, b.y - 70); return f < b.y + (b.onOneway ? 12 : 90) && !this.spikes.some((s) => x > s.x - 20 && x < s.x + s.w + 20 && Math.abs(s.y - f) < 5); }
  onSpikes(b) { return this.spikes.some((s) => b.x > s.x - 24 && b.x < s.x + s.w + 24 && Math.abs(b.y - s.y) < 30); }
  setShadow(on) { this.shadow = on; }
  physics(b, dt) {
    b.vy = Math.min(1100, b.vy + GRAV * b.grav * dt); b.x += b.vx * dt; b.hitWall = false; const hw = b.w / 2;
    for (const s of this.solids) if (b.y > s.y + 3 && b.y - b.h < s.y + s.h && b.x + hw > s.x && b.x - hw < s.x + s.w) { b.x = b.x < s.x + s.w / 2 ? s.x - hw : s.x + s.w + hw; b.hitWall = true; }
    const lim = this.bounds || { l: 0, r: this.mission.width }; if (b.x - hw < lim.l) { b.x = lim.l + hw; b.hitWall = true; } else if (b.x + hw > lim.r) { b.x = lim.r - hw; b.hitWall = true; }
    const prev = b.y; b.y += b.vy * dt; b.onGround = false; b.onOneway = false; b.solidGround = false; b.on = null; const fw = hw * 0.75;
    if (b.vy >= 0) {
      for (const s of this.solids) if (b.x + fw > s.x && b.x - fw < s.x + s.w && prev <= s.y + 3 && b.y >= s.y) { b.y = s.y; b.onGround = true; b.solidGround = b.x > s.x + 4 && b.x < s.x + s.w - 4; }
      if (!b.onGround && b.drop <= 0) for (const p of this.plats) { if (p.shadow && (b !== this.player || !b.shadow)) continue; if (b.x + fw > p.x && b.x - fw < p.x + p.w && prev <= p.y + 3 && b.y >= p.y) { b.y = p.y; b.onGround = b.onOneway = true; b.on = p; } }
      if (b.onGround) b.vy = 0;
    }
  }
  // ------------------------------------------------------------ projectiles
  arrow(x, y, vx, vy, dmg) { this.shots.push({ kind: 'arrow', x, y, vx, vy, dmg, t: 0, life: 2.2, img: this.scene.add.image(x, y, 'fx-spark').setTint(0xffe27a).setScale(0.75, 0.95).setDepth(18) }); }
  wave(x, y, dir, { dmg, friendly = false, color }) { this.shots.push({ kind: 'wave', x, y, vx: dir * (friendly ? 640 : 430), vy: 0, dmg, friendly, t: 0, life: friendly ? 0.6 : 1.05, hit: new Set(), color: color || 0xd070ff, img: this.scene.add.image(x, y, 'fx-spark').setTint(color || 0xd070ff).setBlendMode('ADD').setScale(5, 1.5).setOrigin(0.5, 0.86).setDepth(18) }); }
  /** A slow seeking orb. A parry turns it against its maker. */
  orb(x, y, dmg) { this.shots.push({ kind: 'orb', x, y, vx: Math.sign(this.player.x - x) * 190, vy: -40, dmg, t: 0, life: 3.6, turn: { normal: 2.1, hard: 2.7, nightmare: 3.3 }[this.diff.id], img: this.scene.add.image(x, y, 'fx-glow').setTint(0x5affdc).setBlendMode('ADD').setScale(1.1).setDepth(18) }); }
  /** A thrown stone. Parry it and it flies back. */
  boulder(x, y, vx, vy, dmg) { this.shots.push({ kind: 'boulder', x, y, vx, vy, dmg, t: 0, life: 3, img: this.scene.add.image(x, y, fxTexture(this.scene, 'rock', 0)).setScale(0.5).setDepth(18) }); }
  shard(x, dmg) { this.fx.marker(x, 440, 0.8); this.shots.push({ kind: 'shard', x, y: -120, vx: 0, vy: 0, dmg, t: 0, wait: 0.55, life: 3, img: this.scene.add.image(x, -120, 'fx-spark').setTint(0xf0e0ff).setScale(2.6, 1.7).setDepth(18) }); }
  clearShots() { for (const s of this.shots) if (!s.friendly) { s.img.destroy(); s.dead = true; } this.shots = this.shots.filter((s) => !s.dead); }
  stepShots(dt) {
    const p = this.player; this.shots = this.shots.filter((s) => {
      s.t += dt; if (s.wait > 0) { s.wait -= dt; return true; } let gone = s.t > s.life;
      if (s.kind === 'arrow') { s.vy += 110 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.img.setRotation(Math.atan2(s.vy, s.vx) + Math.PI / 2); if (this.solids.some((q) => s.x > q.x && s.x < q.x + q.w && s.y > q.y && s.y < q.y + q.h) || s.y > 660) { this.fx.dust(s.x, s.y, 2); gone = true; } } else if (s.kind === 'orb') { const to = s.friendly ? this.nearest(s.x, s.y, 700) : p; if (to) { const v = Math.hypot(s.vx, s.vy); const a = Math.atan2(s.vy, s.vx); let d = Math.atan2(to.cy - s.y, to.x - s.x) - a; d = Math.atan2(Math.sin(d), Math.cos(d)); const n = a + Math.max(-s.turn * dt, Math.min(s.turn * dt, d)) * (s.friendly ? 4 : 1); const V = Math.min(s.friendly ? 620 : 330, v + 130 * dt); s.vx = Math.cos(n) * V; s.vy = Math.sin(n) * V; } s.x += s.vx * dt; s.y += s.vy * dt; s.img.setScale(1.1 + Math.sin(s.t * 14) * 0.15); if (Math.random() < 0.4) this.fx.burst(s.x, s.y, s.friendly ? 0xb26bff : 0x5affdc, 1); if (this.floorAt(s.x, s.y - 20) < s.y || gone) { gone = true; this.fx.burst(s.x, s.y, 0x5affdc, 8); } } else if (s.kind === 'boulder') { s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.img.rotation += s.vx * dt * 0.012; if (s.y > this.floorAt(s.x, 300) - 16) { gone = true; this.fx.impact(s.x, s.y + 16, 0xd8e8e0); this.fx.dust(s.x, s.y, 10); this.shake(0.3); Audio.play('slam'); } } else if (s.kind === 'wave') { s.x += s.vx * dt; const f = this.floorAt(s.x, s.y - 30); if (Math.abs(f - s.y) > 40 || this.solids.some((q) => s.x > q.x && s.x < q.x + q.w && s.y > q.y + 4)) gone = true; s.img.setScale(5 + Math.sin(s.t * 40), 1.5 + Math.sin(s.t * 30) * 0.25).setAlpha(Math.min(1, (s.life - s.t) * 5)); if (Math.random() < 0.6) this.fx.dust(s.x, s.y, 1); } else { s.vy += 2600 * dt; s.y += s.vy * dt; if (s.y >= 440) { gone = true; this.fx.impact(s.x, 440, 0xf0e0ff); this.shake(0.12); Audio.play('land'); } }
      const big = s.kind === 'boulder' ? 26 : 13; const r = s.kind === 'orb' || s.kind === 'boulder' ? { l: s.x - big, r: s.x + big, t: s.y - big, b: s.y + big } : s.kind === 'wave' ? { l: s.x - 20, r: s.x + 20, t: s.y - 56, b: s.y } : { l: s.x - 11, r: s.x + 11, t: s.y - 14, b: s.y + 14 };
      if (s.friendly) { for (const e of this.enemies) if (!e.dead && !s.hit.has(e.id) && overlap(r, e.box())) { s.hit.add(e.id); e.takeHit({ dmg: Math.round(s.dmg), poise: s.kind === 'boulder' ? 320 : 18, kb: 180, type: s.kind === 'boulder' ? 'stone' : 'shadow', x: s.x - s.vx, dir: Math.sign(s.vx) }); if (s.kind !== 'wave') gone = true; } } else if (!s.spent && overlap(r, p.box())) { const res = p.receive({ dmg: s.dmg, x: s.x - s.vx * 0.1, dir: Math.sign(s.vx) || 1, unblockable: s.kind === 'wave' || s.kind === 'shard', shadow: s.kind !== 'arrow' && s.kind !== 'boulder' }); if (res === 'parry') { s.friendly = true; s.hit = new Set(); s.dmg *= 2.2; s.t = 0; if (s.kind === 'boulder' && this.boss && !this.boss.dead) { const st = Save.data.stats; st.returned = (st.returned || 0) + 1; const T = 0.42; s.vx = (this.boss.x - s.x) / T; s.vy = (this.boss.cy - s.y) / T - 450 * T; s.dmg = Math.max(s.dmg, this.player.stats.atk * 5); } else { s.vx *= -1.5; s.vy = -20; } s.img.setTint(0xb26bff); } else if (res !== 'evade') { if (s.kind === 'wave') s.spent = true; else gone = true; } }
      s.img.setPosition(s.x, s.y); if (gone) s.img.destroy(); return !gone;
    });
  }
  // ------------------------------------------------------------ story and encounters
  talk(id, cb) { if (!id || this.said.has(id)) { cb?.(); return; } this.said.add(id); this.mode = 'talk'; this.ui.dialogue(TALK[id], () => { this.mode = 'play'; cb?.(); }); }
  spawn([type, x, min, y]) { if (min && RANK[this.diff.id] < RANK[min]) return; const e = new Enemy(this, ENEMIES[type], x, y || Math.min(440, this.floorAt(x, 330))); this.enemies.push(e); this.fx.burst(x, e.cy, 0x9a45ff, 16); this.fx.ring(x, e.cy, 0x9a45ff, 60); }
  /** Bosses and statues stand in the level from the start. */
  placeSleepers() { this.mission.encounters.forEach((e) => { if (this.done.has(e)) return; if (e.boss) this.placeBoss(e); for (const [type, x, min] of e.statues || []) { if (min && RANK[this.diff.id] < RANK[min]) continue; const q = new Enemy(this, ENEMIES[type], x, this.floorAt(x, 330)); q.set('sleep'); q.alpha = 1; q.inv = 0; q.group = e; q.face = x > (e.l + e.r) / 2 ? -1 : 1; this.enemies.push(q); } }); }
  stepMachines(dt) {
    const riders = [this.player, ...this.enemies, ...(this.ally ? [this.ally] : [])];
    for (const p of this.lifts) { const k = (1 - Math.cos((this.time / p.T) * 6.283)) / 2; const x = p.x0 + p.dx * k; const y = p.y0 + p.dy * k; const mx = x - p.x; const my = y - p.y; p.x = x; p.y = y; for (const b of riders) if (b.on === p) { b.x += mx; b.y += my; } p.img.setPosition(x - 15, y - 15); p.glow.setPosition(x + p.w / 2, y + 16); }
    for (const q of this.pistons) {
      const t = (this.time + q.o) % q.T; const wait = q.T - 2.1; const was = q.y; const down = 440 - q.h; let y = q.top; if (t < wait) y = q.top; else if (t < wait + 0.6) y = q.top + Math.sin(t * 80) * 1.5; else if (t < wait + 0.72) y = q.top + (down - q.top) * ((t - wait - 0.6) / 0.12); else if (t < wait + 1.2) y = down; else y = down + (q.top - down) * ((t - wait - 1.2) / 0.9);
      const falls = t >= wait + 0.6 && t < wait + 0.74; q.warn = t >= wait - 0.1 && t < wait + 0.74; q.y = y; q.img.y = y; q.mark.setAlpha(q.warn ? 0.4 + Math.sin(t * 30) * 0.2 : 0); const near = Math.abs(q.x - this.player.x) < 700;
      if (falls) for (const b of riders) if (!b.dead && b !== this.ally && b.x + b.w * 0.4 > q.x && b.x - b.w * 0.4 < q.x + q.w && b.y - b.h < y + q.h && b.y > 300) { const dir = b.x < q.x + q.w / 2 ? -1 : 1; if (b === this.player) { b.x = dir < 0 ? q.x - b.w / 2 - 2 : q.x + q.w + b.w / 2 + 2; if (b.inv <= 0 || b.state !== 'dash') { b.inv = 0; b.receive({ dmg: b.stats.maxHp * 0.28, x: q.x + q.w / 2, dir, unblockable: true, kb: 320 }); } } else if (!b.boss && !b.squashed) { b.squashed = this.time; b.takeHit({ dmg: Math.round(b.maxHp * 0.55), poise: 200, kb: 200, type: 'heavy', x: q.x + q.w / 2, dir }); } }
      if (was < down && y >= down) { if (near) { this.shake(0.3); Audio.play('slam'); } this.fx.impact(q.x + q.w / 2, 440, 0xffc890); }
    }
    for (const e of this.enemies) if (e.squashed && this.time - e.squashed > 1) e.squashed = 0;
    for (const [x, w, top] of this.mission.drafts || []) if (Math.abs(x - this.player.x) < 900 && Math.random() < 0.35) this.fx.draft(x + Math.random() * w, Math.min(560, top + 60 + Math.random() * (560 - top)));
  }
  placeBoss(enc) { const b = new Enemy(this, BOSSES[enc.boss], enc.spawn, 440, true); b.face = -1; this.enemies.push(b); this.boss = b; }
  /** Stones that shake when stepped on, fall, and come back. */
  crumble(dt) {
    for (const p of this.plats) if (p.img) { if (p.soft === 0 && this.player.onOneway && Math.abs(this.player.y - p.y) < 3 && this.player.x > p.x - 12 && this.player.x < p.x + p.w + 12) { p.soft = 0.001; Audio.play('crack'); } if (!p.soft) continue; p.soft += dt; if (p.soft < 0.75) { p.img.setPosition(p.x - 15 + (Math.random() - 0.5) * 3, p.y0 - 15); if (Math.random() < 0.3) this.fx.dust(p.x + Math.random() * p.w, p.y0 + 14, 1); } else if (p.soft < 2.6) { p.y = 9999; p.img.y += dt * 620 * (p.soft - 0.6); p.img.setAlpha(Math.max(0, 1.6 - p.soft)); } else { p.soft = 0; p.y = p.y0; p.img.setPosition(p.x - 15, p.y0 - 15).setAlpha(1); } }
  }
  /** A wall of living dark that hunts the player to the right. */
  startChase([from, to, speed]) { this.chase = { x: from - 420, to, from, speed: speed * { normal: 1, hard: 1.08, nightmare: 1.16 }[this.diff.id] }; this.dread?.destroy(); this.dread = this.scene.add.image(0, 300, fxTexture(this.scene, 'dread', 0)).setOrigin(1, 0.5).setDisplaySize(1500, 1200).setDepth(34); const fall = this.mission.collapse; if (fall) this.dread.setTint(0x9ab0a8); this.ui.toast(fall ? 'RUN! The hall is falling' : 'RUN! The dark is coming', 'red'); this.ui.hint(fall ? 'collapse' : 'chase'); Audio.music('boss'); this.shake(0.8); Audio.play('roar'); }
  stepChase(dt) {
    const M = this.mission; const p = this.player; if (!this.chase) { if (M.chase && !this.chased && p.x > M.chase[0] && !this.enc) this.startChase(M.chase); return; }
    const c = this.chase; c.x += dt * (c.speed + Math.max(0, p.x - c.x - 520) * 0.9); this.dread.x = c.x + 70; for (let i = 0; i < 3; i++) { if (M.collapse) this.fx.dust(c.x + Math.random() * 60, 460 - Math.random() * 430, 3); else this.fx.dread(c.x - 20, 460 - Math.random() * 430); } if (Math.random() < dt * 5) this.shake(0.16);
    if (p.x > c.to) { this.chase = null; this.scene.tweens.add({ targets: this.dread, alpha: 0, x: c.x - 300, duration: 700 }); this.chased = true; Audio.music('calm'); this.fx.nova(c.x, 340, 0xb26bff); this.ui.toast(M.collapse ? 'You got out of the hall' : 'You outran the dark'); this.gainXp(40); p.heal(p.stats.maxHp * 0.2); this.check = { ...p.safe }; } else if (p.x < c.x + 20 && !p.dead) { p.hp -= Math.round(p.stats.maxHp * 0.25); this.stat.taken += Math.round(p.stats.maxHp * 0.25); this.ui.hurt(); Audio.play('hurt'); c.x -= 330; this.shake(0.7); p.vx = 420; if (p.hp <= 0) p.die(1); }
  }
  startEncounter(enc) {
    this.enc = enc; enc.wave = -1; this.bounds = { l: enc.l, r: enc.r }; const go = () => { Audio.music(enc.music || 'fight'); for (const e of this.enemies) if (e.group === enc) e.wake(); if (enc.boss) this.bossIntro(enc); else this.nextWave(); if (enc.hold) { this.hold = this.holdMax = enc.hold; this.ui.hint(enc.holdHint || 'hold'); } if (enc.nests) { enc.nests.forEach((x) => this.spawn(['nest', x])); this.ui.hint('nest'); } };
    if (enc.talk) this.talk(enc.talk, go); else go();
  }
  bossIntro() { const b = this.boss; this.focus = b; this.mode = 'cine'; BossPhases.intro(b); this.after(0.55, () => { Audio.play('roar'); this.shake(1); this.fx.nova(b.x, b.cy, 0xb26bff); this.ui.bossCard(b.def); }); this.introT = this.time + 0.35; this.introEnd = () => { this.mode = 'play'; this.focus = null; this.ui.bossBar(b); }; this.after(2.1, this.introEnd); }
  /** Any fighting button ends the boss entrance. */
  skipIntro() { if (this.introT > this.time) return; this.timers = this.timers.filter((t) => t.fn !== this.introEnd); this.introEnd(); }
  nextWave() { const enc = this.enc; enc.wave++; enc.waves[enc.wave].forEach((s) => this.spawn(s)); if (enc.awaken) this.after(5, () => { if (this.enc === enc) this.awaken(); }); }
  awaken() { if (this.awoke) return; this.awoke = true; this.player.castForm(true); }
  checkEncounter() {
    const enc = this.enc; if (!enc) { const p = this.player; const n = this.mission.encounters.find((e) => !this.done.has(e) && p.x > e.x && p.onGround); if (n) this.startEncounter(n); return; }
    if (enc.awaken && this.player.hp < this.player.stats.maxHp * 0.4) this.awaken();
    if (enc.hold && this.hold > 0 && this.mode === 'play') { this.hold -= this.dt; const n = this.enemies.filter((e) => !e.dead && e.state !== 'sleep').length; if (n < enc.crowd + RANK[this.diff.id] && !enc.pending) { enc.pending = true; this.after(1.3, () => { enc.pending = false; if (this.enc === enc && this.hold > 2) { enc.k = ((enc.k ?? -1) + 1) % enc.pool.length; this.spawn(enc.pool[enc.k]); } }); } if (this.hold <= 0) { this.enemies.forEach((e) => { if (!e.dead && e.state !== 'sleep') e.die(); }); this.fx.nova(this.player.x, this.player.cy, 0xffe0a0, 1.2); this.shake(0.8); Audio.play('burst'); } return; }
    if (enc.nests && this.mode === 'play') { const nests = this.enemies.filter((e) => !e.dead && e.def.nest); const foes = this.enemies.filter((e) => !e.dead && !e.def.nest).length; for (const q of nests) { q.birth = (q.birth ?? 4) - this.dt; if (q.birth <= 0 && foes < 2 + RANK[this.diff.id]) { q.birth = 6.5 - RANK[this.diff.id]; this.spawn([enc.brood, q.x + (Math.random() < 0.5 ? -46 : 46)]); this.fx.burst(q.x, q.cy, 0xff4a8a, 14); } } }
    if (this.mode !== 'play' || this.enemies.some((e) => !e.dead && e.state !== 'sleep') || enc.pending) return;
    if (enc.boss || enc.wave >= enc.waves.length - 1) { enc.pending = true; this.after(enc.boss ? 2.4 : 0.5, () => { enc.pending = false; if (this.player.dead) return; this.done.add(enc); this.enc = null; this.bounds = null; Audio.music('calm'); this.player.gainEnergy(20); this.player.heal(this.player.stats.maxHp * (this.diff.id === 'normal' ? 0.15 : 0.06)); this.check = { ...this.player.safe }; this.ui.toast('Path is clear'); Save.write(); this.talk(enc.endTalk); }); } else { enc.pending = true; this.after(0.7, () => { enc.pending = false; if (this.enc === enc && !this.player.dead) this.nextWave(); }); }
  }
  enemyDied(e) {
    this.stat.kills++; const d = Save.data; d.stats.kills++; Loot.drop(this, e); this.fx.burst(e.x, e.cy, 0x9a45ff, e.boss ? 60 : 20); const xp = Math.round(e.def.xp * this.diff.xp); this.gainXp(xp);
    if (e.boss) { d.stats.bosses++; const id = this.mission.encounters.find((q) => q.boss)?.boss; d.stats[id] = (d.stats[id] || 0) + 1; this.slow(0.2, 1.1); this.shake(1); this.clearShots(); this.fx.nova(e.x, e.cy, 0xffffff, 1.4); Audio.play('burst'); Audio.music(null); this.ui.bossBar(null); [0.6, 1.1, 1.6].forEach((t) => this.after(t, () => { this.fx.nova(e.x + (Math.random() - 0.5) * 120, e.cy, 0xb26bff, 0.5); this.shake(0.4); Audio.play('hit'); })); } else if (!this.enemies.some((o) => !o.dead && o.state !== 'sleep')) this.slow(0.3, 0.28);
    this.ui.achievements(Progression.checkAchievements());
  }
  gainXp(n) { this.stat.xp += n; const ups = Progression.addXp(n); if (!ups) return; const p = this.player; p.stats = Progression.stats(); p.hp = p.stats.maxHp; p.stam = p.stats.maxStam; this.fx.nova(p.x, p.cy, 0xffd166, 0.6); Audio.play('level'); this.ui.toast(`Level ${Save.data.level}! Health restored`, 'gold'); }
  playerDied() { this.stat.deaths++; Save.data.stats.deaths++; this.after(1.7, () => this.ui.death(() => this.retry())); }
  retry() {
    for (const e of this.enemies) e.destroy(); this.enemies = []; this.clearShots(); this.timers = []; this.mode = 'play'; this.focus = null; if (this.enc) { this.enc.pending = false; this.enc.wave = -1; } this.enc = null; this.bounds = null; this.hold = 0; this.chase = null; this.dread?.setAlpha(0); this.echoT = 0; this.awoke = false; this.ui.bossBar(null);
    this.placeSleepers(); Progression.refillPotions(); this.player.revive(this.check.x, this.check.y); Audio.music('calm');
  }
  triggers() {
    const p = this.player; const M = this.mission;
    if (M.checkpoint && p.x > M.checkpoint && this.check.x < M.checkpoint) { this.check = { x: M.checkpoint, y: 440 }; this.ui.toast('Checkpoint'); p.heal(p.stats.maxHp * 0.4); Save.write(); }
    this.stepChase(this.dt); this.crumble(this.dt);
    for (const [x, id] of M.talks) if (p.x > x && !this.said.has(id) && !this.enc) { this.talk(id); return; }
    for (const h of M.hints) if (p.x > h[0] && !this.hinted.has(h[1])) { this.hinted.add(h[1]); this.ui.hint(h[1]); }
    for (const c of this.chests) if (!c.open && Math.abs(p.x - c.x) < 40 && Math.abs(p.y - c.y) < 30) this.openChest(c);
    if (!this.stat.memory && Math.hypot(p.x - this.mem.x, p.cy - this.mem.y) < 55) this.takeMemory();
    if (this.onSpikes(p) && p.x > 0 && this.spikes.some((s) => p.x > s.x - 6 && p.x < s.x + s.w + 6 && p.y > s.y - 14)) { if (p.inv <= 0 || p.state !== 'dash') this.fall(0.12); }
    if (p.y > 660) { this.stat.falls++; this.fall(0.15); }
    if (!this.ended && p.x > M.exit && this.done.size === M.encounters.length && p.onGround) { this.ended = true; this.talk(M.endTalk, () => this.finish()); }
  }
  fall(k) { const p = this.player; if (p.dead) return; const d = Math.round(p.stats.maxHp * k); p.hp -= d; this.stat.taken += d; this.ui.hurt(); Audio.play('hurt'); this.fx.burst(p.x, Math.min(p.y, 520), 0xff4a5e, 12); p.x = this.clampX(p.safe.x); p.y = p.safe.y; p.vx = p.vy = 0; p.inv = 1; p.grav = 1; p.set('move'); p.rig.pts = null; this.shake(0.4); if (p.hp <= 0) p.die(1); }
  openChest(c) { c.open = true; c.img.setTexture('chest1'); this.stat.chests++; Audio.play('chest'); this.fx.nova(c.x, c.y - 20, 0xffd166, 0.35); const key = `${this.mission.id}:${c.k}`; const d = Save.data; if (d.opened[key]) { d.mats.gold += 25; this.ui.toast('+25 gold'); return; } d.opened[key] = 1; d.stats.chests++; const { item, ...m } = c.loot; Inventory.addMats(m, this.diff.loot); this.gainXp(25); this.ui.loot(m, item && Inventory.give(item)); Save.write(); this.ui.achievements(Progression.checkAchievements()); }
  takeMemory() { this.stat.memory = true; const m = this.mem; m.img.destroy(); m.glow.destroy(); this.fx.nova(m.x, m.y, 0x59c8ff, 0.5); Audio.play('memory'); const d = Save.data; if (d.memories.includes(m.id)) return; d.memories.push(m.id); this.gainXp(40); this.mode = 'talk'; Save.write(); this.ui.memory(m.id, () => { this.mode = 'play'; }); this.ui.achievements(Progression.checkAchievements()); }
  finish() {
    const d = Save.data; const M = this.mission; const s = this.stat; const val = { memory: s.memory, parry: s.parries, nopotion: s.potions === 0, combo: s.combo, chests: s.chests, nofall: s.falls === 0, nodeath: s.deaths === 0 }; const got = M.objectives.map((o) => (o.need ? val[o.id] >= o.need : !!val[o.id])); const old = d.missions[M.id]; const first = !old; const R = M.reward; const k = first ? 1 : 0.4; const newStars = got.filter((g, i) => g && !(old?.stars || [])[i]).length;
    const mats = { gold: Math.round(R.gold * k * this.diff.loot), iron: Math.round((R.iron || 0) * k), crystal: Math.round((R.crystal || 0) * k), core: first ? R.core || 0 : 0, essence: first ? R.essence || 0 : 0 }; mats.gold += newStars * 40; mats.crystal += newStars; Inventory.addMats(mats); const lv = d.level; const xp = Math.round((R.xp * k + newStars * 40) * this.diff.xp); Progression.addXp(xp); const items = first ? [R.item, R.item2].filter(Boolean).map((i) => Inventory.give(i)) : []; if (R.ability) d.abilities[R.ability] = true;
    d.missions[M.id] = { stars: got.map((g, i) => g || !!old?.stars[i]), best: Math.min(old?.best || 1e9, Math.round(s.secs)) }; d.stats.bestCombo = Math.max(d.stats.bestCombo, s.combo); if (this.diff.id === 'nightmare') d.stats.nightmare = 1; const ach = Progression.checkAchievements(); Save.write(); this.mode = 'end'; Audio.music(null); Audio.play('win'); this.ui.results({ M, got, mats, xp, items, ups: d.level - lv, stat: s, first, ability: first ? R.ability : null }); this.ui.achievements(ach);
  }
  // ------------------------------------------------------------ main step
  step(dt, intent) {
    this.fx.update(dt); if (this.mode === 'end') { this.draw(dt); return; }
    if (this.stop > 0) { this.stop -= dt; if (this.mode === 'play') this.player.remember(intent); this.draw(0); return; }
    if (this.slowT > 0) { this.slowT -= dt; dt *= this.slowK; }
    if (this.mode === 'talk') { const p = this.player; p.brake(dt); if (p.state === 'move' && p.onGround) p.anim.play('idle', { blend: 0.2 }); this.physics(p, dt); this.draw(dt); return; }
    this.dt = dt; this.echoT = Math.max(0, this.echoT - dt); this.time += dt; this.stat.secs += dt; const fire = []; this.timers = this.timers.filter((t) => { t.t -= dt; if (t.t > 0) return true; fire.push(t.fn); return false; }); fire.forEach((f) => f());
    if (this.mode === 'cine' && ['attack', 'heavy', 'dash', 'jump', 'strike', 'clone', 'switch', 'ultimate', 'blockPressed'].some((k) => intent[k])) this.skipIntro();
    this.stepMachines(dt); this.player.update(dt, this.mode === 'cine' ? NONE : intent); const slow = this.echoT > 0 ? dt * 0.3 : dt; for (const e of this.enemies) e.update(slow); this.ally?.update(dt);
    const L = this.enemies.filter((e) => !e.dead && !e.boss && !e.def.nest && e.state !== 'blink'); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i]; const b = L[j]; const dx = b.x - a.x; const m = (a.w + b.w) * 0.8; if (Math.abs(dx) < m && Math.abs(a.y - b.y) < 60) { const push = ((m - Math.abs(dx)) * (dx >= 0 ? 1 : -1)) * Math.min(1, dt * 9); a.x -= push / 2; b.x += push / 2; } }
    for (const e of this.enemies) if (e.y > 700 && !e.dead) e.die(); this.enemies = this.enemies.filter((e) => { if (e.gone) e.destroy(); return !e.gone; }); this.stepShots(slow); Loot.update(this, dt); if (this.mode === 'play' && !this.player.dead) { this.triggers(); if (this.mode === 'play') this.checkEncounter(); } this.draw(dt);
  }
  draw(dt) {
    this.player.render(dt); for (const e of this.enemies) e.render(this.echoT > 0 ? dt * 0.3 : dt); this.ally?.render(dt); const t = this.scene.time.now / 1000;
    if (this.npc) { const n = this.npc; n.anim.play('idle'); n.rig.update(dt, n.anim.update(dt), n.x, n.y, this.player.x < n.x ? -1 : 1, 1); }
    const on = this.player.shadow || this.player.form > 0; this.shadowK += ((on ? 1 : 0) - this.shadowK) * Math.min(1, (dt || 0.016) * 8); for (const i of this.shadowImgs) i.setAlpha(this.player.shadow ? 0.82 + Math.sin(t * 4) * 0.16 : Save.data.abilities.switch ? 0.13 + Math.sin(t * 2) * 0.04 : 0.05);
    if (!this.stat.memory) { this.mem.img.setY(this.mem.y + Math.sin(t * 2) * 6).setRotation(t * 0.6).setScale(0.8 + Math.sin(t * 3) * 0.12); this.mem.glow.setY(this.mem.y + Math.sin(t * 2) * 6); } this.exitImg.setAlpha(this.done.size === this.mission.encounters.length ? 0.4 + Math.sin(t * 2) * 0.12 : 0.06);
  }
}
