// Painted combat effects: crescent slashes, the dash spear, flames and the shield ring.
const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return [cv, cv.getContext('2d')]; };
const rgb = (n) => [(n >> 16) & 255, (n >> 8) & 255, n & 255]; const css = (c, a = 1) => `rgba(${c.map(Math.round).join()},${a})`; const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const W = [255, 255, 255]; const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
// crescent between two arcs that meet in sharp tips; r = outer radius, th = thickness, tip = tip angle in degrees
function crescent(c, r, th, tip) {
  const a = (tip * Math.PI) / 180; const tx = r * Math.cos(a); const ty = r * Math.sin(a); const q = r - th; const m = (tx * tx + ty * ty - q * q) / (2 * (tx - q)); const r2 = q - m; const b = Math.atan2(ty, tx - m);
  c.beginPath(); c.arc(0, 0, r, -a, a); c.arc(m, 0, r2, b, -b, true); c.closePath();
}
export function paintSlash(color) {
  const [cv, c] = mk(360, 360); const base = rgb(color); const hot = mix(base, W, 0.72); const deep = mix(base, [40, 0, 90], 0.45); c.translate(150, 180); const r = rng(7);
  c.save(); c.shadowColor = css(base); c.shadowBlur = 34; c.fillStyle = css(base, 0.55); crescent(c, 158, 62, 112); c.fill(); c.restore();
  let g = c.createRadialGradient(-30, 0, 104, -10, 0, 170); g.addColorStop(0, css(deep, 0.55)); g.addColorStop(0.3, css(base, 0.95)); g.addColorStop(0.62, css(mix(base, [255, 170, 255], 0.55))); g.addColorStop(0.86, css(mix(base, W, 0.86))); g.addColorStop(0.93, '#fff'); g.addColorStop(1, css(mix(base, [255, 150, 255], 0.5))); c.fillStyle = g; crescent(c, 160, 54, 112); c.fill();
  c.save(); crescent(c, 160, 54, 112); c.clip(); c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const q = 98 + r() * 58; const s = (r() - 0.5) * 2.9; const l = 0.25 + r() * 0.7; c.strokeStyle = i % 3 ? css(W, 0.25 + r() * 0.4) : css(deep, 0.35); c.lineWidth = 1 + r() * 3; c.beginPath(); c.arc(-6 + (158 - q) * -0.35, 0, q, s, s + l); c.stroke(); } c.restore();
  for (let i = 0; i < 9; i++) { const s = -1.7 + r() * 3.2; c.save(); c.rotate(s); c.strokeStyle = css(i % 2 ? hot : base, 0.8); c.lineWidth = 1.2 + r() * 2.4; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 164 + r() * 9, 0, 0.1 + r() * 0.24); c.stroke(); c.restore(); }
  return cv;
}
export function paintSpear(color) {
  const [cv, c] = mk(460, 170); const base = rgb(color); const hot = mix(base, W, 0.7); c.translate(0, 85); const r = rng(11); const g = c.createLinearGradient(0, 0, 450, 0); g.addColorStop(0, css(base, 0)); g.addColorStop(0.45, css(base, 0.75)); g.addColorStop(0.8, css(hot)); g.addColorStop(1, '#fff');
  c.shadowColor = css(base); c.shadowBlur = 26; c.fillStyle = g; const p = (pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
  p([[446, 0], [360, -14], [270, -58], [310, -16], [20, -5], [20, 5], [310, 16], [270, 58], [360, 14]]); c.shadowBlur = 8; for (let i = 0; i < 16; i++) { const y = (r() - 0.5) * 120; const x = 20 + r() * 210; const l = 60 + r() * 130; c.globalAlpha = 0.35 + r() * 0.5; p([[x, y], [x + l, y * 0.86 - 2.5], [x + l + 20, y * 0.84], [x + l, y * 0.86 + 2.5]]); } c.globalAlpha = 1; c.fillStyle = '#fff'; p([[440, 0], [340, -5], [130, 0], [340, 5]]); return cv;
}
export function paintFlame(color) {
  const [cv, c] = mk(96, 160); const base = rgb(color); const lay = (k, col, a) => { c.save(); c.translate(48, 150); c.scale(k, k); c.fillStyle = css(col, a); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-44, -4, -40, -52, -18, -78); c.bezierCurveTo(-22, -60, -10, -56, -8, -72); c.bezierCurveTo(-6, -98, 6, -116, 18, -140); c.bezierCurveTo(12, -104, 26, -92, 32, -62); c.bezierCurveTo(42, -26, 30, -2, 0, 0); c.fill(); c.restore(); };
  c.shadowColor = css(base); c.shadowBlur = 12; lay(1, mix(base, [30, 0, 80], 0.55), 0.85); c.shadowBlur = 0; lay(0.74, base, 0.9); lay(0.46, mix(base, [255, 150, 255], 0.65), 0.95); lay(0.24, mix(base, W, 0.85), 0.95); return cv;
}
export function paintShield(color) {
  const [cv, c] = mk(300, 300); const base = rgb(color); const hot = mix(base, W, 0.6); c.translate(150, 150); let g = c.createRadialGradient(0, 0, 60, 0, 0, 132); g.addColorStop(0, css(base, 0)); g.addColorStop(0.75, css(base, 0.14)); g.addColorStop(1, css(base, 0.5)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 130, 0, 7); c.fill();
  c.shadowColor = css(base); c.shadowBlur = 20; c.strokeStyle = css(hot, 0.9); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 130, 0, 7); c.stroke(); c.fillStyle = css(mix(base, W, 0.8)); c.rotate(0.3); crescent(c, 134, 15, 100); c.fill(); c.rotate(2.9); crescent(c, 133, 9, 70); c.fill(); return cv;
}
