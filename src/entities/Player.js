import { Fighter, overlap } from './Fighter.js';
import { ATTACKS, comboFor, rollDamage, mitigate } from '../systems/WeaponSystem.js';
import { Progression } from '../systems/CharacterProgressionSystem.js';
import { Equipment } from '../systems/EquipmentSystem.js';
import { Skills } from '../systems/SkillTreeSystem.js';
import { Save } from '../systems/SaveSystem.js';
import { Audio } from '../systems/AudioSystem.js';

import { RigView } from '../art/RigView.js';
import { fxTexture } from '../systems/Fx.js';

const VIOLET = 0xb26bff; const AURA = 0x9a3cff;
export class Player extends Fighter {
  constructor(world, x, y) {
    super(world, x, y, { look: Equipment.look(), depth: 14 });
    this.stats = Progression.stats(); const s = this.stats; this.hp = s.maxHp; this.stam = s.maxStam; this.energy = s.maxEnergy * 0.6; this.combo = comboFor(Equipment.sword(), Skills.rank('finisher') > 0); this.trailColor = Equipment.sword().trail;
    Object.assign(this, { ci: 0, comboT: 0, buf: null, bufT: 0, jumps: 0, coyote: 0, airDash: true, stamWait: 0, shadow: false, blockT: 9, riposte: 0, phantom: false, form: 0, clone: 0, hits: 0, hitsT: 0, stood: false, spam: [], swing: 0, safe: { x, y }, hitSet: new Set() });
    this.cd = { strike: 0, clone: 0, form: 0 }; this.stepT = 0; this.bubble = world.scene.add.image(x, y, fxTexture(world.scene, 'shield', AURA)).setDepth(20).setBlendMode('ADD').setAlpha(0);
  }
  /** Gravity is only off while dashing or casting, whatever interrupts them. */
  set(state) { super.set(state); this.grav = state === 'dash' || state === 'cast' ? 0 : 1; }
  /** Remembers a press for a moment, also during hit-stop. */
  remember(it) { for (const a of ['attack', 'heavy', 'dash', 'jump', 'strike']) if (it[a]) { this.buf = a; this.bufT = 0.18; } if (it.blockPressed) this.blockT = 0; }
  can(a) { return !!Save.data.abilities[a]; }
  useStam(n) { if (this.form > 0) return true; if (this.stam < Math.min(n, 12)) { this.world.ui.pulse('stam'); return false; } this.stam = Math.max(0, this.stam - n); this.stamWait = 0.55; return true; }
  cost(n) { return this.stats.setBonus === 'devour' ? n * 0.65 : n; }
  useEnergy(n) { n = this.cost(n); if (this.energy < n) { this.world.ui.pulse('energy'); Audio.play('deny'); return false; } this.energy -= n; if (this.stats.setBonus === 'devour') this.heal(this.stats.maxHp * 0.04); return true; }
  heal(n) { this.hp = Math.min(this.stats.maxHp, this.hp + n); }
  gainEnergy(n) { this.energy = Math.min(this.stats.maxEnergy, this.energy + n); }

