// Clips + state blending. Attack clips use phases: 0-1 windup, 1-2 active, 2-3 recover,
// so one clip fits a fast sword and a slow boss.
import { STANCE, BSTANCE } from '../art/Rig.js';
const S = (o) => ({ ...STANCE, ...o }); const B = (o) => ({ ...BSTANCE, ...o });
const { sin, cos, max, abs, PI } = Math;
const TAU = PI * 2; const mix = (a, b, k) => a + (b - a) * k;
// ---- walking and running. Each foot follows a real step: it lands on the heel, stays still on the ground, pushes off with the toe, then swings through.
// Swing keys: [time, foot x from the hip, ankle height, foot angle (+ = toe down)].
const GAIT = {
  walk: { duty: 0.62, land: 20, off: -22, hip: 46.5, bob: 1.2, swing: [[0, -22, 8, 42], [0.3, -12, 10, 34], [0.62, 9, 4, 4], [0.86, 22, 3.5, -16], [1, 20, 0, -18]] },
  run: { duty: 0.36, land: 16, off: -32, hip: 44, bob: -2.6, swing: [[0, -32, 10, 58], [0.24, -31, 22, 74], [0.5, -12, 19, 48], [0.73, 11, 9, 8], [0.89, 23, 5, -10], [1, 16, 0, -6]] },
};
for (const g of Object.values(GAIT)) g.stride = (g.land - g.off) / g.duty;
/** Smooth curve through the keys. */
const spline = (K, t, j) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const [q, r] = [K[i], K[i + 1]]; const m = (n) => { const a = K[max(0, n - 1)]; const b = K[Math.min(K.length - 1, n + 1)]; return (b[j] - a[j]) / (b[0] - a[0]); }; const h = r[0] - q[0]; const u = (t - q[0]) / h; const u2 = u * u; const u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * q[j] + (u3 - 2 * u2 + u) * h * m(i) + (3 * u2 - 2 * u3) * r[j] + (u3 - u2) * h * m(i + 1); };
function foot(g, ph) {
  ph -= Math.floor(ph); if (ph >= g.duty) { const u = (ph - g.duty) / (1 - g.duty); return [spline(g.swing, u, 1), max(0, spline(g.swing, u, 2)), spline(g.swing, u, 3)]; }
  const u = ph / g.duty; const first = g.swing[0]; const last = g.swing[g.swing.length - 1]; const roll = max(0, (u - 0.6) / 0.4) ** 1.7; const slap = max(0, 1 - u / 0.16); return [mix(g.land, g.off, u), first[2] * roll, last[3] * slap + first[3] * roll];
}
const TH = 27; const SH = 25; const DEG = 180 / PI;
/** Hip and knee angles that put the ankle at (x, y) below the hip. */
function leg(x, y) { const d = max(8, Math.min(51.7, Math.hypot(x, y))); const th = Math.atan2(x, y) + Math.acos((TH * TH + d * d - SH * SH) / (2 * TH * d)); const kn = PI - Math.acos((TH * TH + SH * SH - d * d) / (2 * TH * SH)); return [th * DEG, kn * DEG]; }
/** ph = steps taken (1 = left and right), k = 0 walk to 1 run, a = step size. */
function gait(ph, k = 0, a = 1) {
  const F = [0, 0.5].map((o) => { const w = foot(GAIT.walk, ph + o); const r = foot(GAIT.run, ph + o); return w.map((v, i) => mix(v, r[i], k)); }); const { cos: C } = Math;
  const H = mix(GAIT.walk.hip + GAIT.walk.bob * C(2 * TAU * (ph - 0.31)), GAIT.run.hip + GAIT.run.bob * C(2 * TAU * (ph - 0.18)), k) + (1 - a) * 2.4;
  const [f, b] = F.map(([x, up, toe]) => { const [t, l] = leg(x * a, H - up * mix(0.6, 1, a)); return { t, l, up: up * mix(0.6, 1, a), toe: toe * a + (t - l) * 0.45 }; });
  const c = C(TAU * (ph + 0.04)); const c2 = C(2 * TAU * ph); const lag = C(TAU * (ph - 0.08));
  return S({ hy: -Math.min(f.up, b.up), to: mix(3 + c2 * 0.8, 15 + c2 * 1.8, k), hd: mix(-1 - c2 * 0.6, -12 - c2 * 1.4, k), tu: f.t, tl: f.l, su: b.t, sl: b.l, fa: f.toe, fb: b.toe,
    au: mix(-4 - 15 * c * a, -26 - 26 * c, k), al: mix(20 - 5 * lag, 40 - 12 * lag, k), sw: mix(-26 - 9 * lag * a, -66 - 14 * lag, k), bu: mix(4 + 22 * c * a, 12 + 44 * c, k), bl: mix(20 + 9 * lag, 84 + 14 * lag, k) });
}
// f(t) returns a pose. t = seconds since start.
const LOOP = {
  idle: (t) => { const s = sin(t * 2.2); return S({ to: 3 + s * 1.2, tu: -10, tl: 6 + s, su: 20, sl: 12 + s, au: -14 + s * 2, al: 20, sw: -30 + s * 2, bu: 14 - s * 2, bl: 22, hd: 2 + s }); },
  guardIdle: (t) => { const s = sin(t * 1.6); return S({ to: 1 + s * 0.6, tu: 8, tl: 2, su: -8, sl: 2, au: 34, al: 30, sw: 4, bu: 30, bl: 30, hd: 4 + s }); },
  sit: (t) => { const s = sin(t * 1.6); return S({ pl: 0, hy: 35, to: 14 + s, tu: 78, tl: 74, su: 96, sl: 34, au: 40, al: 40, sw: 168, bu: 30, bl: 60, hd: 14 + s }); },
  hammer: (t) => { const p = (t % 1.3) / 1.3; const k = p < 0.55 ? p / 0.55 : p < 0.68 ? 1 - (p - 0.55) / 0.13 : 0; return S({ to: 14 - k * 14, au: 48 + k * 120, al: 26, sw: 88 + k * 130, bu: 44, bl: 40, tu: 22, su: -18 }); },
  reach: (t) => S({ to: 18 + sin(t * 2), au: 84, al: 6, sw: 10, bu: -30, bl: 20, tu: 38, tl: 30, su: -34, sl: 8, hd: -8 }), walk: (t) => gait(t * 1.15), run: (t) => gait(t * 1.7, 1),
  jump: () => S({ pl: 0, to: 16, tu: 74, tl: 98, su: -14, sl: 26, au: -34, al: 26, sw: -40, bu: 58, bl: 88, hd: -8 }), fall: (t) => { const s = sin(t * 14) * 3; return S({ pl: 0, to: 14, tu: 40, tl: 62, su: -30, sl: 56, au: -78 + s, al: 26, sw: -104, bu: 104 + s, bl: 30, hd: 8 }); },
  dash: () => S({ pl: 0.5, hy: 6, to: 54, tu: 70, tl: 88, su: -56, sl: 10, au: -66, al: 14, sw: -88, bu: 46, bl: 74, hd: -34 }), block: (t) => S({ to: 6 + sin(t * 3), au: 40, al: 62, sw: 146, bu: 66, bl: 60, tu: 48, tl: 50, su: -38, sl: 16, hd: -4 }),
  shieldUp: () => S({ to: 10, au: -20, al: 40, sw: 60, bu: 62, bl: 34, tu: 36, tl: 36, su: -30, sl: 22 }), stagger: (t) => S({ to: 34 + sin(t * 6) * 3, au: 10, al: 14, sw: 10, bu: 14, bl: 20, tu: 66, tl: 100, su: -14, sl: 76, hd: 24 }), float: (t) => S({ pl: 0, hy: -14 + sin(t * 3) * 3, to: -10, au: -58, al: 14, sw: -100, bu: 62, bl: 12, tu: 14, tl: 26, su: -14, sl: 34, hd: -14 }),
  tired: (t) => { const s = sin(t * 4.4); return S({ to: 32 + s * 3, au: 14, al: 10, sw: 14, bu: 34, bl: 20, tu: 34, tl: 40, su: -16, sl: 28, hd: 16 }); },
  /** Shadow Wings: arms and cape spread, legs trailing. */
  glide: (t) => { const s = sin(t * 5) * 3; return S({ pl: 0, to: 40 + s * 0.6, au: -96 + s, al: 6, sw: -120, bu: 112 - s, bl: 6, tu: -24 + s, tl: 14, su: -44 - s, sl: 22, hd: -30 }); },
  // people turned to stone in the middle of a move, and the golem
  statue: () => S({ to: 4, au: 48, al: 66, sw: 176, bu: 40, bl: 66, tu: 10, tl: 4, su: -12, sl: 4, hd: 6 }), g_idle: (t) => { const s = sin(t * 1.5); return S({ to: 9 + s * 1.5, tu: 16, tl: 20 + s * 2, su: -14, sl: 12 + s * 2, au: 2 + s * 2, al: 22, bu: 14 - s * 2, bl: 26, hd: 2 + s * 2 }); }, g_stagger: (t) => S({ to: 40 + sin(t * 5) * 2, au: 24, al: 6, bu: 30, bl: 10, tu: 62, tl: 98, su: -10, sl: 74, hd: 26 }),
  // beasts
  b_idle: (t) => { const s = sin(t * 2); return B({ to: s, hy: s * 1.4 - 1, nk: 6 + s * 4, jw: 8 + s * 4, tw: s * 14 }); }, b_walk: (t) => { const p = t * 5.4; return B({ fu: 8 + 26 * sin(p), fl: 4 + 28 * max(0, cos(p)), gu: 26 * sin(p + PI), gl: 4 + 28 * max(0, cos(p + PI)), bu: 14 + 24 * sin(p + PI), bl: 34, cu: 8 + 24 * sin(p), cl: 30, nk: 8 + sin(p * 2) * 4, tw: sin(p) * 14 }); },
  b_run: (t) => { const p = t * 13; const s = sin(p); return B({ to: s * 8, hy: -10 - 8 * cos(p), fu: 10 + 54 * s, fl: 10 + 40 * max(0, cos(p)), gu: 2 + 54 * sin(p - 0.5), gl: 10 + 40 * max(0, cos(p - 0.5)), bu: 10 - 50 * s, bl: 30 + 24 * max(0, -cos(p)), cu: 2 - 50 * sin(p - 0.5), cl: 30, nk: -8 - s * 6, jw: 18, tw: -10 + s * 14 }); },
  b_stagger: (t) => B({ to: 12, fu: 40, fl: 86, gu: 20, gl: 76, nk: 34 + sin(t * 5) * 4, jw: 22, tw: 20 }),
};
// clip: list of [phase, pose]
const KEY = {
  atk1: [[0, S({ to: -6, au: 170, al: 40, sw: 240, bu: 40, bl: 50, tu: 10, tl: 26, su: -22, sl: 24 })], [1, S({ to: -14, hx: -6, au: 196, al: 48, sw: 276, bu: 56, bl: 50, tu: 14, tl: 34, su: -30, sl: 26, hd: 8 })], [1.6, S({ to: 34, hx: 12, au: 68, al: 4, sw: 58, bu: -56, bl: 34, tu: 66, tl: 62, su: -52, sl: 2, hd: -12 })], [2, S({ to: 38, hx: 13, au: 38, al: 4, sw: 4, bu: -64, bl: 34, tu: 68, tl: 66, su: -54, sl: 2, hd: -14 })], [3, S({ to: 18, au: 4, al: 22, sw: -24, tu: 40, tl: 36, su: -34, sl: 10 })]],
  atk2: [[0, S({ to: 26, au: -20, al: 18, sw: -60, tu: 48, tl: 60, su: -40, sl: 14 })], [1, S({ to: 38, hx: -3, au: -48, al: 12, sw: -92, bu: 50, bl: 60, tu: 58, tl: 82, su: -44, sl: 16, hd: -12 })], [1.6, S({ to: 4, hx: 11, au: 108, al: 6, sw: 126, bu: -46, bl: 28, tu: 60, tl: 46, su: -50, sl: 0 })], [2, S({ to: -10, hx: 12, au: 156, al: 6, sw: 200, bu: -56, bl: 24, tu: 58, tl: 40, su: -50, sl: 0, hd: 4 })], [3, S({ to: 0, au: 130, al: 36, sw: 196, tu: 34, tl: 24, su: -30, sl: 10 })]],
  atk3: [[0, S({ to: 4, au: -46, al: 110, sw: 88, bu: 60, bl: 20 })], [1, S({ to: -6, hx: -10, au: -70, al: 136, sw: 90, bu: 84, bl: 6, tu: 26, tl: 58, su: -26, sl: 36 })], [1.45, S({ to: 44, hx: 20, au: 88, al: 2, sw: 91, bu: -74, bl: 10, tu: 80, tl: 78, su: -64, sl: 0, hd: -28 })], [2, S({ to: 46, hx: 21, au: 90, al: 0, sw: 91, bu: -78, bl: 10, tu: 80, tl: 80, su: -64, sl: 0, hd: -28 })], [3, S({ to: 18, au: 50, al: 40, sw: 100, tu: 40, tl: 36, su: -36, sl: 10 })]],
  thrust: [[0, S({ pl: 0.7, to: 50, au: 20, al: 80, sw: 88, bu: -40, tu: 70, tl: 80, su: -58, sl: 6, hd: -30 })], [1, S({ pl: 0.7, to: 52, au: 40, al: 50, sw: 90, bu: -60, tu: 74, tl: 84, su: -60, sl: 4, hd: -32 })], [1.2, S({ pl: 0.7, hy: 2, to: 58, au: 90, al: 0, sw: 91, bu: -84, bl: 8, tu: 78, tl: 92, su: -66, sl: 0, hd: -38 })], [2, S({ to: 54, au: 90, al: 0, sw: 91, bu: -84, bl: 8, tu: 80, tl: 88, su: -64, sl: 0, hd: -34 })], [3, S({ to: 18, au: 40, al: 30, sw: 60, tu: 40, tl: 36, su: -36, sl: 10 })]],
  heavy: [[0, S({ to: -4, au: 160, al: 24, sw: 206, bu: 150, bl: 30, tu: 26, tl: 36, su: -28, sl: 20 })], [1, S({ to: -20, hx: -9, au: 202, al: 26, sw: 254, bu: 188, bl: 30, tu: 40, tl: 44, su: -40, sl: 26, hd: 10 })], [1.55, S({ to: 48, hx: 14, au: 62, al: 4, sw: 62, bu: 56, bl: 10, tu: 84, tl: 102, su: -50, sl: 26, hd: -26 })], [2, S({ to: 52, hx: 14, au: 54, al: 4, sw: 50, bu: 48, bl: 10, tu: 86, tl: 106, su: -50, sl: 28, hd: -28 })], [2.4, S({ to: 48, hx: 13, au: 52, al: 6, sw: 50, bu: 42, bl: 20, tu: 80, tl: 98, su: -48, sl: 26, hd: -24 })], [3, S({ to: 16, au: 24, al: 40, sw: 80 })]],
  spin: [[0, S({ to: 18, au: -30, al: 20, sw: -70, tu: 50, tl: 66, su: -40, sl: 16 })], [1, S({ to: 34, hx: -6, au: -80, al: 14, sw: -104, bu: 60, bl: 50, tu: 66, tl: 98, su: -46, sl: 22, hd: -16 })], [1.35, S({ pl: 0.8, to: 20, au: 30, al: 10, sw: 20, bu: -30, tu: 40, tl: 96, su: 30, sl: 96, hd: -8 })], [1.7, S({ to: 30, hx: 10, au: 96, al: 4, sw: 98, bu: -80, bl: 10, tu: 78, tl: 92, su: -56, sl: 6, hd: -18 })], [2, S({ to: 24, hx: 12, au: 122, al: 6, sw: 142, bu: -90, bl: 10, tu: 78, tl: 88, su: -58, sl: 4, hd: -14 })], [3, S({ to: 14, au: 24, al: 40, sw: 60, tu: 34, su: -28 })]],
  airAtk: [[0, S({ pl: 0, to: -6, au: 180, al: 40, sw: 250, tu: 60, tl: 88, su: 0, sl: 60 })], [1, S({ pl: 0, to: -12, au: 200, al: 40, sw: 284, tu: 62, tl: 92, su: -6, sl: 60 })], [2, S({ pl: 0, to: 30, au: 34, al: 6, sw: -20, bu: -60, tu: 44, tl: 70, su: -40, sl: 50 })], [3, S({ pl: 0, to: 14, au: 0, al: 26, sw: -40, tu: 36, tl: 54, su: -26, sl: 44 })]],
  plunge: [[0, S({ pl: 0, to: -4, au: 150, al: 30, sw: 200, tu: 70, tl: 100, su: 20, sl: 80 })], [1, S({ pl: 0, hy: -6, to: -8, au: 120, al: 60, sw: 0, bu: 110, bl: 60, tu: 76, tl: 112, su: 40, sl: 100, hd: 12 })], [1.01, S({ pl: 0, to: 14, au: 40, al: 20, sw: 4, bu: 46, bl: 20, tu: 60, tl: 96, su: -20, sl: 60, hd: 14 })], [2, S({ pl: 0, to: 14, au: 40, al: 20, sw: 4, bu: 46, bl: 20, tu: 60, tl: 96, su: -20, sl: 60, hd: 14 })], [2.05, S({ to: 44, hx: 8, au: 40, al: 10, sw: 10, bu: 40, bl: 20, tu: 96, tl: 126, su: -30, sl: 70, hd: -6 })], [3, S({ to: 16, au: 24, al: 40, sw: 60 })]],
  bow: [[0, S({ to: 2, bu: 70, bl: 10, au: 60, al: 40 })], [0.35, S({ to: -4, bu: 90, bl: 0, au: 78, al: 14, tu: 20, su: -22 })], [1, S({ to: -7, bu: 90, bl: 0, au: -78, al: 166, tu: 22, su: -26, sl: 10, hd: 4 })], [1.4, S({ to: -9, bu: 92, bl: 0, au: -100, al: 60, tu: 22, su: -26, hd: 4 })], [3, S({ to: 6, bu: 40, bl: 30, au: 20, al: 40 })]],
  kick: [[0, S({ to: -6, tu: 60, tl: 90 })], [1, S({ to: -16, tu: 84, tl: 112, su: -6, sl: 20, au: -40 })], [1.6, S({ to: -26, tu: 96, tl: 8, su: -12, sl: 10, au: -60, bu: 50 })], [2, S({ to: -26, tu: 94, tl: 10, su: -12, sl: 10 })], [3, S({})]],
  raise: [[0, S({ to: 4, au: 60, al: 60, sw: 170 })], [1, S({ to: -10, au: 142, al: 20, sw: 184, bu: 110, bl: 30, hd: -14 })], [2, S({ to: -12, au: 150, al: 16, sw: 184, bu: 120, bl: 24, hd: -18 })], [3, S({})]],
  // the golem
  g_roar: [[0, S({ to: 20, au: 20, al: 30, bu: 30, bl: 30, tu: 30, tl: 44 })], [1, S({ to: 30, au: 34, al: 60, bu: 44, bl: 60, tu: 44, tl: 66, su: -10, sl: 40, hd: 20 })], [1.2, S({ to: -14, au: -70, al: 20, bu: 104, bl: 26, tu: 24, tl: 16, su: -30, sl: 8, hd: -30 })], [2, S({ to: -16, au: -76, al: 22, bu: 110, bl: 28, tu: 24, tl: 16, su: -30, sl: 8, hd: -34 })], [3, 'g_idle']],
  g_slam: [[0, S({ to: 0, au: 120, al: 20, bu: 120, bl: 20 })], [1, S({ to: -20, hx: -8, au: 186, al: 24, bu: 190, bl: 24, tu: 30, tl: 34, su: -34, sl: 20, hd: 6 })], [1.7, S({ to: 56, hx: 12, au: 44, al: -8, bu: 40, bl: -6, tu: 74, tl: 92, su: -46, sl: 26, hd: -20 })], [2, S({ to: 58, hx: 12, au: 40, al: -8, bu: 36, bl: -6, tu: 76, tl: 96, su: -46, sl: 28, hd: -18 })], [2.75, S({ to: 56, hx: 11, au: 42, al: -8, bu: 38, bl: -6, tu: 74, tl: 92, su: -46, sl: 26, hd: -8 })], [3, 'g_idle']],
  g_punch: [[0, S({ to: 0, au: -30, al: 60, tu: 20, su: -20 })], [1, S({ to: -14, hx: -10, au: -72, al: 96, bu: 60, bl: 20, tu: 12, tl: 24, su: -30, sl: 26 })], [1.5, S({ to: 34, hx: 18, au: 78, al: 4, bu: -40, bl: 40, tu: 60, tl: 56, su: -52, sl: 2, hd: -16 })], [2, S({ to: 36, hx: 18, au: 72, al: 4, bu: -44, bl: 40, tu: 62, tl: 60, su: -52, sl: 2, hd: -16 })], [3, 'g_idle']],
  g_back: [[0, S({ to: 30, au: 70, al: 10, bu: 20, tu: 50, tl: 50, su: -40, sl: 8 })], [1, S({ to: 20, hx: 6, au: 30, al: 20, bu: -66, bl: 60, tu: 40, tl: 44, su: -36, sl: 10 })], [1.6, S({ to: 24, hx: 20, au: -46, al: 40, bu: 86, bl: 6, tu: 62, tl: 58, su: -54, sl: 2, hd: -12 })], [2, S({ to: 22, hx: 20, au: -52, al: 40, bu: 116, bl: 8, tu: 62, tl: 58, su: -54, sl: 2, hd: -8 })], [3, 'g_idle']],
  g_stomp: [[0, S({ to: -4, tu: 60, tl: 70 })], [1, S({ to: -16, tu: 104, tl: 84, su: -4, sl: 12, au: -30, al: 30, bu: 70, bl: 40 })], [1.6, S({ to: 26, tu: 34, tl: 40, su: -30, sl: 20, au: 30, al: 20, bu: 30, bl: 20, hd: -8 })], [2, S({ to: 28, tu: 36, tl: 44, su: -30, sl: 22, au: 30, al: 20, bu: 30, bl: 20 })], [3, 'g_idle']],
  g_throw: [[0, S({ to: 44, au: 40, al: 0, bu: 40, bl: 0, tu: 60, tl: 80, su: -20, sl: 40 })], [0.45, S({ to: 54, au: 40, al: -6, bu: 36, bl: -6, tu: 74, tl: 96, su: -30, sl: 50, hd: -10 })], [1, S({ to: -18, hx: -8, au: 170, al: 30, bu: 178, bl: 20, tu: 20, tl: 24, su: -30, sl: 20, hd: -8 })], [1.6, S({ to: 36, hx: 14, au: 84, al: 4, bu: 80, bl: 4, tu: 60, tl: 58, su: -46, sl: 6, hd: -14 })], [2, S({ to: 38, hx: 14, au: 60, al: 6, bu: 56, bl: 6, tu: 60, tl: 60, su: -46, sl: 6 })], [3, 'g_idle']],
  g_beam: [[0, S({ to: 10, au: -20, al: 30, bu: 60, bl: 40 })], [1, S({ to: -14, au: -60, al: 40, bu: 96, bl: 50, tu: 30, tl: 40, su: -34, sl: 22, hd: -26 })], [1.15, S({ to: 26, hx: 6, au: -30, al: 40, bu: 30, bl: 40, tu: 50, tl: 62, su: -40, sl: 18, hd: 20 })], [2, S({ to: 28, hx: 6, au: -32, al: 40, bu: 28, bl: 40, tu: 50, tl: 64, su: -40, sl: 18, hd: 22 })], [3, 'g_idle']],
  g_leap: [[0, S({ to: 20, tu: 60, tl: 90 })], [1, S({ to: 34, au: -40, al: 20, bu: -30, bl: 20, tu: 78, tl: 122, su: 6, sl: 90, hd: -10 })], [1.1, S({ pl: 0, to: 6, au: 150, al: 20, bu: 160, bl: 20, tu: 50, tl: 70, su: -10, sl: 60 })], [1.8, S({ pl: 0, to: 26, au: 170, al: 30, bu: 178, bl: 30, tu: 60, tl: 90, su: 10, sl: 70 })], [2, S({ to: 50, au: 44, al: -6, bu: 40, bl: -6, tu: 84, tl: 112, su: -20, sl: 66, hd: -14 })], [3, 'g_idle']],
  // beasts
  swipe: [[0, B({ to: -6, fu: -10, fl: 20 })], [1, B({ to: -19, fu: 62, fl: 76, gu: 8, gl: 12, bu: 22, bl: 48, cu: 12, cl: 44, nk: 12, jw: 26, tw: 26 })], [1.6, B({ to: 9, hx: 16, fu: 76, fl: -8, gu: -20, gl: 6, bu: -14, bl: 20, nk: -8, jw: 30, tw: -20 })], [2, B({ to: 11, hx: 16, fu: 20, fl: 0, gu: -22, gl: 6, bu: -16, bl: 20, nk: 4, jw: 16, tw: -20 })], [3, B({})]],
  charge: [[0, B({ to: 4, nk: 22 })], [1, B({ to: 9, hx: -14, fu: 38, fl: 70, gu: 26, gl: 58, bu: 34, bl: 66, cu: 26, cl: 62, nk: 34, jw: 6, tw: 30 })], [1.001, 'b_run'], [2, 'b_run'], [3, B({})]],
  leap: [[0, B({ to: 6, fu: 34, fl: 60, bu: 34, bl: 66 })], [1, B({ to: 14, hy: 0, fu: 44, fl: 84, gu: 34, gl: 78, bu: 40, bl: 80, cu: 34, cl: 76, nk: 14, tw: 20 })], [1.1, B({ pl: 0, to: -24, fu: 60, fl: 20, gu: 44, gl: 20, bu: -40, bl: 10, cu: -34, cl: 10, nk: -4, jw: 30 })], [1.8, B({ pl: 0, to: 16, fu: 60, fl: 0, gu: 46, gl: 0, bu: -20, bl: 40, cu: -10, cl: 40, nk: 4, jw: 34 })], [2, B({ to: 13, fu: 40, fl: 66, gu: 30, gl: 60, bu: 24, bl: 54, cu: 20, cl: 50, nk: 16, jw: 10 })], [3, B({})]],
  roar: [[0, B({ to: -2, nk: 10 })], [1, B({ to: 5, fu: 26, fl: 40, nk: 32, jw: 2 })], [1.15, B({ to: -13, fu: 12, gu: 0, nk: -34, jw: 42, tw: -20 })], [2, B({ to: -15, fu: 14, gu: 2, nk: -38, jw: 46, tw: -26 })], [3, B({})]],
  breath: [[0, B({ to: 0, nk: 0 })], [1, B({ to: -11, hx: -10, nk: -26, jw: 12, bu: 26, bl: 54 })], [1.1, B({ to: 6, hx: 6, nk: 12, jw: 44, fu: 24, fl: 30 })], [2, B({ to: 7, hx: 6, nk: 2, jw: 46, fu: 24, fl: 32 })], [3, B({})]],
};
// one-shot clips timed 0..1
const ONCE = {
  land: { d: 0.16, k: [[0, S({ to: 24, tu: 92, tl: 126, su: 6, sl: 92, au: 0, sw: -40 })], [1, S({ tu: 0, su: 16 })]] }, flip: { d: 0.42, k: [[0, S({ pl: 0, tu: 80, tl: 110, su: 60, sl: 110, to: 30, r: 0, sw: -60, au: -30 })], [1, S({ pl: 0, tu: 60, tl: 80, su: 10, sl: 60, to: 14, r: 360, sw: -60, au: -36 })]] },
  hurt: { d: 0.3, k: [[0, S({ to: -26, hd: -18, au: -20, al: 20, sw: 0, bu: 60, bl: 10, tu: 30, tl: 10, su: -10, sl: 26 })], [0.4, S({ to: -20, hd: -10, au: -10, al: 20, sw: 20, bu: 40, tu: 32, su: -16, sl: 24 })], [1, S({})]] },
  parry: { d: 0.26, k: [[0, S({ to: -8, au: 70, al: 40, sw: 160 })], [0.25, S({ to: 14, hx: 6, au: 110, al: 20, sw: 208, bu: -40, tu: 40, tl: 34, su: -34 })], [1, S({ to: 10, au: 100, al: 20, sw: 200 })]] },
  heal: { d: 0.62, k: [[0, S({ bu: 40, bl: 70 })], [0.3, S({ to: -10, bu: 88, bl: 98, hd: -20, sw: 10, au: 6, al: 10 })], [0.8, S({ to: -12, bu: 90, bl: 104, hd: -24, sw: 10, au: 6, al: 10 })], [1, S({})]] },
  cast: { d: 0.5, k: [[0, S({ to: 30, tu: 60, tl: 96, su: -20, sl: 70, au: 50, al: 80, sw: 150, bu: 60, bl: 90, hd: 20 })], [0.4, S({ to: 32, tu: 62, tl: 98, su: -20, sl: 72, au: 54, al: 84, sw: 150, bu: 62, bl: 94, hd: 22 })], [0.55, S({ pl: 0, hy: -10, to: -16, au: -80, al: 6, sw: -110, bu: 84, bl: 4, tu: 14, tl: 30, su: -16, sl: 30, hd: -22 })], [1, S({ pl: 0, hy: -8, to: -14, au: -76, al: 6, sw: -106, bu: 80, bl: 4, tu: 14, tl: 30, su: -16, sl: 30, hd: -18 })]] },
  death: { d: 1.5, stay: true, k: [[0, S({ to: -20, hd: -20, au: 0, bu: 40 })], [0.25, S({ to: 26, tu: 70, tl: 130, su: -4, sl: 96, au: 14, al: 10, sw: 10, bu: 20, hd: 28 })], [0.6, S({ to: 34, tu: 70, tl: 132, su: -4, sl: 98, au: 18, al: 8, sw: 14, bu: 24, hd: 34 })], [1, S({ pl: 0, hy: 42, to: 86, tu: -74, tl: 14, su: -84, sl: 8, au: 104, al: 4, sw: 88, bu: 70, bl: 10, hd: 30 })]] },
  fallBack: { d: 0.8, stay: true, k: [[0, S({ to: -30, hd: -16, au: 60, bu: 80 })], [0.5, S({ pl: 0, hy: 14, to: -66, tu: 60, tl: 50, su: 30, sl: 60, au: 120, bu: 130, sw: 150 })], [1, S({ pl: 0, hy: 43, to: -88, tu: 84, tl: 14, su: 74, sl: 4, au: -110, al: 10, bu: -80, bl: 10, sw: -96, hd: -8 })]] },
  b_hurt: { d: 0.25, k: [[0, B({ to: -8, nk: -20, jw: 26 })], [1, B({})]] }, b_death: { d: 2, stay: true, k: [[0, B({ to: -14, nk: -36, jw: 44 })], [0.3, B({ to: -10, nk: -30, jw: 40 })], [0.55, B({ to: 14, fu: 50, fl: 110, gu: 30, gl: 100, nk: 26, jw: 20 })], [1, B({ to: 4, fu: 80, fl: 120, gu: 70, gl: 120, bu: 70, bl: 130, cu: 66, cl: 126, nk: 34, jw: 10, tw: 40 })]] },
};
const lerp = (a, b, k, out = {}) => { for (const n in a) out[n] = a[n] + ((b[n] ?? a[n]) - a[n]) * k; return out; };
const ease = (k) => k * k * (3 - 2 * k);
function sample(keys, u, t) { let i = 0; while (i < keys.length - 2 && u >= keys[i + 1][0]) i++; const [a, p] = keys[i]; const [b, q] = keys[i + 1]; const P = typeof p === 'string' ? LOOP[p](t) : p; const Q = typeof q === 'string' ? LOOP[q](t) : q; return lerp(P, Q, ease(Math.min(1, max(0, (u - a) / (b - a))))); }

