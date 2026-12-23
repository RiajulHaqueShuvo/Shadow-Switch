import { RigView } from '../art/RigView.js';
import { AnimationController } from '../systems/AnimationController.js';

let uid = 1;
export class Fighter {
  constructor(world, x, y, { look, w = 34, h = 96, scale = 1, depth = 12 }) {
    Object.assign(this, { world, x, y, w, h, scale, id: uid++, vx: 0, vy: 0, face: 1, onGround: false, hitWall: false, drop: 0, inv: 0, alpha: 1, dead: false, state: 'idle', st: 0, grav: 1 });
    this.rig = new RigView(world.scene, look, depth); this.anim = new AnimationController(this.rig.beast, this.rig.golem);
  }
  set(state) { this.state = state; this.st = 0; }
  get cy() { return this.y - this.h * 0.55; }
  box() { return { l: this.x - this.w / 2, r: this.x + this.w / 2, t: this.y - this.h, b: this.y }; }
  faceTo(x) { if (Math.abs(x - this.x) > 4) this.face = x > this.x ? 1 : -1; }
  /** Walk or run animation that matches the real speed. Returns true when a foot lands. */
  stride(blend) { return this.anim.pace(this.vx * this.face, this.scale * this.rig.bulk, blend); }
  brake(dt, k = 9) { this.vx *= Math.exp(-k * dt); }
  render(dt) { const p = this.anim.update(dt); this.rig.update(dt, p, this.x + (this.shakeX || 0), this.y, this.face, this.scale, this.alpha); }
  destroy() { this.rig.destroy(); }
}
export const overlap = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