  update(dt, it) {
    const w = this.world; const s = this.stats; this.st += dt;
    for (const k of ['inv', 'riposte', 'clone', 'drop', 'coyote', 'bufT']) this[k] = Math.max(0, this[k] - dt);
    for (const k in this.cd) this.cd[k] = Math.max(0, this.cd[k] - dt);
    this.sinceDash = this.state === 'dash' ? 0 : (this.sinceDash ?? 9) + dt; this.blockT += dt; this.hitsT -= dt; if (this.hitsT <= 0 && this.hits) this.hits = 0; this.comboT -= dt; if (this.comboT <= 0 && this.state !== 'attack') this.ci = 0;
    if (this.form > 0) { this.form -= dt; if (this.form <= 0) { w.fx.ring(this.x, this.cy, VIOLET, 120); } }
    // resources
    this.stamWait -= dt; if (this.stamWait <= 0) this.stam = Math.min(s.maxStam, this.stam + dt * 36 * s.sregen * (this.state === 'block' ? 0.35 : 1) * (this.shadow ? 0.8 : 1.25));
    if (this.shadow && this.form <= 0) { this.energy -= dt * 6.5; if (this.energy <= 0) { this.energy = 0; this.setShadow(false); } } else this.gainEnergy(dt * 1.8 * s.eregen);
    if (this.dead) { this.brake(dt, 5); w.physics(this, dt); return; }

    this.remember(it); if (this.bufT <= 0) this.buf = null;
    if (it.switch) { if (!this.can('switch')) Audio.play('deny'); else if (this.shadow) this.setShadow(false); else if (this.energy > 12) this.setShadow(true); else w.ui.pulse('energy'); }
    const free = this.state === 'move' || this.state === 'block' || this.state === 'idle';
    if (it.potion && free) this.drink();
    if (it.clone && free) this.castClone();
    if (it.ultimate && free) this.castForm();
    const late = this.state === 'attack' && this.phase === 'r'; const actable = free || (late && this.st > 0.05);
    if (this.buf === 'attack' && (this.state === 'dash' || (this.sinceDash < 0.1 && this.state === 'move')) && this.startAttack('dash', it)) this.buf = null;
    if (this.buf === 'dash' && (actable || (this.state === 'attack' && this.phase !== 'a')) && this.startDash(it)) this.buf = null;
    else if (this.buf === 'strike' && actable && this.startStrike()) this.buf = null;
    else if (this.buf === 'jump' && (free || late) && this.jump(it)) this.buf = null;
    else if (this.buf === 'heavy' && actable && this.startAttack(this.onGround ? 'heavy' : 'plunge', it)) this.buf = null;
    else if (this.buf === 'attack' && actable && this.startAttack(this.onGround ? this.combo[this.ci % this.combo.length] : 'air', it)) this.buf = null;

    if (this.state === 'move' || this.state === 'idle' || this.state === 'block') this.moveState(dt, it);
    else if (this.state === 'attack') this.attackState(dt, it);
    else if (this.state === 'dash') { this.vy = 0; this.vx = this.face * 660 * s.dash * (1 - this.st * 1.6); if ((this.ghostT = (this.ghostT || 0) - dt) <= 0) { this.ghostT = 0.04; this.rig.ghost(0x7a2cff, 0.3, 0.5); w.fx.aura(this.x - this.face * 22, this.y, 80, 0.8); } if (Skills.rank('shadow_dash')) this.sweep(0.4 + Skills.rank('shadow_dash') * 0.3, { poise: 14, kb: 60, box: this.box(), type: 'shadow' }); if (this.st > 0.2) { this.grav = 1; this.vx = this.face * 220; this.set('move'); if (s.setBonus === 'phantom') this.phantom = true; } }
    else if (this.state === 'hurt') { this.brake(dt, 6); if (this.st > 0.3) this.set('move'); } else if (this.state === 'broken') { this.brake(dt, 8); this.anim.play('stagger'); if (this.st > 0.85) this.set('move'); } else if (this.state === 'heal') { this.brake(dt, 10); if (this.st > 0.6) this.set('move'); } else if (this.state === 'cast') { this.brake(dt, 12); this.vy = 0; if (this.st > this.castD) { this.grav = 1; this.set('move'); } }
    else if (this.state === 'parry') { this.brake(dt, 9); if (this.st > 0.2) this.set('move'); }

    if (this.state !== 'move') this.gliding = false; const was = this.onGround; const fall = this.vy; w.physics(this, dt);
    if (this.onGround) { this.coyote = 0.1; this.jumps = 0; this.airDash = true; if (!was && fall > 260) { Audio.play('land'); w.fx.dust(this.x, this.y, 5); if (this.state === 'move') { this.landT = 0.13; this.anim.play('land', { restart: true, blend: 0.03 }); } } if (this.solidGround && !w.onSpikes(this)) this.safe = { x: this.x - Math.sign(this.vx) * 20, y: this.y }; }
    this.landT = Math.max(0, (this.landT || 0) - dt);
  }
  moveState(dt, it) {
    const s = this.stats; const block = it.block && this.onGround && this.stam > 0;
    if (block) { if (this.state !== 'block') this.set('block'); this.brake(dt, 14); if (Math.abs(it.x) > 0.3) this.face = Math.sign(it.x); this.anim.play('block', { blend: 0.05 }); return; }
    if (this.state !== 'move') this.set('move');
    const max = 250 * s.move * (this.shadow ? 1.08 : 1); const want = it.x * max; const k = this.onGround ? 14 : 7; this.vx += (want - this.vx) * (1 - Math.exp(-k * dt)); if (Math.abs(it.x) > 0.2) this.face = Math.sign(it.x);
    if (it.down && this.onGround && this.onOneway) this.drop = 0.2;
    if (!this.onGround && !it.jumpHeld && this.vy < -260) this.vy += 2600 * dt;
    // Shadow Glide: hold Jump while falling. Rising air carries Kael up.
    const up = this.world.draftAt(this.x, this.y); this.gliding = !this.onGround && !!it.jumpHeld && !it.down && this.can('glide') && (this.vy > 40 || (up && this.vy > -380));
    if (this.gliding) { const to = up ? -330 : 150; this.vy = up ? Math.max(to, this.vy - 3600 * dt) : Math.min(this.vy, to); this.anim.play('glide', { blend: 0.12 }); if ((this.glideT = (this.glideT || 0) - dt) <= 0) { this.glideT = 0.06; this.world.fx.aura(this.x - this.face * 20, this.y - 40, 50, 0.7); } return; }
    if (!this.onGround) { if (!(this.anim.name === 'flip' && !this.anim.done)) this.anim.play(this.vy < 60 ? 'jump' : 'fall', { blend: 0.12 }); return; }
    const v = Math.abs(this.vx); if (v > 40) { if (this.stride()) { Audio.play('step'); if (v > 180) this.world.fx.dust(this.x + this.face * 12, this.y, 1); } } else if (this.landT <= 0) this.anim.play('idle', { blend: 0.16 });
  }
  jump(it) {
    if (it.down && this.onOneway) { this.drop = 0.2; return true; }
    if (this.coyote > 0) { this.vy = -735; this.coyote = 0; this.onGround = false; this.set('move'); this.anim.play('jump', { restart: true, blend: 0.05 }); } else if (this.can('doubleJump') && this.jumps < 1) { this.jumps++; this.vy = -660; this.set('move'); this.anim.play('flip', { restart: true, blend: 0.05 }); this.world.fx.ring(this.x, this.y, VIOLET, 40); } else return false;
    Audio.play('jump'); this.world.fx.dust(this.x, this.y, 4); return true;
  }
  startDash(it) {
    if (!this.onGround && !this.airDash) return false; const q = Skills.rank('quick_step'); if (!this.useStam(22 * (1 - q * 0.2))) return false;
    if (Math.abs(it.x) > 0.2) this.face = Math.sign(it.x); if (!this.onGround) this.airDash = false;
    this.hitSet.clear(); this.set('dash'); this.grav = 0; this.inv = Math.max(this.inv, 0.25 + q * 0.05); this.anim.play('dash', { restart: true, blend: 0.03 }); Audio.play('dash'); this.world.fx.dust(this.x, this.y, 6); this.world.fx.slash(this, 'rush', AURA, 0.14, 100); return true;
  }
  startAttack(id, it) {
    const a = ATTACKS[id]; if (a.stam && !this.useStam(a.stam)) return false;
    if (Math.abs(it.x) > 0.2) this.face = Math.sign(it.x); else { const n = this.world.nearest(this.x, this.y, 130); if (n) this.faceTo(n.x); }
    this.atk = a; this.atkId = id; this.phase = 'w'; this.set('attack'); this.hitSet.clear(); this.swing++; const k = 1 / (this.stats.aspd * (this.form > 0 ? 1.2 : 1)); this.k = k; this.anim.attack(a.clip, a.w * k, a.a * k, a.r * k, 0.04);
    if (id === 'dash') this.inv = Math.max(this.inv, 0.12); else if (id !== 'heavy' && id !== 'air' && id !== 'plunge') { this.ci = (this.ci + 1) % this.combo.length; this.comboT = 0.9; } const now = this.world.time; this.spam = this.spam.filter((x) => now - x.t < 3.5); this.spam.push({ t: now, id: id === 'heavy' || id === 'plunge' ? 'heavy' : 'light' });
    return true;
  }
  attackState(dt) {
    const a = this.atk; const k = this.k; const w = this.world;
    if (this.atkId === 'plunge') { if (this.phase === 'w') this.vy = Math.min(this.vy, -40); else if (this.phase === 'a') { this.vx *= 0.9; this.vy = 1050; w.fx.aura(this.x, this.y - 20, 90, 0.8); if (this.onGround) { this.land(); return; } } else this.brake(dt, 12); } else if (a.air) { if (this.onGround && this.phase !== 'w') { this.set('move'); return; } if (this.phase === 'a') this.vy = Math.min(this.vy, 120); } else this.brake(dt, this.phase === 'a' ? 5 : 11);
    if (this.phase === 'w' && this.st >= a.w * k) {
      this.phase = 'a'; this.st = 0; const near = w.enemies.some((e) => !e.dead && Math.abs(e.x - this.x) < 62 && Math.sign(e.x - this.x) === this.face && Math.abs(e.y - this.y) < 80); if (!a.air) this.vx = this.face * a.step * (near ? 0.25 : 1);
      Audio.play(a.heavy || a.impact ? 'heavy' : 'slash'); { const c = this.shadow || this.form > 0 ? AURA : this.trailColor; if (this.atkId !== 'plunge') w.fx.slash(this, a.clip, c, a.a * k, a.reach); if (this.clone > 0 && this.cloneRig && this.atkId !== 'plunge') w.fx.slash(this.cloneBody, a.clip, AURA, a.a * k, a.reach); }
      if (a.impact) w.after(a.a * k * 0.6, () => { if (this.state !== 'attack' || this.dead) return; const x = this.x + this.face * 66; w.fx.impact(x, this.y, this.shadow ? VIOLET : 0xffe0b0); w.shake(0.32); Audio.play('slam'); if (!a.heavy) return; const r = Skills.rank('blade_wave'); const sunder = this.stats.setBonus === 'sunder'; if (r || sunder) w.wave(x, this.y, this.face, { friendly: true, dmg: this.stats.atk * Math.max(r * 0.6, sunder ? 0.6 : 0), color: this.trailColor }); if (this.stats.special === 'burn') { w.fx.burst(x, this.y - 30, 0xff8a2c, 26); this.sweep(0.8, { poise: 20, kb: 160, box: { l: x - 120, r: x + 120, t: this.y - 120, b: this.y + 8 }, type: 'fire', again: true }); } });
    }
    if (this.phase === 'a' && this.atkId !== 'plunge') {
      const back = a.both ? a.reach * 0.75 : 14; const box = { l: this.x - (this.face > 0 ? back : a.reach), r: this.x + (this.face > 0 ? a.reach : back), t: this.y - 112, b: this.y + 12 };
      this.sweep(a.dmg, { poise: a.poise, kb: a.kb, box, type: a.heavy ? 'heavy' : 'light' });
      if (this.clone > 0) { const c = this.cloneAt(); this.sweep(a.dmg * 0.5, { poise: a.poise * 0.5, kb: 40, box: { l: c.x - a.reach, r: c.x + a.reach, t: this.y - 112, b: this.y + 12 }, type: 'clone', key: 'c' }); }
      if (this.st >= a.a * k) { this.phase = 'r'; this.st = 0; }
    } else if (this.phase === 'r' && this.st >= a.r * k) this.set('move');
  }
  /** Plunge landing. In Shadow it bursts into a Dark Nova. */
  land() {
    const w = this.world; const nova = this.shadow && this.form <= 0 ? this.useEnergy(22) : this.form > 0; const R = nova ? 210 : 110; this.phase = 'r'; this.st = 0; this.vx = 0; this.hitSet.clear(); w.fx.impact(this.x, this.y, nova ? VIOLET : 0xffe0b0); w.shake(nova ? 0.8 : 0.45); w.hitstop(0.05); Audio.play(nova ? 'burst' : 'slam'); if (nova) { w.fx.nova(this.x, this.y - 30, VIOLET, 0.75); for (let i = -4; i <= 4; i++) w.fx.aura(this.x + i * 42, this.y, 120 - Math.abs(i) * 16, 1.6); w.fx.number(this.x, this.y - 130, 'DARK NOVA', '#c99bff', 1.3); }
    this.anim.t = this.anim.dur[0] + this.anim.dur[1]; this.sweep(nova ? 2.8 : ATTACKS.plunge.dmg, { poise: nova ? 70 : 44, kb: nova ? 380 : 220, box: { l: this.x - R, r: this.x + R, t: this.y - 130, b: this.y + 14 }, type: nova ? 'shadow' : 'heavy' });
  }
  cloneAt() { return { x: this.x + this.face * 135, face: -this.face }; }
  /** Hits every enemy inside the box once per swing. */
  sweep(mult, { poise, kb, box, type, key = '', again }) {
    const s = this.stats; const w = this.world;
    for (const e of [...w.enemies]) {
      const k = key + e.id + (again ? 'f' : ''); if (e.dead || this.hitSet.has(k) || !overlap(box, e.box())) continue; this.hitSet.add(k);
      let m = mult * (this.shadow ? 1.25 : 1) * (this.form > 0 ? 1.6 : 1); if (type === 'heavy' && s.setBonus === 'sunder') m *= 1.4; const rip = this.riposte > 0 && type !== 'clone'; if (rip) { m *= 1 + Skills.rank('riposte') * 0.35; this.riposte = 0; }
      const open = type === 'heavy' && e.state === 'stagger' && !e.linked; if (open) m *= 1.5;
      const { dmg, crit } = rollDamage(s.atk, m, s.crit, this.phantom || rip); this.phantom = false;
      const res = e.takeHit({ dmg, crit, poise: poise * (s.special === 'weight' ? 1.35 : 1), kb, type, x: this.x, dir: Math.sign(e.x - this.x) || this.face });
      if (open && res === 'hit') { e.linked = true; Save.data.stats.link = (Save.data.stats.link || 0) + 1; this.heal(s.maxHp * (e.boss ? 0.1 : 0.05)); this.gainEnergy(16); w.fx.link(e.x, e.cy, this); w.fx.number(e.x, e.y - e.h - 34, 'SOUL LINK', '#ff9ad0', 1.3); w.slow(0.35, 0.2); Audio.play('link'); }
      if (res === 'hit') { this.hits++; this.hitsT = 2.6; w.stat.combo = Math.max(w.stat.combo, this.hits); this.gainEnergy((type === 'heavy' ? 6 : 3) * (this.shadow ? 0.5 : 1)); if (crit && s.special === 'bleed') e.bleed = 3; if (s.special === 'drain') this.heal(dmg * 0.04); }
    }
  }
  setShadow(on) { this.shadow = on; Audio.play(on ? 'shadow' : 'light'); this.world.setShadow(on); this.world.fx.ring(this.x, this.cy, on ? VIOLET : 0xffffff, 150); this.world.fx.burst(this.x, this.cy, on ? VIOLET : 0xfff0c8, 16); }
  startStrike() {
    if (!Skills.rank('shadow_strike') || this.cd.strike > 0) return false; const e = this.world.nearest(this.x, this.y, 420, this.face); if (!e) { Audio.play('deny'); return false; } if (!this.useEnergy(28)) return false;
    this.rig.ghost(0x7a2cff, 0.5, 0.8); this.world.fx.aura(this.x, this.y, 96, 3); this.world.fx.burst(this.x, this.cy, VIOLET, 14); const side = e.face || 1; const nx = this.world.clampX(e.x - side * (e.w / 2 + 34)); this.x = nx; this.y = Math.min(this.y, e.y); this.faceTo(e.x); this.vy = 0; this.inv = 0.35; this.cd.strike = 2.2; Audio.play('shadow');
    this.set('attack'); this.atk = { ...ATTACKS.l3, dmg: 1.5 + Skills.rank('shadow_strike') * 0.5, w: 0.07, poise: 40, both: true }; this.phase = 'w'; this.k = 1; this.hitSet.clear(); this.anim.attack('atk1', 0.07, 0.11, 0.3, 0.02); this.rig.pts = null; this.world.fx.aura(this.x, this.y, 96, 3); return true;
  }
  castClone() { const r = Skills.rank('shadow_clone'); if (!r || this.cd.clone > 0) return; if (!this.useEnergy(38)) return; this.clone = 5 + r * 2; this.cd.clone = 14; Audio.play('shadow'); this.world.fx.burst(this.cloneAt().x, this.cy, VIOLET, 18); }
  castForm(gift = false) {
    if (!gift && (!Skills.rank('shadow_form') || this.cd.form > 0 || !this.useEnergy(70))) return; const w = this.world; this.castD = 0.75; this.set('cast'); this.grav = 0; this.inv = 1.4; this.anim.play('cast', { restart: true }); this.cd.form = 40; Audio.play('shadow');
    w.after(0.32, () => { this.form = gift ? 14 : 9; if (gift) { this.hp = Math.max(this.hp, this.stats.maxHp * 0.6); this.energy = this.stats.maxEnergy; } w.slow(0.25, 0.35); w.shake(0.9); Audio.play('burst'); w.fx.nova(this.x, this.cy, VIOLET); this.hitSet.clear(); this.sweep(3, { poise: 90, kb: 460, box: { l: this.x - 270, r: this.x + 270, t: this.y - 220, b: this.y + 40 }, type: 'shadow' }); });
  }
  drink() { const d = Save.data; if (d.potions < 1 || this.hp >= this.stats.maxHp) { Audio.play('deny'); return; } d.potions--; this.world.stat.potions++; this.set('heal'); this.anim.play('heal', { restart: true }); Audio.play('potion'); this.world.after(0.3, () => { if (this.dead || this.state !== 'heal') return; const h = this.stats.maxHp * 0.45 * this.stats.heal * this.world.diff.heal; this.heal(h); this.world.fx.number(this.x, this.y - 110, `+${Math.round(h)}`, '#7fe0a0'); this.world.fx.burst(this.x, this.cy, 0x7fe0a0, 16); }); }

