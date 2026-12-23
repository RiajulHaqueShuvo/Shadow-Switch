// Canvas pictures for menus. They use the same painted parts as the game.
import { drawToCanvas, resolveLook } from '../art/Rig.js';
import { humanParts } from '../art/PartPainter.js';
import { STANCE } from '../art/Rig.js';
import { ITEMS } from '../data/equipment.js';

function cv(w, h) { const c = document.createElement('canvas'); const d = Math.min(2, devicePixelRatio || 1); c.width = w * d; c.height = h * d; c.style.width = `${w}px`; c.style.height = `${h}px`; const x = c.getContext('2d'); x.scale(d, d); return [c, x]; }
export function figure(look, w, h, k = h / 150) { const [c, x] = cv(w, h); drawToCanvas(x, look, { ...STANCE, sw: 22, au: 20, al: 26 }, w * 0.46, h * 0.95, k); return c; }
export function bust(look, s, flip) { const [c, x] = cv(s, s); if (flip) { x.translate(s, 0); x.scale(-1, 1); } const l = { ...resolveLook(look), sword: null, shield: false }; const k = s / 46; drawToCanvas(x, l, { ...STANCE, to: 2 }, s * 0.42, s * 0.62 + 84 * k, k); return c; }
export function itemPic(id, s) {
  const [c, x] = cv(s, s); const it = ITEMS[id]; const look = { base: 'kael', helmet: it.set, chest: it.set, gloves: it.set, boots: it.set, sword: it.slot === 'sword' ? id : null };
  const put = (n, k, px, py, rot = 0) => { const p = humanParts(look).find((q) => q.name === n).part; x.save(); x.translate(s * px, s * py); x.rotate(rot); x.scale((k * s) / 48, (k * s) / 48); x.drawImage(p.canvas, -p.px, -p.py, p.w, p.h); x.restore(); };
  if (it.slot === 'helmet') put('head', 1.1, 0.5, 0.82); else if (it.slot === 'chest') put('torso', 0.86, 0.5, 0.76); else if (it.slot === 'gloves') put('farmF', 1.6, 0.42, 0.2, -0.3); else if (it.slot === 'boots') { put('shinF', 1.1, 0.42, 0.2); put('footF', 1.1, 0.42, 0.7); } else if (it.slot === 'sword') put('weapon', 0.74, 0.2, 0.82, Math.PI + 0.72);
  else if (it.slot === 'cloak') { const g = x.createLinearGradient(0, 0, s, s); g.addColorStop(0, it.color); g.addColorStop(1, '#140b1c'); x.fillStyle = g; x.beginPath(); x.moveTo(s * 0.36, s * 0.16); x.quadraticCurveTo(s * 0.5, s * 0.26, s * 0.64, s * 0.16); x.quadraticCurveTo(s * 0.76, s * 0.5, s * 0.86, s * 0.84); x.lineTo(s * 0.68, s * 0.77); x.lineTo(s * 0.5, s * 0.88); x.lineTo(s * 0.32, s * 0.77); x.lineTo(s * 0.14, s * 0.84); x.quadraticCurveTo(s * 0.24, s * 0.5, s * 0.36, s * 0.16); x.fill(); } else { x.strokeStyle = '#d8b064'; x.lineWidth = s * 0.03; x.beginPath(); x.arc(s * 0.5, s * 0.32, s * 0.22, 0, 7); x.stroke(); x.fillStyle = it.color; x.shadowColor = it.color; x.shadowBlur = s * 0.25; x.beginPath(); x.moveTo(s * 0.5, s * 0.48); x.lineTo(s * 0.64, s * 0.64); x.lineTo(s * 0.5, s * 0.86); x.lineTo(s * 0.36, s * 0.64); x.fill(); }
  return c;
}
