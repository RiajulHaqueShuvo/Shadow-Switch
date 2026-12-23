// Paints body parts to canvases once, then caches them. Used by the game and by menu portraits.
import { atlasPart, dyed } from './Atlas.js';

export const PS = 4; // canvas pixels per game unit
const cache = new Map();
/** Part = {key, canvas, px, py} where px,py is the joint, in units from the top left. */
export function part(key, w, h, px, py, draw) {
  let p = cache.get(key); if (p) return p;
  const canvas = document.createElement('canvas'); canvas.width = Math.ceil(w * PS); canvas.height = Math.ceil(h * PS);
  const c = canvas.getContext('2d'); c.scale(PS, PS); c.translate(px, py); c.lineJoin = 'round'; c.lineCap = 'round'; draw(c);
  p = { key, canvas, px, py, w, h }; cache.set(key, p); return p;
}
const INK = 'rgba(8,5,14,.85)';
/** Turns a flat painted part into the look of the character art: deep shadow below, brush strokes and a bright rim. */
function finish(p, rim, { fur = 0, dark = 0.62, low = '#0a0416', side = false } = {}) {
  if (p.done) return p; p.done = true; const { canvas: cv } = p; const c = cv.getContext('2d'); const W = cv.width; const H = cv.height; const mask = document.createElement('canvas'); mask.width = W; mask.height = H; const m = mask.getContext('2d'); m.drawImage(cv, 0, 0); let r = 5; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.lineCap = 'round';
  for (let i = 0; i < fur; i++) { const x = rnd() * W; const y = rnd() * H; const l = 7 + rnd() * 17; c.strokeStyle = rnd() < 0.62 ? `rgba(8,3,16,${0.25 + rnd() * 0.4})` : `rgba(255,225,255,${0.05 + rnd() * 0.16})`; c.lineWidth = 1 + rnd() * 2.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - l * 0.6, y + l * 0.15, x - l, y + l * 0.55); c.stroke(); }
  const g = c.createLinearGradient(0, 0, W * 0.25, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.45, 'rgba(10,4,22,.25)'); g.addColorStop(1, low); c.globalAlpha = dark; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
  const edge = document.createElement('canvas'); edge.width = W; edge.height = H; const e = edge.getContext('2d'); for (const [dx, dy, col, a] of [[5, 7, rim, 0.75], [2.5, 3.5, '#fff', 0.85]]) { e.globalCompositeOperation = 'source-over'; e.clearRect(0, 0, W, H); e.drawImage(mask, 0, 0); e.globalCompositeOperation = 'source-in'; e.fillStyle = col; e.fillRect(0, 0, W, H); e.globalCompositeOperation = 'destination-out'; e.drawImage(mask, dx, side ? 0 : dy); c.globalAlpha = a; c.drawImage(edge, 0, 0); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; return p;
}
function shape(c, fill, pts, ink = true, lw = 1) { c.beginPath(); pts(c); c.closePath(); c.fillStyle = fill; c.fill(); if (ink) { c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); } }
const gx = (c, a, b, ...cols) => { const g = c.createLinearGradient(a, 0, b, 0); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; };
const gy = (c, a, b, ...cols) => { const g = c.createLinearGradient(0, a, 0, b); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; };
function limb(c, len, a, b, s, ink = true) {
  shape(c, gx(c, -a, a, s.dark, s.base, s.base, s.light), (p) => { p.moveTo(-a, 0); p.quadraticCurveTo(-a * 1.2, len * 0.4, -b, len); p.arc(0, len, b, Math.PI, 0, true); p.quadraticCurveTo(a * 1.15, len * 0.35, a, 0); p.arc(0, 0, a, 0, Math.PI, true); }, ink);
}
function glowLine(c, s, pts, lw = 1.2) { if (!s.glow) return; c.save(); c.strokeStyle = s.glow; c.shadowColor = s.glow; c.shadowBlur = 10; c.lineWidth = lw; c.beginPath(); pts(c); c.stroke(); c.restore(); }

