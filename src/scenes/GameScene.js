import Phaser from 'phaser';
import { Backdrop, ensureFx } from './Backdrop.js';
import { World } from '../systems/World.js';
import { THEME } from '../art/Scenery.js';
import { Input } from '../systems/InputSystem.js';
import { BOSS_AT } from '../audio/themes.js';
import { Audio } from '../systems/AudioSystem.js';
import { UI } from '../ui/UI.js';

/** Draws the World: camera, light and overlays. */
export class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }
  create({ id }) {
    ensureFx(this); this.world = new World(this, id, UI); const M = this.world.mission; this.bg = new Backdrop(this, M.theme, { baseY: 0 }); this.paused = false; this.cx = 300; this.cy = 270; this.vh = 460;
    this.glow = this.add.image(0, 0, 'fx-glow').setBlendMode('ADD').setDepth(5).setTint(THEME[M.theme].amb).setAlpha(0.2).setScale(7);
    this.back = this.add.image(0, 0, 'fx-glow').setBlendMode('ADD').setDepth(12.5).setAlpha(0.34).setScale(2.5, 3.5);
    this.dark = this.add.rectangle(0, 0, 10, 10, 0x9a70ff).setBlendMode('MULTIPLY').setDepth(2.5).setAlpha(0); this.bars = this.add.graphics().setDepth(45);
    this.wall = this.add.particles(0, 0, 'fx-glow', { emitting: false, speedY: { min: -190, max: -60 }, speedX: { min: -14, max: 14 }, scale: { start: 0.5, end: 0 }, alpha: { start: 0.75, end: 0 }, lifespan: 900, tint: 0x9a45ff, blendMode: 'ADD' }).setDepth(35);
    Input.clear(); Input.enabled = true; Audio.place(M.theme); Audio.heat(0); Audio.music('calm'); Audio.prepare(M.theme, ['fight', ...((M.chase || M.encounters.some((e) => e.boss || e.music === 'boss')) && BOSS_AT.includes(M.theme) ? ['boss'] : [])]); this.cameras.main.fadeIn(600, 5, 2, 10); UI.enterGame(this.world); UI.missionTitle(M); this.world.after(1.9, () => this.world.talk(M.startTalk));
    this.events.once('shutdown', () => { this.world.dispose(); });
  }
  update(_, ms) {
    const w = this.world; if (this.paused) { this.camera(0); return; } this.pace(ms); const total = Math.min(ms / 1000, 0.1); const n = Math.max(1, Math.ceil(total / 0.034)); let it = Input.read();
    for (let i = 0; i < n; i++) { w.step(total / n, it); it = { ...it, jump: false, attack: false, heavy: false, dash: false, strike: false, clone: false, switch: false, potion: false, ultimate: false, blockPressed: false }; }
    this.camera(total); UI.hud(w); Audio.heat(w.boss && w.enc?.boss ? w.boss.phase : w.player.hp < w.player.stats.maxHp * 0.35 ? 1 : 0);
  }
  /** Lowers the resolution one step when 3 seconds in a row run below about 42 FPS. */
  pace(ms) { if (ms > 250) return; this.paceT = (this.paceT || 0) + ms; this.paceN = (this.paceN || 0) + 1; if (this.paceT > 3000) { if (this.paceT / this.paceN > 24) UI.slower(); this.paceT = this.paceN = 0; } }
  camera(dt) {
    const w = this.world; const p = w.player; const cam = this.cameras.main; const k = 1 - Math.exp(-dt * 4.5); const boss = w.enc?.boss || w.focus; const talk = w.mode === 'talk'; const wantH = w.focus ? 470 : talk ? 455 : boss ? 590 : 490; this.vh += (wantH - this.vh) * (1 - Math.exp(-dt * 3)); const vh = this.vh; const z = this.scale.height / vh; const vw = this.scale.width / z;
    let tx = w.focus ? w.focus.x : p.x + p.face * (talk ? 20 : 60) + p.vx * 0.14; const b = w.bounds; if (b && !w.focus) { const mid = (b.l + b.r) / 2; if (b.r - b.l < vw) tx = mid * 0.65 + tx * 0.35; else tx = Math.max(b.l + vw / 2 - 50, Math.min(b.r - vw / 2 + 50, tx)); } tx = Math.max(vw / 2, Math.min(w.mission.width - vw / 2, tx)); const ty = Math.min(540 - vh / 2, p.y - 88);
    this.cx += (tx - this.cx) * k; this.cy += (ty - this.cy) * k * 0.9; w.trauma = Math.max(0, w.trauma - dt * 1.9); const s = w.trauma * w.trauma * 17; const cx = this.cx + (Math.random() - 0.5) * s; const cy = Math.min(560 - vh / 2, this.cy + (Math.random() - 0.5) * s);
    cam.setZoom(z); cam.centerOn(cx, cy); const v = { x: cx - vw / 2, y: cy - vh / 2, width: vw, height: vh, centerX: cx, centerY: cy }; this.bg.update(v); this.view = v;
    this.dark.setPosition(cx, cy).setSize(vw + 20, vh + 20).setFillStyle(w.echoT > 0 ? 0x6fa8ff : 0x9a70ff).setAlpha(Math.max(w.shadowK * 0.72, Math.min(0.75, w.echoT * 2))); this.back.setPosition(p.x, p.y - 58).setTint(w.shadowK > 0.5 ? 0x8a4aff : THEME[w.mission.theme].amb); this.glow.setPosition(p.x, p.y - 60).setTint(w.shadowK > 0.5 ? 0xa060ff : THEME[w.mission.theme].amb);
    if (b && dt) for (const x of [b.l, b.r]) if (Math.random() < 0.7) this.wall.emitParticleAt(x, 450 - Math.random() * 330, 1);
    const g = this.bars.clear(); for (const e of w.enemies) { if (e.boss || e.dead || e.barT <= 0) continue; const W = 26 + e.w * 0.7; const x = e.x - W / 2; const y = e.y - e.h - 22; g.fillStyle(0x0a0510, 0.8).fillRect(x - 1.5, y - 1.5, W + 3, 7); g.fillStyle(e.enraged ? 0xff4a3a : 0xd8506a).fillRect(x, y, W * (e.hp / e.maxHp), 4); }
  }
}
