import { Save } from './SaveSystem.js';
import { Audio } from './AudioSystem.js';
const COLOR = { gold: 0xffd166, iron: 0xa9c4e0, crystal: 0xb26bff, core: 0x59d8ff, essence: 0xff9a3c };
export const Loot = {
  drop(w, e) {
    const d = e.def; const k = w.diff.loot; const put = (type, n, val = 1) => { for (let i = 0; i < n; i++) w.drops.push({ type, val, x: e.x, y: e.y - 40, vx: (Math.random() - 0.5) * 320, vy: -260 - Math.random() * 240, t: 0, img: w.scene.add.image(e.x, e.y, type === 'gold' ? 'fx-glow' : 'fx-star').setTint(COLOR[type]).setScale(type === 'gold' ? 0.2 : 0.42).setDepth(16) }); };
    const gold = Math.round((d.gold[0] + Math.random() * (d.gold[1] - d.gold[0])) * k); const coins = Math.min(12, Math.ceil(gold / 4)); put('gold', coins, Math.round(gold / coins)); const big = e.boss || d.miniboss;
    if (big) { put('iron', 5); put('crystal', 4); put('core', e.boss ? 2 : 1); } else { if (Math.random() < 0.34 * k) put('iron', 1); if (Math.random() < 0.13 * k) put('crystal', 1); }
  },
  update(w, dt) {
    const p = w.player;
    w.drops = w.drops.filter((o) => {
      o.t += dt; const dx = p.x - o.x; const dy = p.cy - o.y; const dist = Math.hypot(dx, dy);
      if (o.t > 0.55 && !p.dead && (dist < 260 || !w.enc)) { const v = 460 + o.t * 260; o.x += (dx / dist) * v * dt; o.y += (dy / dist) * v * dt; if (dist < 26) { Save.data.mats[o.type] += o.val; if (o.type === 'gold') w.stat.gold += o.val; else w.fx.number(p.x, p.y - 118, `+1 ${o.type}`, '#e8d8ff', 0.75); Audio.play('coin'); o.img.destroy(); return false; } } else { o.vy += 1300 * dt; o.x += o.vx * dt; o.y += o.vy * dt; const g = w.floorAt(o.x, o.y - 30); if (o.y > g - 6) { o.y = g - 6; o.vy *= -0.4; o.vx *= 0.7; } if (o.y > 700) { o.img.destroy(); return false; } }
      o.img.setPosition(o.x, o.y).setRotation(o.t * 2); return true;
    });
  },
};
