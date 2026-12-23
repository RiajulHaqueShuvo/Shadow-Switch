// Blacksmith work: upgrades, rarity, forging, crafting.
import { Save } from './SaveSystem.js';
import { ITEMS, RARITIES } from '../data/equipment.js';
import { Inventory } from './InventorySystem.js';

export const MAX_UP = 5;
export const Smith = {
  upgradeCost(id) {
    const { up } = Save.data.items[id]; if (up >= MAX_UP) return null;
    const r = RARITIES.indexOf(ITEMS[id].rarity) + 1; const n = up + 1;
    const c = { gold: 30 * n * r, iron: 1 + n * r };
    if (n >= 3) c.crystal = (n - 2) * r; if (n >= 5) c.core = 1;
    return c;
  },
  upgrade(id) { const c = this.upgradeCost(id); if (!c || !Inventory.pay(c)) return false; Save.data.items[id].up++; Save.data.stats.upgrades++; return true; },
  /** A fully upgraded item can be raised one rarity, once. */
  rarityCost(id) {
    const o = Save.data.items[id]; const r = RARITIES.indexOf(ITEMS[id].rarity);
    if (o.rar >= 1 || r >= 5) return null;
    return { gold: 200 * (r + 1), crystal: 4 * (r + 1), core: 1 + r };
  },
  canRarity: (id) => Save.data.items[id].up >= MAX_UP,
  raiseRarity(id) { const c = this.rarityCost(id); if (!c || !this.canRarity(id) || !Inventory.pay(c)) return false; Save.data.items[id].rar++; return true; },
  forgeList: () => Object.values(ITEMS).filter((i) => i.price && !Save.data.items[i.id]),
  forge(id) { const i = ITEMS[id]; if (Save.data.level < i.level || Save.data.items[id] || !Inventory.pay(i.price)) return false; Inventory.give(id); return true; },
  RECIPES: [
    { id: 'potion', name: 'Healing Potion', cost: { gold: 30, iron: 1 }, text: 'Fill one empty potion slot' },
    { id: 'crystal', name: 'Shadow Crystal', cost: { gold: 20, iron: 5 }, text: 'Turn 5 iron into 1 crystal' },
    { id: 'core', name: 'Ancient Core', cost: { gold: 80, crystal: 6 }, text: 'Turn 6 crystals into 1 core' },
    { id: 'iron', name: 'Iron Shards ×3', cost: { gold: 45 }, text: 'Buy from Toren' },
  ],
  craft(id, potionCap) {
    const r = this.RECIPES.find((x) => x.id === id);
    if (id === 'potion' && Save.data.potions >= potionCap) return false;
    if (!Inventory.pay(r.cost)) return false;
    if (id === 'potion') Save.data.potions++; else Save.data.mats[id] += id === 'iron' ? 3 : 1;
    return true;
  },
  setLook(slot, id) { if (id && !Save.data.items[id]) return false; if (id) Save.data.looks[slot] = id; else delete Save.data.looks[slot]; return true; },
};
