// Forward kinematics. A pose (angles in degrees) becomes a transform for each body part.
// Limb angles: 0 = straight down, 90 = forward, 180 = up. Knees and elbows are relative.
import { humanParts, bladeLen } from './PartPainter.js';
import { beastParts } from './BeastPainter.js';
import { golemParts } from './GolemPainter.js';
import { LOOKS } from './looks.js';
import { drawCape } from './Atlas.js';

const D = Math.PI / 180;
const TH = 27; const SH = 25; // thigh and shin length
export const STANCE = { hx: 0, hy: 0, pl: 1, to: 8, hd: 0, au: 28, al: 48, bu: -18, bl: 42, tu: 26, tl: 18, su: -20, sl: 14, sw: 118, fa: 0, fb: 0, r: 0 };
export const BSTANCE = { hx: 0, hy: 0, pl: 1, to: 0, nk: 0, jw: 6, fu: 8, fl: 4, gu: -6, gl: 4, bu: 14, bl: 34, cu: 4, cl: 30, tw: 0, r: 0 };

const spin = (p, r, cy) => { const c = Math.cos(r); const s = Math.sin(r); const y = p.y - cy; const x = p.x; p.x = x * c - y * s; p.y = x * s + y * c + cy; if (p.rot !== undefined) p.rot += r; return p; };