// ---- weapons point down from the grip. `len` is where the tip is.
const LEN = { guardian_sword: 62, iron_blade: 62, shadow_fang: 58, eclipse_blade: 74, void_reaper: 72, jagged: 56, dagger: 38, great: 76, bow: 30, hammer: 30, staff: 46, oathbreaker: 66 };
export const bladeLen = (id) => LEN[id] || 50;
function weapon(id) {
  if (id === 'bow') return finish(part('wp:bow', 44, 84, 26, 42, (c) => { c.strokeStyle = 'rgba(255,240,190,.7)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-14, -34); c.lineTo(-14, 34); c.stroke(); c.strokeStyle = '#1b160e'; c.lineWidth = 5; const p = () => { c.beginPath(); c.moveTo(-14, -35); c.quadraticCurveTo(8, -24, 0, 0); c.quadraticCurveTo(8, 24, -14, 35); c.stroke(); }; p(); c.strokeStyle = '#a8894a'; c.lineWidth = 2.8; p(); }), '#ffe9a8', { dark: 0.4 });
  if (id === 'hammer') return part('wp:hammer', 30, 52, 15, 10, (c) => { shape(c, '#6b4a32', (p) => p.rect(-1.6, -6, 3.2, 36)); shape(c, gx(c, -10, 10, '#3b4152', '#a9b7c9', '#5a6478'), (p) => p.rect(-10, 24, 20, 12)); });
  if (id === 'staff') return finish(part('wp:staff', 40, 100, 20, 36, (c) => { shape(c, gx(c, -2, 2, '#1a1412', '#7a6040', '#2a1e16'), (p) => p.rect(-1.8, -34, 3.6, 72)); c.shadowColor = '#6affe0'; c.shadowBlur = 24; shape(c, '#d8fff4', (p) => { p.moveTo(0, 36); p.lineTo(6, 45); p.lineTo(0, 56); p.lineTo(-6, 45); }); c.shadowBlur = 0; c.strokeStyle = '#d8b064'; c.lineWidth = 2.6; c.beginPath(); c.arc(0, 45, 11, -0.9, 4.05); c.stroke(); }), '#ffe9a8', { dark: 0.2 });
  if (id === 'oathbreaker') return dyed(atlasPart('wp:eclipse_blade'), '#5fe0c8');
  return atlasPart(`wp:${id}`);
}
const shield = () => finish(part('wp:shield', 44, 66, 22, 33, (c) => {
  shape(c, gx(c, -17, 17, '#12141d', '#3b4152', '#8792b0'), (p) => { p.moveTo(-15, -26); p.quadraticCurveTo(0, -32, 15, -26); p.quadraticCurveTo(18, 6, 0, 30); p.quadraticCurveTo(-18, 6, -15, -26); }, true, 1.4);
  c.strokeStyle = '#8a93b8'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-12, -22); c.quadraticCurveTo(0, -27, 12, -22); c.quadraticCurveTo(14, 5, 0, 25); c.quadraticCurveTo(-14, 5, -12, -22); c.stroke();
  c.shadowColor = '#ff5470'; c.shadowBlur = 12; c.strokeStyle = '#ff5470'; c.lineWidth = 2; c.beginPath(); c.arc(0, -4, 6.5, 0.6, 5.6); c.stroke();
}), '#aab8ff', { fur: 40, dark: 0.7 });

/** All parts for a human look, in draw order from back to front. */
export function humanParts(look) {
  const sw = look.sword; const A = (n, st) => atlasPart(`${n}:${st || 'base'}`); const far = 0.6; const c = look.chest; const l = look.boots;
  const list = [
    ['uarmB', A('uarm', c), far], ['farmB', A('farm', look.gloves), far], sw === 'bow' && ['weapon', weapon('bow'), 1], look.shield && ['shield', shield(), 1], ['tail', A('tail', c), 0.8],
    ['thighB', A('thigh', l), far], ['footB', A('foot', l), far], ['shinB', A('shin', l), far], ['coatF', A('coatF', c), 0.85], ['thighF', A('thigh', l), 1], ['footF', A('foot', l), 1], ['shinF', A('shin', l), 1], ['coatN', A('coatN', c), 1],
    ['torso', A('torso', c), 1], ['head', atlasPart(`head:${look.base}:${look.helmet || 'base'}`), 1], sw && sw !== 'bow' && ['weapon', weapon(sw), 1], ['farmF', A('farm', look.gloves), 1], ['uarmF', A('uarm', c), 1],
  ];
  // a shield is carried in front of the body
  const wear = (p, name) => (look.stone ? dyed(p, look.stone, true) : look.dye && name !== 'weapon' ? dyed(p, look.dye) : p); const out = list.filter(Boolean).map(([name, p, shade]) => ({ name, part: wear(p, name), shade }));
  if (look.shield) { const i = out.findIndex((x) => x.name === 'shield'); out.push(out.splice(i, 1)[0]); }
  return out;
}
