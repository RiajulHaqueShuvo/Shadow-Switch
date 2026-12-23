// Chooses boss attacks from the current phase and runs phase changes.
import { Audio } from './AudioSystem.js';
export const BossPhases = {
  cur: (e) => e.def.phases[e.phase],
  update(e, dt, w) {
    const p = w.player; const ph = this.cur(e); const dist = Math.abs(p.x - e.x); e.windK = ph.wind;
    if (e.state === 'sleep') { e.anim.play('idle'); return; }
    if (e.state === 'intro') { e.brake(dt); if (e.st > 1.5) { e.set('chase'); e.wait = 0.6; e.anim.play('idle'); } return; }
    if (e.state === 'stagger') { e.brake(dt, 8); if (e.st > e.stT) { e.set('chase'); e.wait = 0.35; } return; }
    if (e.state !== 'chase') return;
    const nxt = e.def.phases[e.phase + 1]; if (nxt && e.hp / e.maxHp < ph.until) { this.next(e, w, nxt); return; }
    if (p.dead) { e.brake(dt); e.anim.play('idle'); return; }
    if (e.wait === undefined) e.wait = 0.4; if (e.fresh !== true) { e.fresh = true; if (e.wait <= 0) e.wait = ph.idle[0] + Math.random() * (ph.idle[1] - ph.idle[0]); e.wait *= w.diff.cooldown; }
    e.wait -= dt; e.faceTo(p.x); const far = dist > 215; if (far) { e.vx += (e.face * e.speed * ph.speed - e.vx) * Math.min(1, dt * 6); if (e.rig.beast) e.anim.play(dist > 420 ? 'run' : 'walk', { speed: ph.speed, blend: 0.18 }); else if (e.stride(0.18)) { w.shake(0.12); w.fx.dust(e.x + e.face * 30, e.y, 5); Audio.play('land'); } } else { e.brake(dt); e.anim.play('idle', { blend: 0.2 }); }
    if (e.wait <= 0) {
      const A = e.def.attacks; let ok = ph.pool.filter((id) => dist <= (A[id].maxRange || 9999) && dist >= (A[id].minRange || 0) && id !== e.last); if (!ok.length) ok = ph.pool.filter((id) => dist <= (A[id].maxRange || 9999) && dist >= (A[id].minRange || 0)); if (!ok.length) return;
      const id = ok[Math.floor(Math.random() * ok.length)]; e.last = id; e.fresh = false; e.wait = 0; e.startAttack(A[id], ph.wind);
    }
  },
  intro(e) { e.set('intro'); e.anim.attack('roar', 0.5, 0.8, 0.3); },
  next(e, w, ph) {
    e.phase++; e.enraged = !!ph.enraged; e.poise = e.def.poise; e.set('intro'); e.inv = 1.6; e.anim.attack('roar', 0.45, 0.9, 0.3); e.fresh = false; e.wait = 0; w.clearShots();
    w.after(0.45, () => { Audio.play('roar'); w.shake(1); w.fx.nova(e.x, e.cy, e.def.hue || (e.enraged ? 0xff4a8a : 0xb26bff)); if (ph.shed) { Audio.play('crack'); for (let i = 0; i < 5; i++) w.fx.dust(e.x + (Math.random() - 0.5) * 160, e.y - Math.random() * e.h, 10); w.fx.burst(e.x, e.cy, 0xa8bcb4, 50); } const p = w.player; if (Math.abs(p.x - e.x) < 260 && !p.dead) { p.vx = Math.sign(p.x - e.x) * 520; p.vy = -200; } });
    if (ph.line) w.after(1.2, () => w.talk(ph.line, () => { if (ph.gift === 'shadowForm' && !w.player.dead) w.player.castForm(true); }));
  },
};
