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
/** The torn cape, in the given colour. The red original is used as painted. */
export function capePart(color) {
  if (isRed(color)) return atlasPart('cape'); const key = `cape:${color}`; let p = cache.get(key); if (p) return p;
  const g = atlasPart('capeG'); const canvas = document.createElement('canvas'); canvas.width = g.canvas.width; canvas.height = g.canvas.height; const c = canvas.getContext('2d'); c.drawImage(g.canvas, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = color; c.fillRect(0, 0, canvas.width, canvas.height); c.globalCompositeOperation = 'color-dodge'; c.fillStyle = '#5a5a5a'; c.fillRect(0, 0, canvas.width, canvas.height); c.globalCompositeOperation = 'destination-in'; c.drawImage(g.canvas, 0, 0);
  p = { ...g, key, canvas }; cache.set(key, p); return p;
}
const isRed = (c) => c === '#c8182c';
/** Still cape for menus, hanging from the shoulder at 0,0. */
export function drawCape(ctx, color) { const p = capePart(color); ctx.save(); ctx.rotate(1.95); ctx.drawImage(p.canvas, -p.px, -p.py, p.w * 0.86, p.h * 0.86); ctx.restore(); }