export function solveHuman(p, out, look) {
  const lean = p.to * D; const ux = Math.sin(lean); const uy = -Math.cos(lean);
  const pt = (o, a, l) => ({ x: o.x + Math.sin(a * D) * l, y: o.y + Math.cos(a * D) * l });
  const hip = { x: p.hx, y: 0 }; const hf = { x: hip.x - 2.5, y: 0 }; const hb = { x: hip.x + 3, y: 0 };
  const kf = pt(hf, p.tu, TH); const kb = pt(hb, p.su, TH); const af = pt(kf, p.tu - p.tl, SH); const ab = pt(kb, p.su - p.sl, SH);
  const low = Math.max(af.y, ab.y) + 10; const dy = -low * p.pl - 60 * (1 - p.pl) + p.hy;
  for (const q of [hip, hf, hb, kf, kb, af, ab]) q.y += dy;
  const neck = { x: hip.x + ux * 31, y: hip.y + uy * 31 }; const sf = { x: hip.x + ux * 25 - Math.cos(lean) * 7, y: hip.y + uy * 25 - ux * 7 }; const sb = { x: sf.x + Math.cos(lean) * 12, y: sf.y + ux * 12 };
  const ef = pt(sf, p.au, 16); const wf = pt(ef, p.au + p.al, 18); const eb = pt(sb, p.bu, 16); const wb = pt(eb, p.bu + p.bl, 18);
  const set = (n, o, rot) => { const t = out[n] || (out[n] = {}); t.x = o.x; t.y = o.y; t.rot = rot; };
  const hd = lean * 0.45 + p.hd * D;
  set('torso', hip, lean); const swing = (p.coat || 0) * D; set('coatN', { x: hip.x - 1, y: hip.y - 1 }, -(Math.min(p.tu, 40) * 0.5 - 12) * D + swing); set('coatF', { x: hip.x + 4, y: hip.y - 1 }, -(Math.max(p.tu, p.su) * 0.5 - 12) * D + swing * 0.7); set('tail', { x: hip.x, y: hip.y + 6 }, -(p.su * 0.4) * D + swing); set('head', neck, hd); set('thighF', hf, -p.tu * D); set('thighB', hb, -p.su * D); set('shinF', kf, -(p.tu - p.tl) * D); set('shinB', kb, -(p.su - p.sl) * D);
  set('footF', af, (p.fa - (p.tu - p.tl) * 0.45) * D); set('footB', ab, (p.fb - (p.su - p.sl) * 0.45) * D); set('uarmF', sf, -p.au * D); set('farmF', ef, -(p.au + p.al) * D); set('uarmB', sb, -p.bu * D); set('farmB', eb, -(p.bu + p.bl) * D);
  const bow = look.sword === 'bow'; const hand = bow ? wb : wf; const L = bladeLen(look.sword);
  set('weapon', hand, bow ? -(p.bu + p.bl - 90) * D : -p.sw * D); set('shield', { x: hip.x + ux * 14 + 15 + (wb.x - hip.x) * 0.12, y: hip.y + uy * 14 + (wb.y - hip.y - uy * 14) * 0.12 }, lean * 0.5);
  const tip = pt(hand, p.sw, L); const mid = pt(hand, p.sw, L * 0.35);
  const eye = { x: neck.x + Math.cos(hd) * 4 + Math.sin(hd) * 6, y: neck.y + Math.sin(hd) * 4 - Math.cos(hd) * 6 };
  const cape = { x: sf.x + 1, y: sf.y - 3 }; const capeF = { x: sf.x + 5, y: sf.y - 5 };
  out.pts = { tip, mid, hand, eye, cape, capeF, chest: { x: hip.x + ux * 22, y: hip.y + uy * 22 } };
  if (p.r) { const r = p.r * D; for (const n in out) if (n !== 'pts') spin(out[n], r, -48); for (const n in out.pts) spin(out.pts[n], r, -48); }
  return out;
}
export function solveBeast(p, out) {
  const pt = (o, a, l) => ({ x: o.x + Math.sin(a * D) * l, y: o.y + Math.cos(a * D) * l }); const b = p.to * D; const cb = Math.cos(b); const sb = Math.sin(b);
  const at = (x, y) => ({ x: p.hx + x * cb - y * sb, y: x * sb + y * cb }); const fs = at(40, 8); const gs = at(48, 6); const bs = at(-44, 2); const cs = at(-36, 0);
  const legs = [['ff', fs, p.fu, p.fl], ['fb', gs, p.gu, p.gl], ['bf', bs, p.bu, p.bl], ['bb', cs, p.cu, p.cl]].map(([n, o, u, l]) => { const k = pt(o, u, 34); const a = pt(k, u - l, 32); return { n, o, u, l, k, a }; });
  const low = Math.max(...legs.map((l) => l.a.y)) + 8; const dy = -low * p.pl - 76 * (1 - p.pl) + p.hy;
  const set = (n, o, rot) => { const t = out[n] || (out[n] = {}); t.x = o.x; t.y = o.y + dy; t.rot = rot; };
  for (const l of legs) { set(`${l.n}U`, l.o, -l.u * D); set(`${l.n}L`, l.k, -(l.u - l.l) * D); set(`${l.n}P`, l.a, -(l.u - l.l) * 0.3 * D); }
  set('body', at(0, 0), b); const nk = at(58, -18); const nr = b + p.nk * D; set('head', nk, nr); const jr = nr + p.jw * D; set('jaw', { x: nk.x + Math.cos(nr) * 6 - Math.sin(nr) * 8, y: nk.y + Math.sin(nr) * 6 + Math.cos(nr) * 8 }, jr);
  let o = at(-56, -10); let a = -70 + p.tw; for (let i = 0; i < 4; i++) { set(`tail${i}`, o, -a * D); o = pt(o, a, 21); a += -12 + p.tw * 0.5; }
  const eye = { x: nk.x + Math.cos(nr) * 18 + Math.sin(nr) * 9, y: nk.y + dy + Math.sin(nr) * 18 - Math.cos(nr) * 9 }; const mouth = { x: nk.x + Math.cos(nr) * 46, y: nk.y + dy + Math.sin(nr) * 46 + 6 };
  out.pts = { eye, mouth, tip: { x: legs[0].a.x + 14, y: legs[0].a.y + dy }, mid: { x: legs[0].k.x, y: legs[0].k.y + dy }, hand: mouth, chest: { x: at(34, 1).x, y: at(34, 1).y + dy }, cape: { x: 0, y: -80 } };
  if (p.r) { const r = p.r * D; for (const n in out) if (n !== 'pts') spin(out[n], r, -60); for (const n in out.pts) spin(out.pts[n], r, -60); }
  return out;
}
const UA = 25; const FA = 44; // the golem's upper arm, and elbow to knuckles
/** The golem: human legs, a short wide trunk and arms that reach the ground. */
export function solveGolem(p, out) {
  const lean = p.to * D; const ux = Math.sin(lean); const uy = -Math.cos(lean); const pt = (o, a, l) => ({ x: o.x + Math.sin(a * D) * l, y: o.y + Math.cos(a * D) * l });
  const hip = { x: p.hx, y: 0 }; const hf = { x: hip.x - 6, y: 2 }; const hb = { x: hip.x + 8, y: 2 }; const kf = pt(hf, p.tu, TH); const kb = pt(hb, p.su, TH); const af = pt(kf, p.tu - p.tl, SH); const ab = pt(kb, p.su - p.sl, SH); const dy = -(Math.max(af.y, ab.y) + 9) * p.pl - 60 * (1 - p.pl) + p.hy; for (const q of [hip, hf, hb, kf, kb, af, ab]) q.y += dy;
  const on = (x, y) => ({ x: hip.x + ux * y + Math.cos(lean) * x, y: hip.y + uy * y + Math.sin(lean) * x }); const waist = on(0, 11); const neck = on(9, 64); const sf = on(-13, 54); const sb = on(24, 52); const ef = pt(sf, p.au, UA); const eb = pt(sb, p.bu, UA); const wf = pt(ef, p.au + p.al, FA); const wb = pt(eb, p.bu + p.bl, FA);
  const set = (n, o, rot) => { const t = out[n] || (out[n] = {}); t.x = o.x; t.y = o.y; t.rot = rot; }; const hd = lean * 0.4 + p.hd * D;
  set('pelvis', hip, lean * 0.4); set('torso', waist, lean); set('head', neck, hd); set('thighF', hf, -p.tu * D); set('thighB', hb, -p.su * D); set('shinF', kf, -(p.tu - p.tl) * D); set('shinB', kb, -(p.su - p.sl) * D); set('footF', af, (p.fa - (p.tu - p.tl) * 0.45) * D); set('footB', ab, (p.fb - (p.su - p.sl) * 0.45) * D); set('uarmF', sf, -p.au * D); set('farmF', ef, -(p.au + p.al) * D); set('uarmB', sb, -p.bu * D); set('farmB', eb, -(p.bu + p.bl) * D);
  const chest = { x: waist.x + ux * 32 + Math.cos(lean) * 17, y: waist.y + uy * 32 + Math.sin(lean) * 17 }; const eye = { x: neck.x + Math.cos(hd) * 11 + Math.sin(hd) * 13, y: neck.y + Math.sin(hd) * 11 - Math.cos(hd) * 13 }; out.pts = { tip: wf, mid: ef, hand: wb, eye, mouth: eye, chest, cape: sf, capeF: sf };
  if (p.r) { const r = p.r * D; for (const n in out) if (n !== 'pts') spin(out[n], r, -60); for (const n in out.pts) spin(out.pts[n], r, -60); } return out;
}
export const resolveLook = (l) => (typeof l === 'string' ? LOOKS[l] : l);
export const partsFor = (l, key) => (l.beast ? beastParts(key, l) : l.golem ? golemParts(key, l) : humanParts(l));

/** Draws a character into a normal 2D canvas (menu portraits, dialogue). */
export function drawToCanvas(ctx, lookIn, pose, x, y, scale) {
  const look = resolveLook(lookIn); const out = solveHuman(pose, {}, look);
  if (look.cloak) { const p = out.pts.cape; ctx.save(); ctx.translate(x + p.x * scale, y + p.y * scale); ctx.scale(scale, scale); drawCape(ctx, look.cloak); ctx.restore(); }
  for (const { name, part, shade } of humanParts(look)) {
    const t = out[name]; ctx.save(); ctx.translate(x + t.x * scale, y + t.y * scale); ctx.rotate(t.rot); if (shade < 1) ctx.filter = `brightness(${shade})`; ctx.drawImage(part.canvas, -part.px * scale, -part.py * scale, part.w * scale, part.h * scale); ctx.restore();
  }
}
