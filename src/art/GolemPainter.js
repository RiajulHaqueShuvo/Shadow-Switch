// The Stone Guardian: carved blocks held together by a green oath light. Same joints as a human, much longer arms.
import { part } from './PartPainter.js';

const rnd = (seed) => { let r = seed * 7919 + 17; return () => { r = (r * 16807) % 2147483647; return r / 2147483647; }; };
const P = (pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
/** One carved block: light from above, chisel marks, chips, cracks and a bright upper edge. */
function block(c, pts, L, seed, { crack = 2, glow = 0 } = {}) {
  const r = rnd(seed); const xs = pts.map((p) => p[0]); const ys = pts.map((p) => p[1]); const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; const w = x1 - x0; const h = y1 - y0; const p = P(pts);
  const g = c.createLinearGradient(x1, y0, x0, y1); g.addColorStop(0, L.light); g.addColorStop(0.4, L.base); g.addColorStop(1, L.dark); c.fillStyle = g; c.fill(p); c.save(); c.clip(p);
  for (let i = 0; i < w * h * 0.16; i++) { const x = x0 + r() * w; const y = y0 + r() * h; c.fillStyle = r() < 0.55 ? `rgba(4,10,12,${0.05 + r() * 0.16})` : `rgba(255,255,235,${0.03 + r() * 0.13})`; c.beginPath(); c.ellipse(x, y, 0.4 + r() * 2.6, 0.3 + r() * 0.9, r() * 3, 0, 7); c.fill(); }
  c.lineWidth = 0.7; for (let i = 0; i < w * 0.4; i++) { const x = x0 + r() * w; const y = y0 + r() * h; c.strokeStyle = r() < 0.5 ? 'rgba(0,0,0,.24)' : 'rgba(255,255,230,.14)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 2 + r() * 3, y + 3 + r() * 4); c.stroke(); }
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 5; c.stroke(p); c.strokeStyle = 'rgba(255,255,225,.8)'; c.lineWidth = 2.2; c.translate(-0.6, 1.2); const mx = x0 + w * 0.5; const my = y0 + h * 0.5; pts.forEach(([a, b], i) => { const [d, e] = pts[(i + 1) % pts.length]; const X = (a + d) / 2 - mx; const Y = (b + e) / 2 - my; if (X * 0.45 / w - Y / h < 0.12) return; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }); c.translate(0.6, -1.2);
  for (let i = 0; i < crack; i++) { let x = x0 + (0.2 + r() * 0.6) * w; let y = y0 + r() * h * 0.4; let a = 0.8 + r() * 1.6; const lit = i < glow; if (lit) { c.shadowColor = L.glow; c.shadowBlur = 16; } c.strokeStyle = lit ? L.glow : 'rgba(0,4,6,.8)'; c.lineWidth = lit ? 1.7 : 1.2; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 7; k++) { a += (r() - 0.5) * 1.5; x += Math.cos(a) * h * 0.1; y += Math.sin(a) * h * 0.12; c.lineTo(x, y); } c.stroke(); c.shadowBlur = 0; }
  c.restore(); c.strokeStyle = 'rgba(3,8,10,.95)'; c.lineWidth = 1; c.stroke(p);
}
const crest = (c, x, y, s, L) => { c.save(); c.strokeStyle = L.gold; c.lineWidth = s * 0.16; c.shadowColor = '#000'; c.shadowBlur = 4; c.beginPath(); c.arc(x, y, s, 0, 7); c.moveTo(x - s * 1.4, y); c.lineTo(x + s * 1.4, y); c.stroke(); c.restore(); };
const orb = (c, x, y, s, L) => { c.save(); const g = c.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, '#fff'); g.addColorStop(0.35, L.glow); g.addColorStop(1, 'rgba(0,30,30,0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - s, y - s, s * 2, s * 2); c.restore(); };
const done = new Map();
export function golemParts(k, L) {
  if (done.has(k)) return done.get(k); const id = (n) => `bs:${k}:${n}`;
  const thigh = part(id('th'), 40, 50, 20, 12, (c) => block(c, [[-12, -8], [8, -10], [13, 2], [11, 24], [7, 32], [-9, 32], [-13, 16]], L, 3, { crack: 2, glow: 1 }));
  const shin = part(id('sh'), 44, 48, 20, 10, (c) => { block(c, [[-10, -4], [10, -6], [14, 8], [12, 25], [-11, 25], [-14, 10]], L, 4); block(c, [[-9, -8], [9, -9], [13, 0], [7, 6], [-9, 5]], L, 5, { crack: 0 }); });
  const foot = part(id('ft'), 50, 26, 18, 10, (c) => block(c, [[-13, -7], [8, -8], [20, -1], [24, 9], [-14, 9]], L, 6, { crack: 1 }));
  const pelvis = part(id('pv'), 60, 44, 30, 18, (c) => { block(c, [[-18, -12], [17, -12], [21, 2], [11, 12], [0, 19], [-12, 12], [-21, 3]], L, 7, { crack: 2 }); crest(c, 2, 0, 5, L); });
  const torso = part(id('to'), 116, 96, 56, 74, (c) => {
    for (const [x, y, s] of [[-24, -52, 1], [-31, -36, 0.85], [-30, -20, 0.66]]) block(c, [[x - 8 * s, y + 6], [x - 20 * s, y - 11 * s], [x + 3 * s, y - 7 * s], [x + 10, y + 8]], L, 20 - y, { crack: 0 });
    block(c, [[-17, 4], [-20, -12], [-32, -26], [-33, -46], [-19, -58], [10, -62], [29, -52], [36, -34], [32, -18], [20, -8], [18, 5]], L, 8, { crack: 5, glow: 3 });
    // the seam in the chest, where the oath light lives
    const seam = P([[6, -45], [21, -48], [30, -36], [25, -19], [12, -15], [3, -28]]); c.save(); c.shadowColor = L.glow; c.shadowBlur = 40; const g = c.createRadialGradient(17, -32, 1, 17, -32, 20); g.addColorStop(0, '#fff'); g.addColorStop(0.3, L.glow); g.addColorStop(1, '#04302e'); c.fillStyle = g; c.fill(seam); c.restore(); c.strokeStyle = '#041214'; c.lineWidth = 2.6; c.stroke(seam);
    for (const [a, b, q, w] of [[3, -40, 28, -26], [9, -48, 22, -16], [30, -40, 6, -21]]) { c.strokeStyle = L.dark; c.lineWidth = 4.4; c.beginPath(); c.moveTo(a, b); c.lineTo(q, w); c.stroke(); c.strokeStyle = L.gold; c.lineWidth = 1.7; c.stroke(); }
    crest(c, -13, -34, 8, L);
  });
  const head = part(id('hd'), 60, 62, 26, 46, (c) => { // five faces of five councilors, one looking out
    block(c, [[-15, 4], [-18, -12], [-13, -28], [2, -34], [15, -27], [19, -14], [16, -3], [12, 5]], L, 9, { crack: 3, glow: 1 });
    c.fillStyle = L.gold; c.strokeStyle = '#1a1206'; c.lineWidth = 1; for (const [x, h] of [[-13, 10], [-6, 13], [2, 16], [9, 13], [15, 9]]) { const p = P([[x - 3.6, -25], [x, -25 - h], [x + 3.6, -25]]); c.fill(p); c.stroke(p); } c.fillRect(-16, -27, 34, 5); c.strokeRect(-16, -27, 34, 5);
    c.fillStyle = '#020a0c'; c.fill(P([[2, -17], [17, -15], [15, -9], [4, -10]])); orb(c, 11, -13, 10, L); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(11, -13, 2.6, 1.5, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.75)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(6, -3); c.lineTo(15, -4); c.moveTo(-9, -14); c.lineTo(-4, -13); c.moveTo(-9, -5); c.lineTo(-5, -5); c.stroke();
  });
  const upper = part(id('ua'), 60, 58, 30, 22, (c) => { block(c, [[-9, 4], [9, 2], [11, 27], [-9, 28]], L, 10, { crack: 1, glow: 1 }); block(c, [[-17, 6], [-20, -7], [-10, -17], [8, -18], [19, -8], [18, 5], [8, 12], [-8, 13]], L, 11, { crack: 2 }); crest(c, 0, -3, 5, L); });
  const fore = part(id('fa'), 60, 72, 30, 14, (c) => { block(c, [[-11, -6], [10, -8], [16, 8], [15, 24], [-14, 24], [-16, 8]], L, 12, { crack: 3, glow: 1 }); block(c, [[-17, 22], [15, 20], [21, 30], [19, 44], [8, 50], [-12, 50], [-20, 40]], L, 13, { crack: 2 }); c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 1.8; for (const x of [-8, 1, 10]) { c.beginPath(); c.moveTo(x, 36); c.lineTo(x, 49); c.stroke(); } c.strokeStyle = L.gold; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-15, 17); c.lineTo(15, 17); c.stroke(); });
  const out = [['uarmB', upper, 0.55], ['farmB', fore, 0.55], ['thighB', thigh, 0.58], ['footB', foot, 0.58], ['shinB', shin, 0.58], ['thighF', thigh, 1], ['footF', foot, 1], ['shinF', shin, 1], ['pelvis', pelvis, 1], ['head', head, 1], ['torso', torso, 1], ['farmF', fore, 1], ['uarmF', upper, 1]].map(([name, p, shade]) => ({ name, part: p, shade })); done.set(k, out); return out;
}