  /** An enemy hit arrives. Returns parry | block | evade | hit. */
  receive(h) {
    const w = this.world; const s = this.stats; if (this.dead) return 'evade';
    if (this.inv > 0) { if (this.state === 'dash' && !this.evadeT) { this.evadeT = 1; w.after(0.5, () => { this.evadeT = 0; }); if (this.st < 0.13 && w.echoT <= 0) { w.echo(); Save.data.stats.echo = (Save.data.stats.echo || 0) + 1; this.gainEnergy(14); this.phantom = true; w.fx.number(this.x, this.y - 138, 'TIME ECHO', '#9fdcff', 1.3); return 'evade'; } w.fx.number(this.x, this.y - 112, 'Evade', '#cfe0ff'); this.gainEnergy(6); } return 'evade'; }
    const front = Math.sign(h.x - this.x) === this.face || Math.abs(h.x - this.x) < 10;
    if (this.state === 'block' && front && !h.unblockable) {
      if (this.blockT < w.diff.parry) { w.stat.parries++; Save.data.stats.parries++; this.riposte = 3; this.gainEnergy(14); this.set('parry'); this.inv = 0.35; this.anim.play('parry', { restart: true, blend: 0.02 }); const p = this.rig.at('hand'); w.fx.parry(p.x + this.face * 12, p.y - 10); w.hitstop(0.13); w.shake(0.35); Audio.play('parry'); w.fx.number(this.x, this.y - 116, 'PARRY', '#fff0b0', 1.3); if (s.special === 'steady') this.stam = Math.min(s.maxStam, this.stam + 30); if (s.setBonus === 'bulwark') this.heal(s.maxHp * 0.06); return 'parry'; }
      const c = h.dmg * 1.5 * (1 - Skills.rank('iron_guard') * 0.18); if (this.form <= 0) { this.stam -= c; this.stamWait = 0.7; } this.vx = -this.face * 170; Audio.play('block'); w.fx.sparks(this.x + this.face * 24, this.cy, -this.face, 0xffe0a0, 7); w.shake(0.12);
      if (this.stam <= 0) { this.stam = 0; this.set('broken'); w.fx.number(this.x, this.y - 112, 'Guard broken', '#ff8a7a'); } else this.hp -= Math.min(this.hp - 1, Math.round(h.dmg * 0.12)); return 'block';
    }
    let dmg = mitigate(h.dmg, s.def) * s.resistSkill * (h.shadow ? 100 / (100 + s.resist * 2) : 1); const sh = Skills.rank('shadow_shield'); if (sh && this.shadow) { const a = Math.min(dmg * sh * 0.25, this.energy); this.energy -= a; dmg -= a; w.fx.ring(this.x, this.cy, VIOLET, 60); }
    dmg = Math.max(1, Math.round(dmg)); this.hp -= dmg; w.stat.taken += dmg; w.fx.number(this.x, this.y - 104, `${dmg}`, '#ff6b7d', 1.1); this.hits = 0; this.grav = 1;
    if (this.hp <= 0 && Skills.rank('last_stand') && !this.stood) { this.stood = true; this.hp = Math.round(s.maxHp * 0.25); this.inv = 1.5; w.fx.nova(this.x, this.cy, 0xffe0a0); w.fx.number(this.x, this.y - 130, 'LAST STAND', '#ffd166', 1.3); }
    if (this.hp <= 0) { this.die(h.dir); return 'hit'; }
    this.rig.flash(0.09, 0xff4a5e); this.inv = Math.max(this.inv, h.tick ? 0.15 : 0.62); w.fx.burst(this.x, this.cy, 0xff4a5e, 9); w.shake(0.4); w.hitstop(0.06); w.ui.hurt(); Audio.play('hurt');
    if (this.form <= 0 && !h.tick) { this.set('hurt'); this.vx = (h.dir || -this.face) * (h.kb || 230); this.vy = Math.min(this.vy, -140); this.anim.play('hurt', { restart: true, blend: 0.02 }); } return 'hit';
  }
  die(dir) { this.hp = 0; this.dead = true; this.form = 0; this.clone = 0; this.rig.tint(null); this.vx = (dir || 1) * 160; this.vy = -200; this.set('dead'); this.anim.play('death', { restart: true }); this.world.slow(0.25, 0.9); Audio.play('death'); this.world.playerDied(); }
  revive(x, y) { Object.assign(this, { x, y, vx: 0, vy: 0, dead: false, hp: this.stats.maxHp, stam: this.stats.maxStam, inv: 1.2, form: 0, grav: 1, energy: Math.max(this.energy, this.stats.maxEnergy * 0.5) }); this.rig.pts = null; this.set('move'); this.anim.play('idle', { restart: true }); if (this.shadow) this.setShadow(false); }
  render(dt) {
    const w = this.world; const big = this.form > 0 ? 1.14 : 1; this.scale += (big - this.scale) * Math.min(1, dt * 9); super.render(dt);
    // looks: dark violet while dashing or in Shadow Form, a violet cast in Shadow
    const dash = this.state === 'dash'; this.rig.shade(this.dead ? 0xffffff : dash ? 0x6a3cff : this.form > 0 ? 0x7a52d8 : this.shadow ? 0xc4a8ff : 0xffffff);
    if ((this.form > 0 || this.shadow || this.state === 'cast') && !this.dead) { this.auraT = (this.auraT || 0) - dt; if (this.auraT <= 0) { const strong = this.form > 0 || this.state === 'cast'; this.auraT = strong ? 0.028 : 0.07; w.fx.aura(this.x, this.y, 104 * this.scale, strong ? 1.7 : 0.55); } }
    const shield = this.state === 'block' || this.state === 'parry' ? 0.85 : 0; this.bubble.alpha += (shield - this.bubble.alpha) * Math.min(1, dt * 16); this.bubble.setPosition(this.x, this.y - 54).setScale((0.46 + 0.02 * Math.sin(w.time * 6)) * (this.state === 'parry' ? 1.2 : 1)).setRotation(w.time * 1.4 * this.face);
    this.renderClone(dt);
  }
  /** The clone is a second Kael made of shadow. It mirrors every move. */
  renderClone(dt) {
    const on = this.clone > 0 && !this.dead; if (!on) { if (this.cloneRig) { this.world.fx.aura(this.cloneRig.x, this.y, 96, 3); this.cloneRig.destroy(); this.cloneRig = null; } return; }
    const c = this.cloneAt(); if (!this.cloneRig) { this.cloneRig = new RigView(this.world.scene, this.rig.look, 13); this.cloneRig.tint(0x3c1a96); }
    this.cloneRig.update(dt, { ...this.anim.pose }, c.x, this.y, c.face, 1, 0.9); this.cloneBody = { x: c.x, y: this.y, face: c.face, scale: 1, rig: this.cloneRig }; if ((this.cg = (this.cg || 0) - dt) <= 0) { this.cg = 0.05; this.world.fx.aura(c.x, this.y, 96, 0.9); }
  }
  destroy() { super.destroy(); this.cloneRig?.destroy(); this.bubble.destroy(); }
}
