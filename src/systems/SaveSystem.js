const KEY = 'shadow-switch-save-v1';
const SKEY = 'shadow-switch-settings-v1';

export function newSave(difficulty = 'normal') {
  return {
    v: 1, difficulty, level: 1, xp: 0, attrPts: 0, skillPts: 0,
    attrs: { health: 0, strength: 0, defense: 0, stamina: 0, shadow: 0, critical: 0, movement: 0 },
    skills: {}, mats: { gold: 0, iron: 0, crystal: 0, core: 0, essence: 0 },
    items: { guardian_sword: { up: 0, rar: 0 }, worn_cloak: { up: 0, rar: 0 }, lyra_charm: { up: 0, rar: 0 } },
    equip: { helmet: null, chest: null, gloves: null, boots: null, cloak: 'worn_cloak', amulet: 'lyra_charm', sword: 'guardian_sword' },
    looks: {}, potions: 2, missions: {}, opened: {}, memories: [], ach: [], abilities: {}, seenPrologue: false,
    stats: { kills: 0, parries: 0, bestCombo: 0, chests: 0, bosses: 0, upgrades: 0, nightmare: 0, deaths: 0 },
  };
}

export const Save = {
  data: newSave(),
  settings: { music: 0.6, sfx: 0.8, shake: true, quality: 'high', touch: 'auto' },
  load() {
    try { Object.assign(this.settings, JSON.parse(localStorage.getItem(SKEY) || '{}')); } catch { /* damaged settings: keep defaults */ }
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!raw || raw.v !== 1) return false;
      const base = newSave();
      // merge so saves from older builds get new fields
      this.data = { ...base, ...raw, attrs: { ...base.attrs, ...raw.attrs }, mats: { ...base.mats, ...raw.mats }, stats: { ...base.stats, ...raw.stats }, equip: { ...base.equip, ...raw.equip } };
      return true;
    } catch { return false; }
  },
  exists() { try { return !!localStorage.getItem(KEY); } catch { return false; } },
  write() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); return true; } catch { return false; } },
  writeSettings() { try { localStorage.setItem(SKEY, JSON.stringify(this.settings)); } catch { /* private mode */ } },
  reset(difficulty) { this.data = newSave(difficulty); this.write(); },
};
