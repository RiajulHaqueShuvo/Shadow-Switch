// State machine for normal enemies:
// spawn > patrol > detect > chase > windup > active > recover, plus block, dodge, flinch, stagger, enrage, retreat.
import { Audio } from './AudioSystem.js';
const rnd = (a, b) => a + Math.random() * (b - a);
/** Humans step at their real speed, beasts use their own clips. */
const walk = (e, clip, speed) => { if (e.rig.beast) e.anim.play(clip, { speed }); else e.stride(); };
export const EnemyAI = {
  update(e, dt, w) {
    const p = w.player; const d = e.def; const dx = p.x - e.x; const dist = Math.abs(dx); const dir = Math.sign(dx) || 1; e.cool -= dt;
    if (d.nest) { e.vx = 0; if (e.state === 'spawn') { e.alpha = Math.min(1, e.st / 0.5); if (e.st > 0.5) e.set('nest'); } return; }
    switch (e.state) {
      case 'blink': { e.vx = 0; if (e.st < 0.22) { e.alpha = 1 - e.st / 0.22; return; } if (!e.gone2) { e.gone2 = true; const s = p.face || 1; let x = w.clampX(p.x - s * 74); if (w.floorAt(x, p.y - 30) > p.y + 60) x = w.clampX(p.x + s * 74); e.x = x; e.y = Math.min(w.floorAt(x, p.y - 30), 440); e.rig.pts = null; w.fx.ring(x, e.y - 50, 0xb04aff, 70); w.fx.aura(x, e.y, 96, 3); Audio.play('shadow'); } e.alpha = Math.min(1, (e.st - 0.3) / 0.16); e.faceTo(p.x); if (e.st > 0.46) { e.alpha = 1; e.gone2 = false; e.blinkCd = d.blink * w.diff.cooldown * (0.8 + Math.random() * 0.5); const pick = Math.random() < 0.5 ? 'behind' : 'twin'; e.startAttack(d.attacks.find((q) => q.id === pick)); } return; }
      case 'spawn': e.anim.play('idle'); e.alpha = Math.min(1, e.st / 0.5); if (e.st > 0.6) { e.alpha = 1; e.set('detect'); } return;
      case 'wake': e.brake(dt); e.shakeX = Math.sin(e.st * 70) * 1.6; e.anim.play(e.st < 0.55 ? 'statue' : 'guardIdle', { blend: 0.3 }); if (e.st > 0.95) { e.shakeX = 0; e.set('detect'); } return;
      case 'patrol': {
        const go = Math.sin(w.time * 0.8 + e.id) > 0 ? 1 : -1; if (Math.abs(Math.sin(w.time * 0.8 + e.id)) > 0.5 && w.groundAhead(e, go)) { e.vx = go * e.speed * 0.3; e.face = go; walk(e, 'walk', 0.7); } else { e.brake(dt); e.anim.play('idle'); }
        if ((dist < d.detect && Math.abs(p.y - e.y) < 170) || e.aggro) { e.set('detect'); w.fx.alert(e); } return;
      }
      case 'detect': e.brake(dt); e.faceTo(p.x); e.anim.play('idle'); if (e.st > 0.3) e.set('chase'); return;
      case 'flinch': e.brake(dt, 6); if (e.st > 0.24) { if (e.wary && Math.random() < 0.5 * w.diff.smart) { e.wary = false; this.defend(e, w, 1); } else e.set('chase'); } return;
      case 'stagger': e.brake(dt, 8); if (e.st > e.stT) { e.set('chase'); e.cool = 0.3; e.steel = 0.5; } return;
      case 'enrage': e.brake(dt); e.anim.play(e.rig.beast ? 'idle' : 'float'); if (e.st > 0.6) e.set('chase'); return;
      case 'block': e.brake(dt, 12); e.faceTo(p.x); e.anim.play(d.shield ? 'shieldUp' : 'block', { blend: 0.05 }); if (e.st > (e.guardFor || 0.55)) { e.set('chase'); e.cool = Math.min(e.cool, 0.15); } return;
      case 'dodge': if (e.st > 0.3) { e.set('chase'); e.cool = Math.min(e.cool, 0.2); } return;
      case 'retreat': { const away = -dir; e.face = dir; if (w.groundAhead(e, away) && !e.hitWall) { e.vx = away * e.speed; walk(e, 'walk', 1.3); } else { e.brake(dt); e.anim.play('idle'); } if (e.st > e.retT || dist > d.prefer * 1.3) e.set('chase'); return; }
      case 'chase': break;
      default: return;
    }
    // ---- chase: positioning and decisions
    if (p.dead) { e.brake(dt); e.anim.play('idle'); return; }
    if (d.enrageAt && !e.enraged && e.hp < e.maxHp * d.enrageAt) { e.enraged = true; e.speed *= 1.2; e.set('enrage'); e.inv = 0.5; w.fx.nova(e.x, e.cy, 0xff4a5e, 0.5); w.fx.number(e.x, e.y - e.h - 16, 'ENRAGED', '#ff5d7a', 1.2); return; }
    // react once to each swing. Repeating one kind of attack makes this more likely.
    if (p.state === 'attack' && p.phase === 'w' && p.swing !== e.seen && dist < 150 && Math.abs(p.y - e.y) < 90) {
      e.seen = p.swing; const same = p.spam.filter((s) => s.id === p.spam[p.spam.length - 1].id).length; const bored = Math.max(0, same - 5) * 0.09 * w.diff.smart;
      if (this.defend(e, w, 0, bored)) return;
    }
    if (d.blink) { e.blinkCd = (e.blinkCd ?? 1.4) - dt; if (e.blinkCd <= 0 && e.onGround && p.onGround && w.tokens() < w.diff.tokens) { e.set('blink'); e.inv = 0.42; e.anim.play('dash'); w.fx.aura(e.x, e.y, 96, 3); return; } }
    if (d.retreats && dist < 90 && e.cool > 0.25 && Math.random() < dt * 5 * w.diff.smart) { e.set('retreat'); e.retT = rnd(0.35, 0.7); return; }
    const high = p.y < e.y - 70; const low = p.y > e.y + 50;
    if (e.onGround && e.jumpCd <= 0 && !d.ranged && dist < 190 && high && p.onGround) { e.vy = -760; e.vx = dir * 170; e.onGround = false; e.jumpCd = 1.6; e.anim.play('jump'); return; }
    if (low && e.onOneway && dist < 260 && !d.ranged) { e.drop = 0.25; return; }
    if (!e.onGround) { if (!e.rig.beast) e.anim.play(e.vy < 0 ? 'jump' : 'fall'); return; }
    e.faceTo(p.x);
    if (e.cool <= 0 && Math.abs(p.y - e.y) < (d.ranged ? 260 : 85) && w.tokens() < w.diff.tokens) {
      const opts = d.attacks.filter((a) => !a.chainOnly && dist < a.range + p.w / 2 && dist > (a.minRange || 0) && (!a.projectile || dist > 120) && (!a.ward || w.enemies.some((o) => o !== e && !o.dead && !o.def.nest && !(o.ward > 0) && o.state !== 'sleep'))); if (opts.length) { const a = opts[Math.floor(Math.random() * opts.length)]; e.startAttack(a); e.stopChain = a.next && !d.miniboss ? Math.random() > 0.4 + w.diff.chain : false; return; }
    }
    // no turn to attack yet: keep some distance and circle
    const waiting = w.tokens() >= w.diff.tokens && !d.ranged; const want = d.ranged ? d.prefer : waiting || e.cool > 0.4 ? Math.max(d.prefer * 1.5, 125) : d.prefer * 0.85; const slack = 26; let move = 0; if (dist > want + slack) move = dir; else if (dist < want - slack) move = -dir;
    if (move && w.groundAhead(e, move)) { const v = e.speed * (move === dir ? 1 : 0.62); e.vx += (move * v - e.vx) * Math.min(1, dt * 9); if (e.hitWall && e.jumpCd <= 0) { e.vy = -640; e.jumpCd = 1; } walk(e, 'run', Math.max(0.7, v / 150)); } else { e.brake(dt); e.anim.play('idle'); }
  },
  /** Tries to block or dodge. Returns true when it does. */
  defend(e, w, extra = 0, bored = 0) {
    const d = e.def; const k = w.diff.smart; const r = Math.random(); const canBlock = d.block > 0 || bored > 0.1; const pb = canBlock && !e.rig.beast && !d.ranged ? (d.block + extra * 0.4) * k + bored : 0; const pd = (d.dodge + extra * 0.25 * (d.dodge > 0 ? 1 : 0)) * k + (d.dodge > 0 ? bored : 0);
    if (r < Math.min(0.85, pb)) { e.set('block'); e.guardFor = rnd(0.45, 0.8); e.guardHits = 0; e.vx = 0; return true; }
    if (r > 1 - Math.min(0.75, pd)) { const p = w.player; const away = Math.sign(e.x - p.x) || 1; const back = w.groundAhead(e, away, 150) && Math.random() < 0.7; e.set('dodge'); e.inv = 0.28; e.vx = (back ? away : -away) * (back ? 430 : 620); e.vy = -190; e.onGround = false; e.anim.play(e.rig.beast ? 'run' : 'dash', { restart: true, blend: 0.03 }); e.rig.ghost(0x66e0d0, 0.3, 0.4); return true; }
    return false;
  },
};
