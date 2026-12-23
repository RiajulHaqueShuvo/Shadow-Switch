import Phaser from 'phaser';
import { Backdrop, ensureFx } from './Backdrop.js';
import { RigView } from '../art/RigView.js';
import { AnimationController } from '../systems/AnimationController.js';
import { paintGround, paintProp } from '../art/Scenery.js';
import { Equipment } from '../systems/EquipmentSystem.js';
import { Save } from '../systems/SaveSystem.js';
import { Audio } from '../systems/AudioSystem.js';
import { UI } from '../ui/UI.js';

/** Title screen and Ember Camp (the safe zone). */
export class CampScene extends Phaser.Scene {
  constructor() { super('Camp'); }
  create({ title = false } = {}) {
    ensureFx(this); this.title = title; const theme = title ? 'hollow' : 'forest'; this.bg = new Backdrop(this, theme, { baseY: 0 }); this.t = 0; this.actors = [];
    const tx = (k, f) => { if (!this.textures.exists(k)) this.textures.addCanvas(k, f()); return k; }; for (let i = 0; i < 4; i++) this.add.image(-900 + i * 500, 426, tx(`camp-g-${theme}-${i}`, () => paintGround(theme, 500, 200, i + 3))).setOrigin(0).setScale(0.5).setDepth(0);
    const prop = (n, x, k = 1) => this.add.image(x, 444, tx(`camp-${theme}-${n}`, () => paintProp(n, theme))).setOrigin(0.5, 1).setScale(k / 2).setDepth(-5);
    if (title) { prop('ribs', -330, 1.3); prop('crystal', -230); prop('crystal', 330, 1.2); prop('column', 420, 1.2);  } else {
      prop('tree', -370, 1.2); prop('tree', 400, 1.25); prop('shroom', 250); prop('shroom', -210); this.add.particles(0, 428, 'fx-glow', { x: { min: -15, max: 15 }, speedY: { min: -170, max: -60 }, speedX: { min: -18, max: 18 }, scale: { start: 0.7, end: 0 }, alpha: { start: 0.75, end: 0 }, lifespan: { min: 400, max: 950 }, tint: [0xff7a2c, 0xffb04a, 0xff5a2c], blendMode: 'ADD', frequency: 32 }).setDepth(9); this.fire = this.add.image(0, 400, 'fx-glow').setTint(0xff9a4a).setBlendMode('ADD').setScale(9).setAlpha(0.3).setDepth(8);
      this.actor(Equipment.look(), -80, 1, 'sit'); this.actor('toren', 205, 1, 'hammer', 1.05); if (Save.data.missions.m2) this.actor('seren', 88, -1, 'sit'); this.anvil = this.add.graphics().setDepth(11); this.anvil.fillStyle(0x15101c).fillRect(238, 408, 46, 11).fillRect(251, 418, 20, 14).fillRect(243, 431, 36, 9); }
    this.cameras.main.fadeIn(500, 5, 2, 10); Audio.place(theme); Audio.heat(0); Audio.music('calm'); if (title) UI.title(); else UI.camp();
  }
  actor(look, x, face, clip, scale = 1) { const a = { rig: new RigView(this, look, 10), anim: new AnimationController(), x, face, clip, scale, t: Math.random() * 3 }; a.anim.play(clip); a.anim.t = a.t; this.actors.push(a); return a; }
  refresh() { if (this.actors[0]) this.actors[0].rig.setLook(Equipment.look()); }
  update(_, ms) {
    const dt = Math.min(0.05, ms / 1000); this.t += dt; const h = this.title ? 470 : 430; const z = this.scale.height / h; const vw = this.scale.width / z; const cx = (this.title ? 0 : 20) + Math.sin(this.t * 0.2) * 14; const cy = this.title ? 252 : 292; this.cameras.main.setZoom(z).centerOn(cx, cy);
    this.bg.update({ x: cx - vw / 2, y: cy - h / 2, width: vw, height: h, centerX: cx, centerY: cy }); for (const a of this.actors) a.rig.update(dt, a.anim.update(dt), a.x, 440, a.face, a.scale); if (this.fire) this.fire.setAlpha(0.26 + Math.random() * 0.08);
  }
}
