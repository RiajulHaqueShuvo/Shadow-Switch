// Writes all music and effects as notes. Only tools/build-sound.mjs uses this: the game plays the finished MP3 files.
import { THEME, LEN, RATE, SFX_RATE } from './themes.js';
let cx; let dry; let wetBus; let probe = false; let end = 0; let notes = null; // the buffer being drawn now, or the list of notes being written
const f = (n) => 440 * 2 ** ((n - 69) / 12);
const CH = { calm: [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 58], [40, 47, 52, 56]], fight: [[45, 52, 57, 60], [45, 53, 57, 60], [43, 50, 55, 58], [44, 52, 56, 59]], boss: [[38, 45, 50, 53], [39, 46, 51, 54], [36, 43, 48, 51], [37, 44, 49, 53]] };

function env(node, t, a, peak, d) { const g = cx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); node.connect(g); return g; }
function tone(freq, t, d, { type = 'sine', to, vol = 0.3, a = 0.005, wet = false, cut } = {}) {
  if (notes) { notes.push([t, a + d, (at) => tone(freq, at, d, { type, to, vol, a, wet, cut })]); return; } end = Math.max(end, t + a + d); if (probe) return; const o = cx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  let n = o; if (cut) { const l = cx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = cut; o.connect(l); n = l; }
  env(n, t, a, vol, d).connect(wet ? wetBus : dry); o.start(t); o.stop(t + a + d + 0.05);
}
function hiss(t, d, { from = 2000, to = 600, q = 1, vol = 0.3, type = 'bandpass', a = 0.004 } = {}) {
  if (notes) { notes.push([t, a + d, (at) => hiss(at, d, { from, to, q, vol, type, a })]); return; } end = Math.max(end, t + a + d); if (probe) return; const s = cx.createBufferSource(); s.buffer = noise(); s.loop = true; const b = cx.createBiquadFilter(); b.type = type; b.Q.value = q;
  b.frequency.setValueAtTime(from, t); b.frequency.exponentialRampToValueAtTime(to, t + d); s.connect(b); env(b, t, a, vol, d).connect(dry); s.start(t, Math.random()); s.stop(t + a + d + 0.05);
}
const S = {
  slash: (t) => hiss(t, 0.14, { from: 5200, to: 1200, q: 1.4, vol: 0.32 }), heavy: (t) => { hiss(t, 0.28, { from: 2600, to: 300, vol: 0.4 }); tone(120, t, 0.25, { to: 50, vol: 0.3 }); },
  hit: (t) => { hiss(t, 0.09, { from: 1800, to: 300, vol: 0.5 }); tone(170, t, 0.11, { to: 60, type: 'triangle', vol: 0.45 }); },
  crit: (t) => { S.hit(t); tone(1500, t, 0.16, { to: 500, type: 'sawtooth', vol: 0.13 }); }, slam: (t) => { tone(90, t, 0.5, { to: 28, vol: 0.8 }); hiss(t, 0.4, { from: 700, to: 90, vol: 0.5, type: 'lowpass' }); },
  block: (t) => { tone(620, t, 0.12, { type: 'square', vol: 0.09, cut: 2400 }); hiss(t, 0.06, { from: 4000, to: 2000, vol: 0.25 }); },
  parry: (t) => { [1318, 1975, 2637].forEach((x, i) => tone(x, t + i * 0.012, 0.6, { type: 'triangle', vol: 0.17 })); hiss(t, 0.08, { from: 7000, to: 3000, vol: 0.3 }); },
  dash: (t) => hiss(t, 0.2, { from: 500, to: 3200, q: 0.8, vol: 0.28 }), jump: (t) => tone(210, t, 0.12, { to: 380, vol: 0.1 }), land: (t) => hiss(t, 0.09, { from: 500, to: 150, vol: 0.22, type: 'lowpass' }),
  step: (t) => { tone(95, t, 0.06, { to: 52, vol: 0.13 }); hiss(t, 0.035, { from: 900, to: 300, vol: 0.09, type: 'lowpass' }); hiss(t + 0.045, 0.05, { from: 2600, to: 1100, vol: 0.05 }); }, hurt: (t) => { tone(220, t, 0.2, { to: 90, type: 'sawtooth', vol: 0.2, cut: 1200 }); S.hit(t); },
  warn: (t) => tone(1180, t, 0.13, { type: 'triangle', vol: 0.12 }), danger: (t) => { tone(390, t, 0.26, { type: 'sawtooth', vol: 0.12, cut: 1700 }); tone(415, t, 0.26, { type: 'sawtooth', vol: 0.1, cut: 1700 }); },
  bow: (t) => { tone(300, t, 0.09, { to: 130, type: 'triangle', vol: 0.25 }); hiss(t, 0.18, { from: 3500, to: 1500, vol: 0.14 }); },
  shadow: (t) => { tone(70, t, 0.6, { to: 190, type: 'sawtooth', vol: 0.18, cut: 700 }); hiss(t, 0.45, { from: 300, to: 2600, vol: 0.18 }); }, light: (t) => { tone(400, t, 0.4, { to: 800, vol: 0.12 }); tone(600, t, 0.4, { to: 1200, vol: 0.08 }); },
  burst: (t) => { S.slam(t); tone(55, t, 1.2, { to: 30, type: 'sawtooth', vol: 0.4, cut: 500 }); hiss(t, 1, { from: 4000, to: 200, vol: 0.4 }); },
  roar: (t) => { [68, 73, 91].forEach((x) => tone(x, t, 1.2, { to: x * 0.6, type: 'sawtooth', vol: 0.26, cut: 850, a: 0.1 })); hiss(t, 1.2, { from: 900, to: 250, vol: 0.38, a: 0.08 }); },
  coin: (t) => { tone(1240, t, 0.07, { type: 'triangle', vol: 0.09 }); tone(1660, t + 0.05, 0.12, { type: 'triangle', vol: 0.09 }); }, potion: (t) => [520, 660, 880].forEach((x, i) => tone(x, t + i * 0.08, 0.2, { vol: 0.13 })),
  chest: (t) => [392, 494, 587, 784].forEach((x, i) => tone(x, t + i * 0.07, 0.35, { type: 'triangle', vol: 0.14 })), memory: (t) => [659, 784, 988, 1318].forEach((x, i) => tone(x, t + i * 0.16, 1.1, { vol: 0.11 })),
  level: (t) => [440, 554, 659, 880, 1108].forEach((x, i) => tone(x, t + i * 0.08, 0.6, { type: 'triangle', vol: 0.15 })), ui: (t) => tone(720, t, 0.05, { type: 'triangle', vol: 0.08 }), deny: (t) => tone(170, t, 0.13, { type: 'square', vol: 0.06, cut: 800 }),
  forge: (t) => { [0, 0.16].forEach((o) => { tone(1900, t + o, 0.35, { type: 'triangle', vol: 0.13 }); hiss(t + o, 0.05, { from: 6000, to: 2500, vol: 0.28 }); }); }, death: (t) => { tone(200, t, 1.4, { to: 40, type: 'sawtooth', vol: 0.25, cut: 700 }); },
  win: (t) => [330, 440, 554, 659].forEach((x, i) => tone(x, t + i * 0.14, 1.4, { type: 'triangle', vol: 0.13 })),
};
S.echo = (t) => { tone(1400, t, 0.9, { to: 180, vol: 0.13 }); tone(700, t, 1.1, { to: 90, vol: 0.12 }); hiss(t, 0.7, { from: 6000, to: 300, vol: 0.12 }); }; S.link = (t) => [523, 784, 1046, 1568].forEach((x, i) => tone(x, t + i * 0.05, 0.7, { vol: 0.11 })); S.crack = (t) => { [0, 0.07, 0.17].forEach((o) => hiss(t + o, 0.05, { from: 1600 - o * 3000, to: 300, vol: 0.3 })); };
/** Writes the notes of 4 bars. `extra` = only the notes for a desperate fight. */
function score(mood, theme, extra) {
  const len = LEN[mood]; const calm = mood === 'calm'; const boss = mood === 'boss'; const K = theme.k; const M = theme.mel; const root = CH[mood][0][0] + 24 + K; const luck = (i) => { const v = Math.sin(i * 127.1 + K * 31.7) * 43758.5; return v - Math.floor(v); };
  for (let step = 0; step < 64; step++) {
    const t = step * len; const n = Math.floor(step / 16); const s = step % 16; const at = step; const ch = CH[mood][n].map((x) => x + K); const half = (n % 2) * 4 + s / 4;
    if (extra) { if (s === 10) { tone(110, t, 0.24, { to: 36, vol: 0.4 }); hiss(t, 0.02, { from: 3000, to: 800, vol: 0.1 }); } if (s % 2) hiss(t, 0.03, { from: 9000, to: 6500, vol: 0.035, type: 'highpass' }); if ([0, 3, 6, 10, 12].includes(s)) tone(f(ch[(s * 3) % 4] + 24), t, 0.22, { type: 'square', vol: 0.03, wet: true, cut: 1900 }); continue; }
    if (s === 0) ch.forEach((q, i) => { for (const d of [-4, 4]) tone(f(q) * (1 + d / 1200), t, len * 17, { type: i ? 'triangle' : 'sawtooth', vol: i ? 0.026 : 0.042, a: len * 3, wet: true, cut: 540 }); });
    if (calm) {
      if (n < 2 && s % 4 === 0) tone(f(root + M[half]), t, 2.4, { type: theme.pluck, vol: 0.075, a: 0.012, wet: true }); else if ([2, 7, 10, 13].includes(s) && luck(at) < 0.5) tone(f(ch[1 + Math.floor(luck(at + 99) * 3)] + 12), t, 1.8, { vol: 0.04, a: 0.02, wet: true });
    } else {
      if (s % 8 === 0 || (boss && s % 8 === 3)) { tone(110, t, 0.24, { to: 36, vol: 0.44 }); hiss(t, 0.02, { from: 3000, to: 800, vol: 0.1 }); } if (s % 8 === 4) { hiss(t, 0.15, { from: 1900, to: 500, vol: 0.17 }); tone(190, t, 0.1, { to: 110, type: 'triangle', vol: 0.12 }); }
      if (s % 2 === 0) { hiss(t, 0.03, { from: 9000, to: 6500, vol: s % 4 === 2 ? 0.05 : 0.025, type: 'highpass' }); tone(f(ch[0] + (s % 4 ? 12 : 0)), t, len * 1.5, { type: 'sawtooth', vol: 0.085, cut: boss ? 520 : 430 }); } if (n === 3 && s > 11) tone(150 - (s - 12) * 18, t, 0.2, { to: 50, vol: 0.26 });
      if (n > 1 && s % 4 === 0) tone(f(root + M[half] + (boss ? 0 : 12)), t, len * 3.6, { type: 'sawtooth', vol: 0.042, a: 0.03, wet: true, cut: 1500 }); if (boss && [0, 3, 6, 10, 12].includes(s)) tone(f(ch[(s * 3) % 4] + 24), t, 0.22, { type: 'square', vol: 0.02, wet: true, cut: 1900 });
    }
  }
}
// ---------------------------------------------------------------- drawing into buffers
const Off = () => window.OfflineAudioContext || window.webkitOfflineAudioContext; const NR = 44100; let hush; const rooms = {};
function buffer(ch, n, rate) { return new AudioBuffer({ numberOfChannels: ch, length: n, sampleRate: rate }); }
function noise() { if (!hush) { hush = buffer(1, NR, NR); const d = hush.getChannelData(0); for (let i = 0; i < NR; i++) d[i] = Math.random() * 2 - 1; } return hush; }
function room(rate) { return (rooms[rate] ||= (() => { const n = Math.round(rate * 2.4); const r = buffer(2, n, rate); for (let c = 0; c < 2; c++) { const d = r.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; } return r; })()); }
function render(sec, rate, ch, send, draw) {
  cx = new (Off())(ch, Math.ceil(sec * rate), rate); dry = cx.createGain(); dry.connect(cx.destination); wetBus = cx.createGain(); wetBus.connect(cx.destination); const rev = cx.createConvolver(); rev.buffer = room(rate); const g = cx.createGain(); g.gain.value = 0.55; wetBus.connect(rev); rev.connect(g).connect(cx.destination); if (send) { const k = cx.createGain(); k.gain.value = send; dry.connect(k).connect(rev); } draw(); return cx.startRendering();
}
export async function drawClip(n) {
  probe = true; end = 0; S[n](0.004); probe = false; const sec = end + 0.3; const b = await render(sec, SFX_RATE, 1, 0.12, () => S[n](0.004)); const d = b.getChannelData(0); const k = Math.round(SFX_RATE * 0.12); for (let i = 0; i < k; i++) d[d.length - 1 - i] *= i / k; return b;
}
/** Draws a loop in short pieces (a long drawing with hundreds of waiting notes is very slow), adds them up around the loop point so there is no seam, then adds the echo. */
async function drawScore(m, theme, extra, ch, rate) {
  notes = []; score(m, theme, extra); const all = notes; notes = null; const n = Math.round(64 * LEN[m] * rate); const mix = [new Float32Array(n), new Float32Array(n)]; const groups = {}; for (const q of all) (groups[`${q[1] > 1.5 ? 'long' : 'short'}${Math.floor(q[0] / 0.9)}`] ||= []).push(q);
  for (const G of Object.values(groups)) {
    const t0 = Math.min(...G.map((q) => q[0])); const at = Math.round(t0 * rate); const from = at / rate; cx = new (Off())(2, Math.ceil((Math.max(...G.map((q) => q[0] + q[1])) - from + 0.06) * rate), rate); const join = cx.createChannelMerger(2); join.connect(cx.destination); dry = cx.createGain(); dry.connect(join, 0, 0); wetBus = cx.createGain(); wetBus.connect(join, 0, 1); for (const q of G) q[2](Math.max(0, q[0] - from)); const b = await cx.startRendering();
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); const o = mix[c]; for (let i = 0, j = at % n; i < d.length; i++) { o[j] += d[i]; if (++j === n) j = 0; } }
  }
  const o = new (Off())(ch, n * 2, rate); const [D, W] = mix.map((x) => { const b = buffer(1, n, rate); b.copyToChannel(x, 0); const s = o.createBufferSource(); s.buffer = b; s.loop = true; s.start(); return s; }); const rev = o.createConvolver(); rev.buffer = room(rate); const g = o.createGain(); g.gain.value = 0.55; D.connect(o.destination); W.connect(o.destination); W.connect(rev); rev.connect(g).connect(o.destination);
  const b = await o.startRendering(); const out = buffer(ch, n, rate); for (let c = 0; c < ch; c++) out.copyToChannel(b.getChannelData(c).subarray(n, n * 2), c); return out;
}
export const drawMusic = (place, m, extra) => drawScore(m, THEME[place], extra, extra ? 1 : 2, RATE[m]);
export const NAMES = Object.keys(S);
