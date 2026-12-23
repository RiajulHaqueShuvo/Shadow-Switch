import { Save } from './SaveSystem.js';
import { ITEMS, SETS, RARITIES } from '../data/equipment.js';

const ARMOR = ['helmet', 'chest', 'gloves', 'boots'];
export const Equipment = {
  rarity(id) { const own = Save.data.items[id]; return RARITIES[Math.min(5, RARITIES.indexOf(ITEMS[id].rarity) + (own ? own.rar : 0))]; },
  /** Item stats including upgrades (+10% each) and rarity steps (+15% each). */
  statsOf(id, up = Save.data.items[id]?.up || 0, rar = Save.data.items[id]?.rar || 0) {
    const m = (1 + up * 0.1) * (1 + rar * 0.15); const out = {};
    for (const [k, v] of Object.entries(ITEMS[id].stats)) out[k] = Math.round(v * m * 10) / 10;
    return out;
  },
  canEquip: (id) => Save.data.level >= ITEMS[id].level,
  equip(id) { if (!Save.data.items[id] || !this.canEquip(id)) return false; Save.data.equip[ITEMS[id].slot] = id; if (this.fullSet()) Save.data.stats.fullSet = 1; return true; },
  unequip(slot) { if (slot === 'sword') return false; Save.data.equip[slot] = null; return true; },
  setCounts() { const c = {}; for (const s of ARMOR) { const id = Save.data.equip[s]; if (id) { const k = ITEMS[id].set; c[k] = (c[k] || 0) + 1; } } return c; },
  fullSet() { const e = Object.entries(this.setCounts()).find(([, n]) => n >= 4); return e ? SETS[e[0]].four : null; },
  totals() {
    const t = { hp: 0, atk: 0, def: 0, resist: 0, aspd: 0, move: 0, dash: 0, energy: 0, eregen: 0, crit: 0, stam: 0 };
    for (const id of Object.values(Save.data.equip)) if (id) for (const [k, v] of Object.entries(this.statsOf(id))) t[k] += v;
    for (const [k, n] of Object.entries(this.setCounts())) if (n >= 2) for (const [s, v] of Object.entries(SETS[k].two)) t[s] += v;
    return t;
  },
  sword: () => ITEMS[Save.data.equip.sword],
  /** What Kael looks like now. Appearance overrides (looks) win over the worn item. */
  look() {
    const d = Save.data; const vis = (slot) => { const id = d.equip[slot]; if (!id) return null; return d.looks[slot] && d.items[d.looks[slot]] ? d.looks[slot] : id; };
    const st = (slot) => { const id = vis(slot); return id ? ITEMS[id].set : null; };
    return {
      base: 'kael', helmet: st('helmet'), chest: st('chest'), gloves: st('gloves'), boots: st('boots'),
      cloak: vis('cloak') ? ITEMS[vis('cloak')].color : null, sword: vis('sword'), amulet: vis('amulet') ? ITEMS[vis('amulet')].color : null,
    };
  },
};
