// Plays the finished sound files. Playing one is a single node, so a busy game can not make the sound stutter.
// The files are made by tools/build-sound.mjs from src/audio/synth.js.
import { Save } from './SaveSystem.js';
import { THEME, LEN, RATE, SFX_RATE, PAD, BOSS_AT } from '../audio/themes.js';
import SPRITE from '../audio/sfx.json';
const FILES = import.meta.glob('../audio/*.mp3', { eager: true, query: '?url', import: 'default' }); const url = (n) => FILES[`../audio/${n}.mp3`];
let ac; let mus; let sfx; let meter; let air; let hot; let hush;
function noise() { if (!hush) { hush = new AudioBuffer({ numberOfChannels: 1, length: 44100, sampleRate: 44100 }); const d = hush.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return hush; }
/** Decodes at the file's own rate, which keeps the memory low. Works before the first click. */
async function decode(name, rate) { const C = window.OfflineAudioContext || window.webkitOfflineAudioContext; const r = await fetch(url(name)); if (!r.ok) throw new Error(`${name} ${r.status}`); return new C(1, 1, rate).decodeAudioData(await r.arrayBuffer()); }
let sprite; let zero = 0; const loops = {}; const busy = new Set();
/** All effects are in one file. It starts with a click that shows where the decoder put the first sample. */
async function loadSprite() { const b = await decode('sfx', SFX_RATE); const d = b.getChannelData(0); let k = 0; for (let i = 0; i < b.sampleRate * 0.3; i++) if (Math.abs(d[i]) > Math.abs(d[k])) k = i; zero = k / b.sampleRate - SPRITE.click; sprite = b; }
async function loadLoop(id) {
  if (loops[id] || busy.has(id) || !keep(id)) return; busy.add(id); const [p, m] = id.split('/');
  try { const main = await decode(`${p}-${m}`, RATE[m]); if (keep(id)) { loops[id] = { main }; sync(); } if (url(`${p}-${m}-hot`)) { const h = await decode(`${p}-${m}-hot`, RATE[m]); if (loops[id]) { loops[id].hot = h; if (now === id) addHot(); } } } catch (e) { console.warn('sound', id, e.message); } busy.delete(id);
}
// ---------------------------------------------------------------- playing
let place = 'forest'; let want = null; let now = null; let cur = null; let heat = 0; let voices = 0; const last = {};
const keep = (id) => id.startsWith(`${place}/`);
function fade(l, sec) { const t = ac.currentTime; l.g.gain.cancelScheduledValues(t); l.g.gain.setTargetAtTime(0, t, sec / 4); for (const s of l.src) s.stop(t + sec * 1.6); }
const looped = (s, id) => { s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + 64 * LEN[id.split('/')[1]]; };
/** The extra layer of a desperate fight, in step with the music that already plays. */
function addHot() { const b = loops[now]?.hot; if (!b || !cur || hot) return; hot = ac.createGain(); hot.gain.value = heat ? 0.5 + heat * 0.25 : 0; hot.connect(cur.g); const s = ac.createBufferSource(); s.buffer = b; looped(s, now); s.connect(hot); const t = Math.max(cur.t, ac.currentTime + 0.05); s.start(t, PAD + ((t - cur.t) % (64 * LEN[now.split('/')[1]]))); cur.src.push(s); }
/** Cross-fades to the wanted music as soon as it is drawn. The old music plays on until then. */
function sync() {
  if (!ac) return; const id = want && `${place}/${want}`; if (id === now) return; if (id && !loops[id]) { loadLoop(id); return;  } if (cur) fade(cur, 0.8); cur = null; hot = null; now = id;
  if (id) { const L = loops[id]; const t = ac.currentTime + 0.03; const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (want === 'calm' ? 1.2 : 0.25)); g.connect(mus); const s = ac.createBufferSource(); s.buffer = L.main; looped(s, id); s.connect(g); s.start(t, PAD); cur = { g, src: [s], t }; addHot(); }
  for (const k of Object.keys(loops)) if (!keep(k)) delete loops[k];
}
/** Wind, fire, water or the breath of the Hollow. */
function setAir() { if (!ac) return; const [q, v, r] = THEME[place].amb; const t = ac.currentTime; air.f.frequency.setTargetAtTime(q, t, 0.8); air.g.gain.setTargetAtTime(v, t, 0.8); air.l.frequency.value = r; air.lg.gain.setTargetAtTime(v * 0.6, t, 0.8); }
function build() {
  const s = ac.createBufferSource(); s.buffer = noise(); s.loop = true; const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; const g = ac.createGain(); g.gain.value = 0; const l = ac.createOscillator(); const lg = ac.createGain(); lg.gain.value = 0; l.connect(lg).connect(g.gain); s.connect(fl).connect(g).connect(mus); s.start(); l.start(); air = { f: fl, g, l, lg }; setAir();
}
export const Audio = {
  muted: false,
  /** Loads the effects before the first click. */
  warm() { loadSprite().catch((e) => console.warn('sound', e.message)); },
  /** Loads the music of a mission before it is needed. */
  async prepare(p, moods) { for (const m of moods) await loadLoop(`${p}/${m}`); },
  unlock() {
    if (ac) { if (ac.state !== 'running' && !document.hidden) ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    // 'balanced' gives phones a longer safety buffer than 'interactive'
    ac = new C({ latencyHint: 'balanced' }); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -12; lim.knee.value = 10; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.16; lim.connect(ac.destination); mus = ac.createGain(); sfx = ac.createGain(); mus.connect(lim); sfx.connect(lim); meter = ac.createAnalyser(); meter.fftSize = 2048; lim.connect(meter);
    this.ctx = ac; this.out = lim; build(); this.volumes(); sync(); document.addEventListener('visibilitychange', () => { if (document.hidden) ac.suspend(); else ac.resume(); });
  },
  volumes() { if (!ac) return; mus.gain.value = Save.settings.music * 1.25; sfx.gain.value = Save.settings.sfx * 1.25; /* files are stored at 80% */ },
  play(n) {
    const c = SPRITE.clips[n]; if (this.muted || !c || !sprite || !ac || ac.state !== 'running') return; const t = ac.currentTime; if (t - (last[n] ?? -1) < 0.03 || voices > 22) return; last[n] = t;
    const s = ac.createBufferSource(); s.buffer = sprite; if (VARY.has(n)) s.playbackRate.value = 0.93 + Math.random() * 0.14; s.connect(sfx); voices++; s.onended = () => { voices--; s.disconnect(); }; s.start(0, Math.max(0, zero + c[0]), c[1]);
  },
  /** Chooses the key, melody and air of a place. */
  place(p) { const n = THEME[p] ? p : 'forest'; if (n === place) return; place = n; setAir(); },
  /** 0 to 2: how desperate the fight is. */
  heat(n) { if (n === heat) return; heat = n; if (hot) hot.gain.setTargetAtTime(n ? 0.5 + n * 0.25 : 0, ac.currentTime, 0.4); },
  /** Loudness now, for the tests. */
  level() { if (!meter) return { rms: 0, peak: 0 }; const d = new Float32Array(2048); meter.getFloatTimeDomainData(d); let q = 0; let k = 0; for (const v of d) { q += v * v; k = Math.max(k, Math.abs(v)); } return { rms: Math.sqrt(q / d.length), peak: k }; },
  /** Memory of all drawn sound. */
  bytes() { const B = [hush, sprite, ...Object.values(loops).flatMap((l) => [l.main, l.hot])]; return B.reduce((x, b) => x + (b ? b.length * b.numberOfChannels * 4 : 0), 0); },
  info() { return { now, want, effects: !!sprite, zero, loading: [...busy] }; },
  /** The loop that plays now, for the tests. */
  loop() { return loops[now]?.main; }, sprite() { return { b: sprite, zero, clips: SPRITE.clips }; },
  music(m) { want = m === 'boss' && !BOSS_AT.includes(place) ? 'fight' : m; sync(); },
};
const VARY = new Set(['slash', 'heavy', 'hit', 'step', 'land', 'jump', 'dash', 'block', 'hurt', 'bow']);
