import { Fighter, overlap } from './Fighter.js';
import { EnemyAI } from '../systems/EnemyAISystem.js';
import { BossPhases } from '../systems/BossPhaseSystem.js';
import { Audio } from '../systems/AudioSystem.js';
import { Nest } from '../art/NestView.js';
import { Save } from '../systems/SaveSystem.js';
import { RigView } from '../art/RigView.js';

export class Enemy extends Fighter {
  constructor(world, def, x, y, boss = false) {
    super(world, x, y, { look: def.nest ? 'soldier' : def.look, w: def.w || 36 * def.scale, h: def.h || 96 * def.scale, scale: def.scale, depth: boss ? 11 : 12 });
    if (def.nest) { this.rig.destroy(); this.rig = new Nest(world.scene); }
    this.def = def; this.boss = boss; const d = world.diff; const lv = 1 + Math.max(0, world.mission.level - 1) * 0.28; this.maxHp = this.hp = Math.round(def.hp * d.hp * (boss ? 1 : lv)); this.atkPow = def.dmg * d.dmg * (boss ? 1 : 1 + (lv - 1) * 0.5); this.poise = def.poise; this.speed = def.speed * (0.94 + Math.random() * 0.12);
    Object.assign(this, { cool: (0.2 + Math.random() * 0.5) * d.cooldown, home: x, flinches: 0, steel: 0, bleed: 0, enraged: false, guardHits: 0, seen: -1, aggro: false, hitDone: false, barT: 0, jumpCd: 1 }); this.faceTo(world.player.x); this.set('spawn'); this.alpha = 0; this.inv = 0.6; if (boss) { this.phase = 0; this.set('sleep'); this.alpha = 1; }
  }
  update(dt) {
    this.st += dt; this.inv = Math.max(0, this.inv - dt); this.steel = Math.max(0, this.steel - dt); this.drop = Math.max(0, this.drop - dt); this.barT -= dt; this.jumpCd -= dt; this.shakeX = 0;
    if (this.state === 'sleep') { this.anim.play(this.def.stone ? 'statue' : 'idle'); return; } // waits outside other fights
    if (this.bleed > 0 && !this.dead) { this.bleed -= dt; this.bt = (this.bt || 0) + dt; if (this.bt > 0.5) { this.bt = 0; this.damage(Math.max(2, Math.round(this.world.player.stats.atk * 0.18)), '#ff5d7a'); } }
    if (this.dead) { this.brake(dt, 4); this.world.physics(this, dt); if (this.st > (this.boss ? 2.6 : 1.1)) this.alpha = Math.max(0, this.alpha - dt * 1.6); if (this.alpha <= 0) this.gone = true; return; }
    if (this.ward > 0) { this.wardT -= dt; if (this.wardT <= 0 || this.warder?.dead) this.ward = 0; } if (this.openT > 0) this.openT -= dt;
    if (this.boss) BossPhases.update(this, dt, this.world); else EnemyAI.update(this, dt, this.world);
    if (['windup', 'active', 'recover'].includes(this.state)) this.attackState(dt);
    this.world.physics(this, dt);
  }
  // ---- attacks, shared by normal enemies and bosses
  startAttack(a, wind = 1) {
    this.atk = a; this.set('windup'); this.hitDone = false; this.fired = false; const k = this.world.diff.windup * wind * (this.enraged && !this.boss ? 0.85 : 1); this.wT = Math.max(0.17, a.w * k); this.aT = a.a; this.rT = a.r * (this.enraged ? 0.85 : 1); if (!a.leap) this.faceTo(this.world.player.x);
    this.anim.attack(a.clip, this.wT, this.aT, this.rT, 0.1); this.world.fx.telegraph(this, !!a.unblockable, this.wT); Audio.play(a.unblockable ? 'danger' : 'warn');
  }
  attackState(dt) {
    const a = this.atk; const w = this.world; const p = w.player;
    if (this.state === 'windup') { this.brake(dt, 12); if (this.st < this.wT * 0.65) this.faceTo(p.x); this.shakeX = this.st > this.wT * 0.55 ? Math.sin(this.st * 90) * 1.3 : 0; if (this.st >= this.wT) { this.set('active'); this.begin(a); } return; }
    if (this.state === 'active') {
      if (a.hold) { this.vx = this.face * a.step * (this.enraged ? 1.15 : 1); w.fx.dust(this.x - this.face * this.w * 0.4, this.y, 1); if (this.hitWall || !w.groundAhead(this, this.face)) { this.vx = 0; if (a.wallStun && this.hitWall) { w.shake(1); Audio.play('slam'); w.fx.impact(this.x + this.face * this.w * 0.5, this.y - 40, 0xffe0b0); this.stagger(2.4, true); return; } this.set('recover'); return; } } else if (!a.leap) this.brake(dt, a.hop ? 1.5 : 5);
      if (a.leap) { if (this.onGround && this.st > 0.12) { this.set('recover'); if (a.stuck) this.openT = this.rT; this.vx = 0; w.shake(0.9); Audio.play('slam'); w.fx.impact(this.x, this.y, 0xd9a0ff); this.strike(a, 130, true); w.wave(this.x + 50, this.y, 1, { dmg: this.atkPow * 0.8 }); w.wave(this.x - 50, this.y, -1, { dmg: this.atkPow * 0.8 }); } } else if (a.rain) { this.rainT = (this.rainT || 0) - dt; if (this.rainT <= 0) { this.rainT = this.aT / (a.rain * (this.enraged ? 1.5 : 1)); w.shard(w.clampX(p.x + p.vx * 0.35 + (Math.random() - 0.5) * 330), this.atkPow * a.mult); } } else if (a.flame) { this.tickT = (this.tickT || 0) - dt; const m = this.rig.at('mouth'); w.fx.flame(m.x, m.y, this.face); if (this.tickT <= 0) { this.tickT = a.tick; this.hitDone = false; this.strike(a, a.reach); } } else if (a.beam) this.beam(a); else if (!a.projectile && a.reach) this.strike(a, a.reach, a.slam);
      if (this.st >= this.aT && !a.leap) { if (a.wave) { const at = this.x + this.face * (this.boss ? 150 : 60); w.wave(at, this.y, this.face, { dmg: this.atkPow * 0.9, color: this.def.slash || this.def.hue }); if (this.boss && this.phase) w.after(0.42, () => { if (!this.dead) w.wave(at, this.y, this.face, { dmg: this.atkPow * 0.9, color: this.def.hue }); }); } if (a.stuck) { this.openT = this.rT; w.fx.number(this.x, this.y - this.h - 10, 'OPEN', '#8fffe6', 1.3); } this.set('recover'); } return;
    }
    this.brake(dt, 9);
    const next = a.next && !this.stopChain ? this.nextOf(a.next) : null; if (this.st >= this.rT) { if (next) this.startAttack(next, this.windK || 1); else { this.set('chase'); this.cool = this.coolFor(); } }
  }
  nextOf(id) { return this.boss ? this.def.attacks[id] : this.def.attacks.find((x) => x.id === id); }
  coolFor() { return this.boss ? 0 : (0.6 + Math.random() * 0.9) * this.world.diff.cooldown * (this.enraged ? 0.6 : 1); }
  begin(a) {
    const w = this.world; const p = w.player; if (a.step && !a.hold) { const gap = Math.abs(p.x - this.x) - (this.w + p.w) / 2; this.vx = this.face * Math.min(a.step, Math.max(60, gap * 6)); } if (a.hop) { this.vy = -a.hop; this.onGround = false; }
    if (a.ward) { const f = w.enemies.filter((o) => o !== this && !o.dead && !o.def.nest && !(o.ward > 0) && o.state !== 'sleep').sort((p1, p2) => Math.abs(p1.x - this.x) - Math.abs(p2.x - this.x))[0]; Audio.play('light'); if (f) { f.ward = 3; f.wardT = 9; f.warder = this; w.fx.ring(f.x, f.cy, 0x5affdc, 90); w.fx.number(f.x, f.y - f.h - 14, 'WARDED', '#8fffe6', 1.1); } return; }
    if (a.projectile === 'orb') { const m = this.rig.at('tip'); Audio.play('shadow'); w.orb(m.x, m.y, this.atkPow * a.mult); return; }
    if (a.projectile === 'boulder') { const m = this.rig.at('tip'); Audio.play('heavy'); w.shake(0.4); const T = 0.8; w.boulder(m.x, m.y, (p.x - m.x) / T, (p.y - 40 - m.y) / T - 450 * T, this.atkPow * a.mult); if (this.enraged) w.after(0.35, () => { if (!this.dead && this.state !== 'stagger') w.boulder(this.x, this.y - this.h * 0.8, (p.x - this.x) / 0.9, (p.y - 40 - this.y + this.h * 0.8) / 0.9 - 405, this.atkPow * a.mult * 0.8); }); return; }
    if (a.beam) { Audio.play('burst'); w.shake(0.4); this.beamX = 0; return; }
    if (a.projectile) { const m = this.rig.at('hand'); Audio.play('bow'); const dx = Math.abs(p.x - m.x); const v = 760; w.arrow(m.x, m.y, this.face * v, ((p.cy - m.y) / Math.max(0.12, dx / v)) - 45, this.atkPow * a.mult); return; }
    if (a.leap) { const T = 0.8; const dx = Math.max(-560, Math.min(560, p.x + p.vx * 0.3 - this.x)); this.vx = dx / T; this.vy = -1000 * T; this.faceTo(p.x); this.onGround = false; this.y -= 2; w.fx.marker(this.x + dx, this.y, T); Audio.play('dash'); return; }
    if (a.rain) { Audio.play('roar'); w.shake(0.7); this.rainT = 0.1; return; } if (a.flame) { Audio.play('burst'); this.tickT = 0; return; }
    if (this.rig.golem) { Audio.play('heavy'); w.fx.trail(this, this.aT + 0.08, a.unblockable ? 0xff5a5a : 0x5affdc, true); if (a.stuck) w.after(this.aT * 0.7, () => { if (this.dead) return; Audio.play('slam'); w.shake(0.9); w.fx.impact(this.x + this.face * 140, this.y, 0x9fffe8); }); if (!a.slam) return; }
    if (a.slam) { Audio.play('slam'); w.shake(0.7); for (const o of [-130, -60, 60, 130]) w.fx.impact(this.x + o, this.y, 0xd9a0ff); return; }
    Audio.play(this.boss || a.clip === 'heavy' ? 'heavy' : 'slash'); if (this.rig.beast) w.fx.trail(this, this.aT + 0.06, a.unblockable ? 0xff5a5a : this.boss ? 0xd9a0ff : 0xffb0b8, this.boss); w.fx.slash(this, a.clip, a.unblockable ? 0xff2a3a : this.def.slash || 0xff4a68, this.aT, Math.min(130, a.reach || 90) / this.scale); if (a.clip === 'heavy') w.after(this.aT * 0.7, () => { if (!this.dead) { w.fx.impact(this.x + this.face * 70, this.y, 0xffc0a0); w.shake(0.35); Audio.play('slam'); } });
  }
  /** A ray that runs along the ground away from the boss. Jump over the point where it burns. */
  beam(a) {
    const w = this.world; const p = w.player; const u = Math.min(1, this.st / this.aT); const x = this.x + this.face * (90 + a.beam * u); const eye = this.rig.at('eye'); w.fx.beam(eye.x, eye.y, x, this.y); if (this.hitDone) return;
    if (Math.abs(p.x - x) < 26 + p.w / 2 && p.y > this.y - 46) { const r = p.receive({ dmg: this.atkPow * a.mult, x: this.x, dir: this.face, unblockable: true, shadow: true }); if (r !== 'evade') this.hitDone = true; }
  }
  /** The stone skin breaks: a faster, softer enemy is inside. */
  crack() {
    if (this.cracked) return; this.cracked = true; const w = this.world; const st = Save.data.stats; st.cracks = (st.cracks || 0) + 1; this.rig.destroy(); this.rig = new RigView(w.scene, this.def.woken, 12); this.speed *= 1.75; Audio.play('crack'); w.shake(0.35); w.fx.burst(this.x, this.cy, 0xa8bcb4, 22); w.fx.dust(this.x, this.cy, 12); w.fx.ring(this.x, this.cy, 0x5affdc, 80); w.fx.number(this.x, this.y - this.h - 30, 'STONE BROKEN', '#8fffe6', 1.2);
  }
  /** Statues step down from their places. */
  wake() { if (this.state !== 'sleep') return; this.set('wake'); Audio.play('crack'); this.world.fx.dust(this.x, this.y - 40, 8); this.world.fx.burst(this.x, this.cy, 0x5affdc, 10); }
  strike(a, reach, both = false) {
    if (this.hitDone) return; const p = this.world.player; const box = { l: this.x - (this.face > 0 && !both ? 8 : reach), r: this.x + (this.face < 0 && !both ? 8 : reach), t: this.y - this.h - 6, b: this.y + 6 }; if (!overlap(box, p.box())) return;
    const r = p.receive({ dmg: this.atkPow * a.mult, x: this.x, dir: Math.sign(p.x - this.x) || this.face, kb: a.kb, unblockable: a.unblockable, shadow: this.boss, tick: a.tick }); if (r !== 'evade') this.hitDone = true; if (r === 'parry') this.parried();
  }
  parried() { if (this.boss) { this.poise -= 130; if (this.poise <= 0) this.stagger(2.6, true); else { this.set('recover'); this.rT = 0.85; this.stopChain = true; this.world.after(0.9, () => { this.stopChain = false; }); this.anim.play('hurt', { restart: true }); } } else this.stagger(1.35); }
  stagger(sec, big) { if (this.def.nest) return; if (this.def.stone) this.crack(); this.linked = false; this.poise = this.def.poise; this.set('stagger'); this.stT = sec; this.stopChain = false; this.anim.play('stagger', { restart: true, blend: 0.08 }); this.vx = 0; if (big) this.world.fx.number(this.x, this.y - this.h - 14, 'STAGGERED', '#ffd166', 1.4); }
  // ---- taking damage
  takeHit(h) {
    const w = this.world; if (this.inv > 0 || this.state === 'sleep' || this.state === 'wake' || this.state === 'intro') return 'evade'; const front = Math.sign(h.x - this.x) === this.face; const helpless = this.state === 'stagger'; this.aggro = true; this.barT = 3;
    if (this.ward > 0) { const strong = h.type === 'heavy' || h.type === 'fire' || h.type === 'shadow'; this.ward -= strong ? 3 : 1; Audio.play('block'); w.fx.sparks(this.x, this.cy, 0, 0x8fffe6, 9); if (this.ward <= 0) { w.fx.ring(this.x, this.cy, 0x5affdc, 110); w.fx.number(this.x, this.y - this.h - 14, 'WARD BROKEN', '#8fffe6', 1.1); } return 'block'; }
    if (this.def.stone && !this.cracked && !helpless) {
      const strong = h.type === 'heavy' || h.type === 'fire' || h.type === 'shadow'; w.fx.sparks(this.x - h.dir * this.w * 0.4, this.cy, -h.dir, 0xe0f0e4, strong ? 16 : 6);
      if (!strong) { Audio.play('block'); this.poise -= h.poise * 0.55; this.damage(Math.max(1, Math.round(h.dmg * 0.25)), '#9aa8a4'); if (!this.dead && this.poise <= 0) this.stagger(1); return 'hit'; }
      this.damage(h.dmg, h.crit ? '#ffd166' : '#ffffff', 1.2); w.hitstop(0.09); w.shake(0.3); if (!this.dead) { this.stagger(1.15); this.vx = h.dir * 90; } return 'hit';
    }
    const guards = this.state === 'block' || (this.def.shield && front && !helpless && this.state !== 'active' && this.state !== 'recover' && h.type === 'light');
    if (guards && front && h.type !== 'shadow') {
      const heavy = h.type === 'heavy' || h.type === 'fire'; w.fx.sparks(this.x + this.face * this.w * 0.6, h.x ? this.cy : this.cy, this.face, 0xffe0a0, heavy ? 14 : 6); Audio.play('block');
      if (heavy) { this.stagger(1.25); w.fx.number(this.x, this.y - this.h - 12, 'Guard broken', '#ffd166', 1.1); w.hitstop(0.08); this.damage(Math.round(h.dmg * 0.6), '#fff'); return 'hit'; }
      this.guardHits++; this.damage(Math.max(1, Math.round(h.dmg * 0.08)), '#9aa3b8'); if (this.dead) return 'block'; w.player.vx = -w.player.face * 150; this.poise -= h.poise * 0.35; if (this.poise <= 0) this.stagger(1.1); else if (this.guardHits >= 2 && this.state !== 'windup') { this.guardHits = 0; const c = this.def.attacks.find?.((x) => x.id === 'counter') || this.def.attacks.find?.((x) => !x.chainOnly && x.range < 130 && !x.projectile); if (c) this.startAttack(c, 0.9); } else if (this.state !== 'windup') { this.set('block'); this.guardFor = 0.5; } return 'block';
    }
    let dmg = h.dmg; const plate = this.def.plated && front && !helpless && !(this.openT > 0) && h.type !== 'stone'; if (plate) { dmg = Math.max(1, Math.round(dmg * (this.enraged ? 0.6 : this.def.plated))); w.fx.sparks(this.x + this.face * this.w * 0.45, w.player.cy, this.face, 0xe0f0e4, 7); } if (helpless) dmg = Math.round(dmg * 1.35); else if (!front && !this.boss) dmg = Math.round(dmg * 1.2); const heavy = h.type === 'heavy';
    this.damage(dmg, plate ? '#a8b8b2' : h.crit ? '#ffd166' : '#ffffff', plate ? 0.85 : h.crit ? 1.45 : heavy ? 1.2 : 1); this.rig.flash(0.07); const y = Math.min(this.cy, w.player.cy + 8); w.fx.hit(this.x - h.dir * this.w * 0.25, y, h.dir, h.crit ? 0xffd166 : 0xffffff, heavy || h.crit); Audio.play(plate ? 'block' : h.crit ? 'crit' : 'hit'); w.hitstop(heavy ? 0.09 : h.crit ? 0.07 : 0.035); w.shake(heavy ? 0.35 : 0.1); if (this.dead) { this.vx = h.dir * (h.kb || 100) * 0.9; this.vy = -170; return 'hit'; }
    if (helpless) return 'hit';
    this.poise -= h.poise; const armor = this.boss || (this.def.armored && (this.state === 'windup' || this.state === 'active')) || (this.state === 'windup' && this.st > this.wT * 0.45) || this.steel > 0; // a committed attack cannot be cancelled by light hits
    if (this.poise <= 0) { if (this.boss) this.stagger(2.6, true); else { this.stagger(0.95); this.vx = h.dir * h.kb; } } else if (!armor && !this.def.nest) { if (this.state === 'active') return 'hit'; this.flinches++; this.set('flinch'); this.vx = h.dir * h.kb * (this.def.armored ? 0.3 : 0.75); this.anim.play('hurt', { restart: true, blend: 0.02 }); if (this.flinches >= 3) { this.flinches = 0; this.steel = 1.1; this.wary = true; this.cool = Math.min(this.cool, 0.1); } }
    return 'hit';
  }
  damage(n, color, size = 1) { this.hp -= n; this.barT = 3; this.world.fx.number(this.x + (Math.random() - 0.5) * 26, this.y - this.h - 6, `${n}`, color, size); if (this.hp <= 0 && !this.dead) this.die(); }
  die() { this.hp = 0; this.dead = true; this.set('dead'); this.anim.play(this.boss || this.rig.beast ? 'death' : Math.random() < 0.5 ? 'fallBack' : 'death', { restart: true }); this.world.enemyDied(this); }
  render(dt) {
    super.render(dt); const on = this.ward > 0 && !this.dead; if (on && !this.wardImg) this.wardImg = this.world.scene.add.image(0, 0, 'fx-ring').setTint(0x5affdc).setBlendMode('ADD').setDepth(19);
    if (this.wardImg) this.wardImg.setVisible(on).setPosition(this.x, this.cy).setScale(1.9 * this.scale, 2.3 * this.scale).setAlpha(0.35 + this.ward * 0.14 + Math.sin(this.world.time * 8) * 0.08);
  }
  destroy() { this.wardImg?.destroy(); super.destroy(); }
}