export class AnimationController {
  constructor(beast = false, golem = false) { this.beast = beast; this.golem = golem; this.name = ''; this.t = 0; this.pose = { ...(beast ? BSTANCE : STANCE) }; this.from = null; this.blend = 0; this.blendD = 0.1; this.speed = 1; this.ph = 0; this.gk = 0; this.ga = 1; this.rate = 0; }
  map(n) { return this.beast && (LOOP[`b_${n}`] || ONCE[`b_${n}`]) ? `b_${n}` : this.golem && (LOOP[`g_${n}`] || KEY[`g_${n}`]) ? `g_${n}` : n; }
  /** Starts a looping or one-shot clip. Does nothing if it is already playing. */
  play(n, { restart = false, blend = 0.1, speed = 1 } = {}) { n = this.map(n); this.speed = speed; if (this.name === n && !restart) return; this.start(n, blend); this.dur = null; }
  /** Walks or runs at the real speed `v` (minus = backwards), so the feet never slide. Returns true when a foot lands. */
  pace(v, size = 1, blend = 0.14) {
    const n = abs(v) / size; const k = ease(max(0, Math.min(1, (n - 120) / 85))); if (this.name !== 'gait') { this.start('gait', blend); this.gk = k; this.dur = null; this.ph = Math.floor(this.ph) + 0.12; this.speed = 1; }
    this.gk += (k - this.gk) * 0.16; this.ga = max(0.5, Math.min(1.12, n / mix(95, 215, this.gk))); this.rate = v / (mix(GAIT.walk.stride, GAIT.run.stride, this.gk) * this.ga * size); const f = Math.floor(this.ph * 2); const hit = this.step !== undefined && f !== this.step; this.step = f; return hit;
  }
  /** Starts an attack clip with its own windup / active / recover seconds. */
  attack(n, w, a, r, blend = 0.05) { this.speed = 1; this.start(this.golem ? this.map(n) : n, blend); this.dur = [w, a, r]; }
  start(n, blend) { this.from = { ...this.pose, r: this.pose.r % 360 }; this.name = n; this.t = 0; this.blend = this.blendD = blend; }
  update(dt) {
    this.t += dt * this.speed; let p; const n = this.name;
    if (n === 'gait') { this.ph += this.rate * dt; p = gait(this.ph, this.gk, this.ga); } else if (LOOP[n]) p = LOOP[n](this.t); else if (ONCE[n]) { const o = ONCE[n]; p = sample(o.k, Math.min(1, this.t / o.d), this.t); } else if (KEY[n] && this.dur) { const [w, a, r] = this.dur; const t = this.t; const u = t < w ? Math.min(1, (t / w) * 1.35) : t < w + a ? 1 + (t - w) / a : 2 + (t - w - a) / r; p = sample(KEY[n], Math.min(3, u), t); } else p = this.beast ? BSTANCE : STANCE;
    if (this.blend > 0) { this.blend -= dt; const k = 1 - max(0, this.blend / this.blendD); p = lerp(this.from, p, ease(k)); }
    this.pose = p; return p;
  }
  get done() { const o = ONCE[this.name]; return o ? this.t >= o.d : false; }
}
