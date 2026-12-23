import { Fighter } from './Fighter.js';
import { Audio } from '../systems/AudioSystem.js';

/** A friend who fights next to Kael. Enemies ignore them, and they never steal the last hit. */
export class Ally extends Fighter {
  constructor(world, look, x, y) { super(world, x, y, { look, scale: 0.98, depth: 11 }); this.cool = 1; this.set('move'); this.anim.play('idle'); }
  update(dt) {
    const w = this.world; const p = w.player; this.st += dt; this.cool -= dt; this.drop = Math.max(0, this.drop - dt); let foe = null; let bd = 420;
    if (w.enc) for (const e of w.enemies) { if (e.dead || e.state === 'spawn' || e.state === 'sleep' || Math.abs(e.y - this.y) > 90) continue; const d = Math.abs(e.x - this.x); if (d < bd) { bd = d; foe = e; } }
    if (this.state === 'attack') { this.brake(dt, 8); if (!this.hit && this.st > 0.2) { this.hit = true; const e = this.foe; if (e && !e.dead && e.hp > 1 && Math.abs(e.x - this.x) < 105) { e.takeHit({ dmg: Math.min(e.hp - 1, Math.max(2, Math.round(p.stats.atk * 0.45))), poise: 9, kb: 40, type: 'light', x: this.x, dir: this.face }); } } if (this.st > 0.55) { this.set('move'); this.cool = 1.1 + Math.random() * 0.9; } } else {
      const tx = foe ? foe.x - Math.sign(foe.x - this.x || 1) * 66 : p.x - p.face * 78; const dx = tx - this.x; if (foe) this.faceTo(foe.x);
      if (foe && this.cool <= 0 && Math.abs(foe.x - this.x) < 92) { this.foe = foe; this.hit = false; this.set('attack'); const c = Math.random() < 0.5 ? 'atk1' : 'atk2'; this.anim.attack(c, 0.17, 0.1, 0.28); w.fx.slash(this, c, 0x8fe0b8, 0.1, 80); Audio.play('slash'); } else if (Math.abs(dx) > (foe ? 16 : 40)) { const dir = Math.sign(dx); const v = Math.min(290, 120 + Math.abs(dx) * 1.2); this.vx += (dir * v - this.vx) * Math.min(1, dt * 9); if (!foe) this.face = dir; if (this.onGround && (this.hitWall || !w.groundAhead(this, dir, 30) || p.y < this.y - 90)) { this.vy = -760; } if (this.onGround) this.stride(); } else { this.brake(dt); if (this.onGround) this.anim.play('idle'); }
      if (!this.onGround) this.anim.play(this.vy < 60 ? 'jump' : 'fall');
    }
    const b = w.bounds; w.bounds = null; w.physics(this, dt); w.bounds = b;
    if (this.y > 640 || Math.abs(this.x - p.x) > 640) { if (!p.onGround) return; w.fx.burst(p.x - 40, p.cy, 0x8fe0b8, 12); this.x = p.x - p.face * 40; this.y = p.y - 2; this.vx = this.vy = 0; this.rig.pts = null; }
  }
}
