import Phaser from 'phaser';
import { Backdrop, ensureFx } from './Backdrop.js';
import { RigView } from '../art/RigView.js';
import { AnimationController } from '../systems/AnimationController.js';
import { paintGround } from '../art/Scenery.js';
import { PROLOGUE, OUTRO, OUTRO2 } from '../data/story.js';
import { Audio } from '../systems/AudioSystem.js';
import { UI } from '../ui/UI.js';

const LIST = { prologue: PROLOGUE, outro: OUTRO, outro2: OUTRO2 };
/** Plays the prologue or a chapter ending, one painted scene at a time. */
export class StoryScene extends Phaser.Scene {
  constructor() { super('Story'); }
  create({ i = 0, next, list = 'prologue' }) {
    ensureFx(this); const S = (this.S = LIST[list][i]); this.t = 0; this.bg = new Backdrop(this, S.theme, { baseY: 0 }); const key = `story-g-${S.theme}`; if (!this.textures.exists(key)) this.textures.addCanvas(key, paintGround(S.theme, 1000, 200, 5)); for (const x of [-1000, 0]) this.add.image(x, 426, key).setOrigin(0).setScale(0.5).setDepth(0);
    this.actors = S.actors.map((a) => { const o = { ...a, rig: new RigView(this, a.look, 10), anim: null }; o.anim = new AnimationController(o.rig.beast, o.rig.golem); o.anim.play(a.clip); if (a.ghost) o.rig.root.setAlpha(0.6); return o; });
    if (S.orbs) this.orbs = [0xfff0c0, 0x9a45ff].map((c) => [this.add.image(0, 0, 'fx-glow').setTint(c).setBlendMode('ADD').setScale(4).setDepth(20), this.add.image(0, 0, 'fx-star').setTint(0xffffff).setBlendMode('ADD').setScale(1.4).setDepth(21)]);
    if (S.burst) { Audio.play('burst'); for (let k = 0; k < 7; k++) this.time.delayedCall(k * 260, () => { const r = this.add.image(60, 170, 'fx-ring').setTint(k % 2 ? 0xffffff : 0xb26bff).setBlendMode('ADD').setScale(0.2).setDepth(20); this.tweens.add({ targets: r, scale: 22, alpha: 0, duration: 1600, onComplete: () => r.destroy() }); }); }
    this.cameras.main.fadeIn(700, 5, 2, 10); Audio.place(S.theme); Audio.heat(0); Audio.music('calm'); UI.caption(S.text, () => { if (i + 1 < LIST[list].length) this.scene.restart({ i: i + 1, next, list }); else next(); }, next);
  }
  update(_, ms) {
    const dt = Math.min(0.05, ms / 1000); this.t += dt; const S = this.S; const h = 430 - Math.min(40, this.t * 6); const z = this.scale.height / h; const vw = this.scale.width / z; const sh = S.shake ? Math.max(0, 1.6 - this.t) * 12 : 0; const cx = -S.pan / 2 + Math.min(S.pan, this.t * 7) + (Math.random() - 0.5) * sh; const cy = (innerHeight < 480 ? 342 : 295) + (Math.random() - 0.5) * sh; this.cameras.main.setZoom(z).centerOn(cx, cy); this.bg.update({ x: cx - vw / 2, y: cy - h / 2, width: vw, height: h, centerX: cx, centerY: cy });
    for (const a of this.actors) a.rig.update(dt, a.anim.update(dt), a.x, 440 - (a.ghost ? 12 + Math.sin(this.t * 2) * 5 : 0), a.flip ? -1 : a.x > 60 && a.ghost ? -1 : 1, 1, a.ghost ? 0.5 + Math.sin(this.t * 3) * 0.12 : 1);
    if (this.orbs) this.orbs.forEach((pair, k) => { const a = this.t * 0.9 + k * Math.PI; for (const o of pair) o.setPosition(Math.cos(a) * 92, 250 + Math.sin(a) * 34); });
  }
}
