import { Input } from '../systems/InputSystem.js';
import { icon } from './icons.js';
import { Save } from '../systems/SaveSystem.js';

export const isTouch = () => (Save.settings.touch === 'on' ? true : Save.settings.touch === 'off' ? false : matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 && innerWidth < 1100);
const B = [['attack', 'b-attack'], ['heavy', 'b-heavy'], ['jump', 'b-jump'], ['dash', 'b-dash'], ['block', 'b-block'], ['strike', 'b-strike'], ['clone', 'b-clone'], ['ultimate', 'b-ult', 'form'], ['switch', 'b-switch']];
const NAME = { attack: 'Attack', heavy: 'Heavy attack', jump: 'Jump', dash: 'Dash', block: 'Block', strike: 'Shadow Strike', clone: 'Shadow Clone', ultimate: 'Shadow Form', switch: 'Shadow Switch' };
export function touchHTML() { return `<div class="stick" id="stick"><div class="ring"><div class="nub"></div></div></div><div class="pad">${B.map(([a, c, i]) => `<button class="tb ${c}" data-t="${a}" aria-label="${NAME[a]}">${icon(i || a)}<i></i></button>`).join('')}</div>`; }
export function bindTouch(root) {
  for (const b of root.querySelectorAll('[data-t]')) { const a = b.dataset.t; const up = () => { b.classList.remove('on'); Input.up(a); }; b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); b.classList.add('on'); Input.down(a); navigator.vibrate?.(8); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, up); }
  const s = root.querySelector('#stick'); if (!s) return; const ring = s.querySelector('.ring'); const nub = s.querySelector('.nub'); let id = null; let ox = 0; let oy = 0;
  const end = (e) => { if (e.pointerId !== id) return; id = null; Input.axis = 0; Input.up('down'); ring.classList.remove('on'); ring.style.transform = ''; nub.style.transform = ''; };
  s.addEventListener('pointerdown', (e) => { if (id !== null) return; e.preventDefault(); id = e.pointerId; s.setPointerCapture(id); const r = ring.getBoundingClientRect(); const cx = r.left + r.width / 2; const cy = r.top + r.height / 2; ox = e.clientX; oy = e.clientY; ring.style.transform = `translate(${ox - cx}px,${oy - cy}px)`; ring.classList.add('on'); });
  s.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; const R = 46; let dx = e.clientX - ox; let dy = e.clientY - oy; const l = Math.hypot(dx, dy); if (l > R) { dx *= R / l; dy *= R / l; } nub.style.transform = `translate(${dx}px,${dy}px)`; Input.axis = Math.abs(dx) < 9 ? 0 : Math.max(-1, Math.min(1, dx / (R * 0.7))); if (dy > R * 0.75 && Math.abs(dx) < R * 0.6) Input.held.down = true; else Input.up('down'); });
  for (const t of ['pointerup', 'pointercancel']) s.addEventListener(t, end);
}
