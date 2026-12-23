import { Save } from './SaveSystem.js';
import { ITEMS } from '../data/equipment.js';

export const Inventory = {
  has: (id) => !!Save.data.items[id],
  list: (slot) => Object.keys(Save.data.items).filter((id) => ITEMS[id] && (!slot || ITEMS[id].slot === slot)),
  /** Adds an item. A duplicate turns into gold. Returns {item, dupGold}. */
  give(id) {
    const item = ITEMS[id];
    if (Save.data.items[id]) { const g = 40 + item.level * 15; Save.data.mats.gold += g; return { item, dupGold: g }; }
    Save.data.items[id] = { up: 0, rar: 0 };
    return { item, dupGold: 0 };
  },
  addMats(m, mult = 1) { for (const k in m) if (k in Save.data.mats) Save.data.mats[k] += Math.round(m[k] * (k === 'gold' ? mult : 1)); },
  canPay: (cost) => Object.entries(cost).every(([k, n]) => Save.data.mats[k] >= n),
  pay(cost) { if (!this.canPay(cost)) return false; for (const k in cost) Save.data.mats[k] -= cost[k]; return true; },
};
