// Loads the packed character art and hands out single body parts.
import url from './atlas/parts.webp';
import data from './atlas/parts.json';

const S = data.scale; const cache = new Map(); let sheet = null;
export async function loadAtlas() { const im = new Image(); im.src = url; await im.decode(); sheet = im; }
/** Part = {key, canvas, px, py, w, h}: px,py is the joint, sizes in game units. */
export function atlasPart(key) {
  let p = cache.get(key); if (p) return p; const m = data.parts[key]; if (!m) throw new Error(`No art for ${key}`);
  const [x, y, w, h, px, py] = m; const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h; canvas.getContext('2d').drawImage(sheet, x, y, w, h, 0, 0, w, h);
  p = { key, canvas, px, py, w: w / S, h: h / S }; cache.set(key, p); return p;
}
/** The same art in another material: cloth of another colour, or carved stone with cracks. */
export function dyed(p, color, stone = false) {
  const key = `${stone ? 'st' : 'dy'}${color}:${p.key}`; let q = cache.get(key); if (q) return q; const W = p.canvas.width; const H = p.canvas.height; const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; const c = canvas.getContext('2d'); c.drawImage(p.canvas, 0, 0); c.globalCompositeOperation = 'color'; c.fillStyle = color; c.fillRect(0, 0, W, H);
  if (stone) { let r = W * 31 + H; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; }; c.globalCompositeOperation = 'color-dodge'; c.fillStyle = '#747874'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'screen'; c.fillStyle = '#2c3434'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; for (let i = 0; i < (W * H) / 60; i++) { c.fillStyle = rnd() < 0.6 ? `rgba(8,12,14,${0.05 + rnd() * 0.2})` : `rgba(255,255,240,${0.04 + rnd() * 0.16})`; c.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 5, 1 + rnd() * 2); } c.strokeStyle = 'rgba(6,10,12,.75)'; for (let i = 0; i < 3; i++) { let x = W * (0.2 + rnd() * 0.6); let y = rnd() * H * 0.5; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - 0.5) * W * 0.22; y += H * 0.08; c.lineTo(x, y); } c.stroke(); } }
  c.globalCompositeOperation = 'destination-in'; c.drawImage(p.canvas, 0, 0); q = { ...p, key, canvas }; cache.set(key, q); return q;
}
/** The torn cape, in the given colour. The red original is used as painted. */
export function capePart(color) {
  if (isRed(color)) return atlasPart('cape'); const key = `cape:${color}`; let p = cache.get(key); if (p) return p;
  const g = atlasPart('capeG'); const canvas = document.createElement('canvas'); canvas.width = g.canvas.width; canvas.height = g.canvas.height; const c = canvas.getContext('2d'); c.drawImage(g.canvas, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = color; c.fillRect(0, 0, canvas.width, canvas.height); c.globalCompositeOperation = 'color-dodge'; c.fillStyle = '#5a5a5a'; c.fillRect(0, 0, canvas.width, canvas.height); c.globalCompositeOperation = 'destination-in'; c.drawImage(g.canvas, 0, 0);
  p = { ...g, key, canvas }; cache.set(key, p); return p;
}
const isRed = (c) => c === '#c8182c';
/** Still cape for menus, hanging from the shoulder at 0,0. */
export function drawCape(ctx, color) { const p = capePart(color); ctx.save(); ctx.rotate(1.95); ctx.drawImage(p.canvas, -p.px, -p.py, p.w * 0.86, p.h * 0.86); ctx.restore(); }
