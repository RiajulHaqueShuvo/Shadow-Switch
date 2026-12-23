// Paints the beasts: layered fur over muscle, a cracked skull and tapered antlers.
// Every hair is one stroke. Its colour comes from how deep it lies under the silhouette, seen from the light.
import { part, PS } from './PartPainter.js';

const TAU = Math.PI * 2; const probe = document.createElement('canvas').getContext('2d');
const rnd = (seed) => { let r = seed * 7919 + 13; return () => { r = (r * 16807) % 2147483647; return r / 2147483647; }; };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k); const css = (c, a = 1) => `rgba(${c.map((v) => Math.max(0, Math.min(255, Math.round(v)))).join()},${a})`;
/** How lit a point is, 0 deep in shadow to 1 on the edge facing the light. */
const lit = (path, x, y, lx = -0.3, ly = -0.95) => { let k = 0; for (const s of [3, 7, 13, 21, 31]) if (probe.isPointInPath(path, x + lx * s, y + ly * s)) k++; return 1 - k / 5; };
function fur(c, path, box, L, { n, len = [6, 11], flow = () => 2.7, seed = 1, wide = 1, max = 1 }) {
  const r = rnd(seed); const [x0, y0, x1, y1] = box; const D = rgb(L.dark); const B = rgb(L.base); const H = rgb(L.light); const R = rgb(L.rim); const S = [];
  c.fillStyle = L.dark; c.fill(path);
  for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0); const y = y0 + r() * (y1 - y0); if (!probe.isPointInPath(path, x, y)) continue; S.push([x, y, Math.min(max, lit(path, x, y))]); }
  S.sort((a, b) => a[0] - b[0] + (b[1] - a[1]) * 0.6);
  for (const [x, y, k0] of S) {
    const k = Math.max(0, Math.min(1, k0 + (r() - 0.5) * 0.34)); const col = k < 0.5 ? mix(D, B, k * 2) : mix(B, H, (k - 0.5) * 2); const hot = k > 0.86 && r() < 0.4; const a = flow(x, y) + (r() - 0.5) * 0.5; const l = (len[0] + r() * (len[1] - len[0])) * (typeof wide === 'function' ? wide(x, y) : wide);
    const ex = x + Math.cos(a) * l; const ey = y + Math.sin(a) * l; const w = 0.55 + r() * 0.75; const nx = -Math.sin(a) * w; const ny = Math.cos(a) * w; c.fillStyle = css(hot ? mix(col, R, 0.6) : col, 0.92);
    c.beginPath(); c.moveTo(x + nx, y + ny); c.quadraticCurveTo(x + Math.cos(a - 0.25) * l * 0.55 + nx, y + Math.sin(a - 0.25) * l * 0.55 + ny, ex, ey); c.quadraticCurveTo(x + Math.cos(a - 0.25) * l * 0.55 - nx, y + Math.sin(a - 0.25) * l * 0.55 - ny, x - nx, y - ny); c.fill();
  }
}
/** Bone: warm light above, violet shadow below, pits and hair cracks. */
function bone(c, path, box, L, seed, cracks = 5) {
  const r = rnd(seed); const [x0, y0, x1, y1] = box; const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#fffdf4'); g.addColorStop(0.35, L.bone); g.addColorStop(0.75, '#8f7f9a'); g.addColorStop(1, '#3a2c48');
  c.save(); c.fillStyle = g; c.fill(path); c.clip(path);
  for (let i = 0; i < 240; i++) { const x = x0 + r() * (x1 - x0); const y = y0 + r() * (y1 - y0); c.fillStyle = r() < 0.6 ? `rgba(60,40,70,${0.05 + r() * 0.13})` : `rgba(255,255,245,${0.05 + r() * 0.16})`; c.beginPath(); c.ellipse(x, y, 0.5 + r() * 4, 0.3 + r() * 0.9, -0.1 + r() * 0.35, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(38,22,48,.75)'; for (let i = 0; i < cracks; i++) { let x = x0 + r() * (x1 - x0); let y = y0 + r() * (y1 - y0) * 0.6; let a = r() * 6; c.lineWidth = 0.8; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(x, y); a += (r() - 0.5) * 1.3; x += Math.cos(a) * 3.4; y += Math.sin(a) * 3; c.lineTo(x, y); c.stroke(); c.lineWidth *= 0.82; } }
  c.restore(); c.strokeStyle = 'rgba(18,8,26,.9)'; c.lineWidth = 0.9; c.stroke(path);
}
const P = (f) => { const p = new Path2D(); f(p); p.closePath(); return p; };
const fang = (c, x, y, l, w, bend, L) => { const p = P((q) => { q.moveTo(x - w, y); q.quadraticCurveTo(x - w * 0.6 + bend * 0.4, y + l * 0.55, x + bend, y + l); q.quadraticCurveTo(x + w * 0.9 + bend * 0.3, y + l * 0.45, x + w, y); }); const g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, '#b9a68f'); g.addColorStop(0.5, '#fff8e8'); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.fill(p); c.strokeStyle = 'rgba(20,8,26,.8)'; c.lineWidth = 0.6; c.stroke(p); };
function antler(c, x, y, a, len, w, L, depth, r) {
  const S = []; const grow = (px, py, A, l, lw0, d) => { const n = 12; for (let i = 0; i < n; i++) { A += (r() - 0.42) * 0.11; const nx = px + Math.cos(A) * (l / n); const ny = py + Math.sin(A) * (l / n); S.push([px, py, nx, ny, lw0 * (1 - (i / n) * 0.8)]); if (d && (i === 4 || i === 8)) grow(nx, ny, A + (i === 4 ? 0.95 : -0.8), l * 0.42, lw0 * 0.58, d - 1); px = nx; py = ny; } };
  grow(x, y, a, len, w, depth); for (const [col, k, o] of [['#160a20', 1.5, 0], ['#5d4a64', 1, 0], [L.bone, 0.6, -0.17], ['#fffdf2', 0.18, -0.3]]) { c.strokeStyle = col; for (const [px, py, nx, ny, lw] of S) { c.lineWidth = lw * k; c.beginPath(); c.moveTo(px + lw * o, py + lw * o * 0.6); c.lineTo(nx + lw * o, ny + lw * o * 0.6); c.stroke(); } }
}
function rim(p, col, k) { // a thin edge of light from behind
  const { canvas: cv } = p; const W = cv.width; const H = cv.height; const e = document.createElement('canvas'); e.width = W; e.height = H; const x = e.getContext('2d'); x.drawImage(cv, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'destination-out'; x.drawImage(cv, 3, 6); const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = k; c.drawImage(e, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; return p;
}
const done = new Map();
export function beastParts(k, L) {
  if (done.has(k)) return done.get(k); const wolf = !L.hollow; const id = (n) => `bs:${k}:${n}`;
  const limbP = (n, len, a, b, sd, hair) => part(id(n), a * 2 + 26, len + a + b + 22, a + 13, a + 8, (c) => { const p = P((q) => { q.moveTo(-a, -a * 0.4); q.quadraticCurveTo(-a * 1.25, len * 0.45, -b, len); q.quadraticCurveTo(0, len + b * 1.2, b, len); q.quadraticCurveTo(a * 0.75, len * 0.5, a, 0); q.quadraticCurveTo(0, -a * 1.35, -a, -a * 0.4); }); fur(c, p, [-a * 1.4, -a * 1.2, a * 1.2, len + b * 1.3], L, { n: hair, len: [5, 10], flow: (x) => 1.72 + x * 0.012, seed: sd }); c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(b * 0.5, len * 0.3); c.quadraticCurveTo(0, len * 0.6, b * 0.2, len * 0.92); c.stroke(); });
  const up = limbP('up', 34, 16, 9, 3, 1900); const lo = limbP('lo', 32, 9.5, 6, 5, 1200);
  const paw = part(id('paw'), 54, 30, 18, 13, (c) => { const p = P((q) => { q.moveTo(-10, -7); q.quadraticCurveTo(6, -11, 17, -2); q.quadraticCurveTo(25, 3, 23, 8); q.lineTo(-11, 8); q.quadraticCurveTo(-14, 0, -10, -7); }); for (const x of [6, 14, 21]) { c.save(); c.translate(x + 2, 3); c.rotate(-1.05); fang(c, 0, 0, 13, 2.7, 3, L); c.restore(); } fur(c, p, [-13, -10, 25, 9], L, { n: 520, len: [4, 8], flow: () => 0.5, seed: 8 }); });
  const torso = P((q) => { q.moveTo(-64, -4); q.bezierCurveTo(-64, -30, -40, -36, -20, -31); q.bezierCurveTo(-2, -32, 4, -62, 34, -60); q.bezierCurveTo(62, -56, 78, -30, 70, -2); q.bezierCurveTo(66, 24, 46, 42, 28, 34); q.bezierCurveTo(8, 24, -8, 11, -24, 14); q.bezierCurveTo(-40, 24, -62, 22, -64, -4); });
  const body = part(id('body'), 210, 170, 100, 105, (c) => {
    const r = rnd(4); for (let i = 0; i < 13; i++) { const u = i / 12; const x = -52 + u * 98; const y = u < 0.45 ? -26 - u * 12 : -31 - Math.sin((u - 0.45) * 2.9) * 27; const h = 12 + Math.sin(u * 3) * 14 + r() * 5; c.save(); c.translate(x, y); c.rotate(Math.PI - 0.55 + u * 0.4); fang(c, 0, -5, h + 7, 3.6, -4, L); c.restore(); }
    fur(c, torso, [-66, -62, 74, 40], L, { n: 7600, len: [7, 13], seed: 2, flow: (x, y) => 2.75 - Math.max(0, y) * 0.018 - Math.max(0, x - 10) * 0.009, wide: (x, y) => 1 + Math.max(0, Math.min(1.1, (x - 8) / 38)) * (y < 12 ? 1 : 0.6) });
    c.save(); c.clip(torso); for (const [x, y, w, h, a, o] of [[26, 14, 24, 30, 0.3, 0.42], [-38, 8, 20, 18, -0.3, 0.36], [-12, 8, 22, 9, 0.05, 0.4], [8, -14, 7, 26, 0.5, 0.25]]) { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(0,0,0,${o})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.translate(x, y); c.rotate(a); c.scale(w, h); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); } c.restore();
    if (L.hollow) { // the open chest with the stolen light
      const hole = P((q) => { q.moveTo(8, -14); q.quadraticCurveTo(22, -30, 44, -24); q.quadraticCurveTo(62, -14, 56, 8); q.quadraticCurveTo(46, 28, 28, 24); q.quadraticCurveTo(8, 12, 8, -14); }); const g = c.createRadialGradient(34, 0, 1, 34, 0, 34); g.addColorStop(0, '#ffffff'); g.addColorStop(0.16, '#f0c8ff'); g.addColorStop(0.42, L.glow); g.addColorStop(0.75, '#3a0d66'); g.addColorStop(1, '#0a0312'); c.save(); c.shadowColor = L.glow; c.shadowBlur = 40; c.fillStyle = g; c.fill(hole); c.restore();
      for (let i = 0; i < 5; i++) { const x = 13 + i * 9.2; const rib = P((q) => { q.moveTo(x - 2.4, -25 + Math.abs(i - 2) * 3); q.quadraticCurveTo(x + 10, -2, x - 1, 21 - Math.abs(i - 2) * 3); q.quadraticCurveTo(x + 5.5, -2, x + 2, -26 + Math.abs(i - 2) * 3); }); bone(c, rib, [x - 3, -26, x + 10, 22], L, i + 3, 1); }
      fur(c, P((q) => { q.moveTo(4, -22); q.quadraticCurveTo(26, -42, 58, -28); q.quadraticCurveTo(34, -34, 6, -12); }), [2, -42, 60, -10], L, { n: 520, len: [10, 18], flow: () => 1.9, seed: 9 });
    }
    c.save(); c.lineCap = 'round'; c.strokeStyle = L.glow; c.shadowColor = L.glow; c.shadowBlur = 14; for (const [x, y, a] of L.hollow ? [[4, -8, 2.9], [2, 8, 3.3]] : [[36, -30, 2.4], [20, -6, 2.8], [-30, -16, 2.9], [48, 6, 1.8]]) { let X = x; let Y = y; let A = a; c.lineWidth = 1.7; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(X, Y); A += (r() - 0.5) * 1.2; X += Math.cos(A) * 6; Y += Math.sin(A) * 5; c.lineTo(X, Y); c.stroke(); c.lineWidth *= 0.84; } } c.restore();
  });
  const head = part(id('head'), 170, 150, 66, 108, (c) => {
    const r = rnd(12); if (L.antlers) { c.save(); c.globalAlpha = 0.75; antler(c, 2, -18, -1.95, 72, 6, L, 1, r); c.restore(); }
    fur(c, P((q) => { q.moveTo(-42, -16); q.quadraticCurveTo(-20, -36, 6, -22); q.lineTo(12, 12); q.quadraticCurveTo(-12, 34, -36, 24); q.quadraticCurveTo(-50, 4, -42, -16); }), [-48, -34, 12, 30], L, { n: 2100, len: [11, 21], flow: (x, y) => 2.95 - y * 0.024, seed: 6 });
    if (wolf) for (const [x, k] of [[-10, 0.8], [2, 1]]) fur(c, P((q) => { q.moveTo(x - 9, -14); q.lineTo(x - 15, -44 * k); q.quadraticCurveTo(x + 6, -34 * k, x + 9, -15); }), [x - 16, -46, x + 10, -12], L, { n: 420, len: [4, 8], flow: () => -1.9, seed: 7 });
    const skull = P((q) => { q.moveTo(-12, -12); q.bezierCurveTo(-8, -29, 12, -30, 23, -21); q.quadraticCurveTo(30, -20, 36, -14); q.quadraticCurveTo(50, -11, 62, -5); q.quadraticCurveTo(68, 0, 62, 6); q.quadraticCurveTo(44, 9, 27, 9); q.quadraticCurveTo(18, 16, 6, 14); q.quadraticCurveTo(-2, 6, -12, -12); });
    bone(c, skull, [-12, -28, 66, 15], L, 11, 7);
    c.fillStyle = 'rgba(40,22,54,.55)'; c.beginPath(); c.ellipse(16, 4, 13, 4.5, 0.25, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,252,240,.8)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(4, -3); c.quadraticCurveTo(17, 0, 30, -1); c.stroke(); c.beginPath(); c.moveTo(6, -19); c.quadraticCurveTo(18, -22, 28, -13); c.stroke();
    c.fillStyle = '#07030d'; c.beginPath(); c.moveTo(8, -14); c.quadraticCurveTo(18, -20, 27, -10); c.quadraticCurveTo(22, -3, 13, -4); c.quadraticCurveTo(7, -7, 8, -14); c.fill(); c.beginPath(); c.moveTo(50, -7); c.quadraticCurveTo(59, -6, 60, 0); c.quadraticCurveTo(54, 1, 50, -7); c.fill();
    if (wolf) fur(c, P((q) => { q.moveTo(-16, -14); q.bezierCurveTo(-10, -32, 14, -32, 25, -21); q.quadraticCurveTo(14, -22, 7, -15); q.quadraticCurveTo(4, -4, 8, 12); q.quadraticCurveTo(-10, 8, -16, -14); }), [-18, -32, 26, 13], L, { n: 1100, len: [5, 10], flow: () => 2.9, seed: 10 });
    c.save(); c.shadowColor = L.glow; c.shadowBlur = 34; for (const [col, w] of [[L.glow, 5.4], [L.glow, 4.2], ['#fff', 1.9]]) { c.fillStyle = col; c.beginPath(); c.ellipse(18, -10, w, w * 0.62, 0.35, 0, TAU); c.fill(); } c.restore();
    for (let i = 0; i < 8; i++) fang(c, 26 + i * 4.4, 6, i === 6 ? 17 : 6 + (i % 2) * 3, i === 6 ? 2.7 : 1.9, i === 6 ? -3 : -0.6, L);
    if (L.antlers) antler(c, 8, -21, -1.62, 84, 7.4, L, 1, r);
  });
  const jaw = part(id('jaw'), 88, 48, 16, 20, (c) => { for (let i = 0; i < 7; i++) { c.save(); c.translate(17 + i * 4.8, 3); c.scale(1, -1); fang(c, 0, -1, i === 6 ? 14 : 5 + (i % 2) * 2.5, i === 6 ? 2.4 : 1.8, i === 6 ? -2 : 0, L); c.restore(); } bone(c, P((q) => { q.moveTo(-8, -6); q.quadraticCurveTo(14, 2, 48, 2); q.quadraticCurveTo(55, 6, 47, 10); q.quadraticCurveTo(18, 15, -2, 10); q.quadraticCurveTo(-10, 3, -8, -6); }), [-9, -6, 54, 14], L, 21, 3); fur(c, P((q) => { q.moveTo(-10, -4); q.quadraticCurveTo(10, 2, 22, 7); q.quadraticCurveTo(8, 14, -6, 11); }), [-11, -5, 23, 13], L, { n: 380, len: [8, 14], flow: () => 2.3, seed: 14 }); });
  const tail = (i) => part(id(`tail${i}`), 48, 60, 24, 14, (c) => { const a = 9 - i * 1.5; const p = P((q) => { q.moveTo(-a, -3); q.lineTo(-a + 1.4, 25); q.quadraticCurveTo(0, 30, a - 1.4, 25); q.lineTo(a, -3); q.quadraticCurveTo(0, -a, -a, -3); }); fur(c, p, [-a, -a, a, 30], L, { n: 520, len: [9, 17 + i * 3], flow: (x) => 1.57 - x * 0.05, seed: 30 + i }); });
  const out = [['tail3', tail(3), 0.9], ['tail2', tail(2), 0.9], ['tail1', tail(1), 0.9], ['tail0', tail(0), 0.9], ['fbU', up, 0.5], ['fbL', lo, 0.5], ['fbP', paw, 0.5], ['bbU', up, 0.5], ['bbL', lo, 0.5], ['bbP', paw, 0.5], ['bfU', up, 1], ['bfL', lo, 1], ['bfP', paw, 1], ['body', body, 1], ['jaw', jaw, 0.95], ['head', head, 1], ['ffL', lo, 1], ['ffU', up, 1], ['ffP', paw, 1]].map(([name, p, shade]) => ({ name, part: p, shade }));
  for (const p of new Set(out.map((o) => o.part))) rim(p, L.rim, 0.42); done.set(k, out); return out;
}
