// Turns keyboard, mouse and touch into one `intent` object. Player reads only the intent,
// so a network player or a test bot can drive Kael the same way.
const KEYS = {
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyS: 'down', ArrowDown: 'down', KeyW: 'jump', ArrowUp: 'jump', Space: 'jump',
  KeyJ: 'attack', KeyK: 'heavy', KeyX: 'heavy', ShiftLeft: 'dash', ShiftRight: 'dash', KeyI: 'block',
  KeyL: 'strike', KeyU: 'strike', KeyC: 'clone', KeyO: 'clone', KeyQ: 'switch', KeyF: 'switch', KeyE: 'potion', KeyV: 'ultimate', KeyZ: 'ultimate', KeyR: 'ultimate',
};
export const Input = {
  held: {}, pressed: {}, axis: 0, enabled: true, onPause: null, onAny: null,
  init() {
    addEventListener('keydown', (e) => {
      if (e.target.matches?.('input,select')) return;
      if (!e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && !/^(F\d+|Tab|Control.*|Alt.*|Meta.*)$/.test(e.code) && (!KEYS[e.code] || this.enabled || e.code === 'Escape') && this.onAny?.(e.code === 'Enter' ? 'next' : e.code === 'Escape' ? 'all' : 'key')) { e.preventDefault(); return; }
      if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) this.onPause?.(); return; }
      const a = KEYS[e.code]; if (!a) return;
      if (this.enabled) e.preventDefault();
      if (!e.repeat) this.down(a);
    });
    addEventListener('keyup', (e) => { const a = KEYS[e.code]; if (a) this.up(a); });
    addEventListener('blur', () => this.clear());
    addEventListener('contextmenu', (e) => { if (e.target.tagName === 'CANVAS') e.preventDefault(); });
    addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.target.tagName === 'CANVAS') this.down(e.button === 2 ? 'heavy' : 'attack'); });
    addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') { this.up('heavy'); this.up('attack'); } });
  },
  /** Gamepad: called every frame. In menus the pad moves the focus, in a fight it plays. */
  pad(menuOpen) {
    const g = [...(navigator.getGamepads?.() || [])].find((q) => q?.connected); if (!g) return; const b = g.buttons.map((q) => q.pressed); const was = this.padWas || []; this.padWas = b; const hit = (i) => b[i] && !was[i]; const sx = g.axes[0] || 0; const sy = g.axes[1] || 0; const PAD = { 0: 'jump', 1: 'dash', 2: 'attack', 3: 'heavy', 4: 'switch', 5: 'strike', 6: 'block', 7: 'dash', 12: 'potion', 14: 'clone', 15: 'ultimate' };
    const first = b.findIndex((v, i) => v && !was[i]); if (first >= 0) { if (!this.enabled && PAD[first]) { this.down(PAD[first]); return; } if (this.onAny?.('key')) return; }
    if (menuOpen) {
      if (this.padAxis) { this.axis = 0; this.padAxis = false; } const L = [...document.querySelectorAll('#over [data-a]:not([disabled])')]; const list = (L.length ? L : [...document.querySelectorAll('#menu [data-a]:not([disabled])')]).filter((e) => e.offsetParent); const st = Math.abs(sy) > 0.6 ? Math.sign(sy) : Math.abs(sx) > 0.6 ? Math.sign(sx) : 0; const stick = st && !this.padSt ? st : 0; this.padSt = st;
      const go = hit(13) || hit(15) ? 1 : hit(12) || hit(14) ? -1 : stick; if (go && list.length) { const i = list.indexOf(document.activeElement); const e = list[(i + go + list.length) % list.length] || list[0]; e.focus(); e.scrollIntoView({ block: 'nearest' }); } if (hit(0)) { const e = list.includes(document.activeElement) ? document.activeElement : list.find((q) => q.classList.contains('main')) || list[0]; e?.click(); } if (hit(1) || hit(9)) this.onPause?.(); return;
    }
    if (Math.abs(sx) > 0.25) { this.axis = sx; this.padAxis = true; } else if (this.padAxis) { this.axis = 0; this.padAxis = false; }
    for (const [i, a] of Object.entries(PAD)) { if (hit(i)) this.down(a); else if (!b[i] && was[i]) this.up(a); } const low = sy > 0.7 || b[13]; if (low !== !!this.padLow) { this.padLow = low; if (low) this.held.down = true; else this.up('down'); } if (hit(9)) this.onPause?.();
  },
  /** During a conversation any button ends it, and the same press already counts as a move. */
  down(a) { if (!this.enabled) this.onAny?.('key'); if (!this.enabled) return; this.held[a] = true; this.pressed[a] = true; },
  up(a) { this.held[a] = false; },
  clear() { this.held = {}; this.pressed = {}; this.axis = 0; },
  /** Read once per frame. Presses are consumed. */
  read() {
    const h = this.held; const p = this.pressed; this.pressed = {};
    const x = Math.abs(this.axis) > 0.25 ? this.axis : (h.right ? 1 : 0) - (h.left ? 1 : 0);
    return { x, down: !!h.down, jumpHeld: !!h.jump, block: !!h.block, blockPressed: !!p.block, jump: !!p.jump, attack: !!p.attack, heavy: !!p.heavy, dash: !!p.dash, strike: !!p.strike, clone: !!p.clone, switch: !!p.switch, potion: !!p.potion, ultimate: !!p.ultimate };
  },
};
