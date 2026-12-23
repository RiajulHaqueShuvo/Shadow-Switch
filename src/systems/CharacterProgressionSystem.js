import { Save } from './SaveSystem.js';
import { Equipment } from './EquipmentSystem.js';
import { Skills } from './SkillTreeSystem.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { DIFFICULTY } from '../data/enemies.js';

export const MAX_LEVEL = 30;
export const MAX_ATTR = 30;
// 1-10 count fully, 11-20 half, 21-30 a quarter. Stops stats from growing without limit.
const eff = (n) => Math.min(n, 10) + Math.max(0, Math.min(n, 20) - 10) * 0.5 + Math.max(0, n - 20) * 0.25;

export const Progression = {
  need: (level) => Math.round((100 * level ** 1.35) / 10) * 10,
  addXp(n) {
    const d = Save.data; let ups = 0; if (d.level >= MAX_LEVEL) return 0;
    d.xp += Math.round(n);
    while (d.level < MAX_LEVEL && d.xp >= this.need(d.level)) { d.xp -= this.need(d.level); d.level++; d.attrPts += 3; d.skillPts++; ups++; }
    if (d.level >= MAX_LEVEL) d.xp = 0;
    return ups;
  },
  spend(attr) { const d = Save.data; if (d.attrPts < 1 || d.attrs[attr] >= MAX_ATTR) return false; d.attrs[attr]++; d.attrPts--; return true; },
  title() { const l = Save.data.level; return l < 6 ? 'The Beginner' : l < 11 ? 'The Warrior' : l < 16 ? 'The Hunter' : l < 21 ? 'The Knight' : l < 26 ? 'The Shadow Master' : 'The Eclipse Guardian'; },
  /** Final numbers used by the Player. */
  stats() {
    const d = Save.data; const a = d.attrs; const g = Equipment.totals(); const s = (id) => Skills.rank(id); const sw = Equipment.sword();
    return {
      maxHp: Math.round((92 + d.level * 8 + eff(a.health) * 10 + g.hp) * (1 + s('vitality') * 0.08)),
      atk: Math.round((9 + d.level * 1.2 + eff(a.strength) * 2 + g.atk) * (1 + s('keen_edge') * 0.06) * 10) / 10,
      def: Math.round(d.level + eff(a.defense) * 3 + g.def), resist: g.resist,
      maxStam: Math.round(100 + eff(a.stamina) * 6 + g.stam), maxEnergy: Math.round(80 + eff(a.shadow) * 6 + g.energy),
      crit: Math.min(50, Math.round(5 + eff(a.critical) + g.crit + (sw.crit || 0) + s('critical_eye') * 4)),
      move: Math.min(1.35, 1 + eff(a.movement) * 0.01 + g.move / 100), dash: 1 + eff(a.movement) * 0.01 + g.dash / 100,
      aspd: (sw.speed || 1) * (1 + g.aspd / 100 + s('swift_combo') * 0.06), eregen: 1 + g.eregen / 100 + s('dark_communion') * 0.3,
      sregen: 1 + s('second_wind') * 0.15, heal: 1 + s('herbalist') * 0.15, resistSkill: 1 - s('thick_skin') * 0.04,
      setBonus: Equipment.fullSet(), special: sw.special,
    };
  },
  potionCap: () => 3 + Skills.rank('deep_pockets'),
  refillPotions() { const min = DIFFICULTY[Save.data.difficulty].potions; Save.data.potions = Math.max(Save.data.potions, min); },
  /** Returns newly earned achievements. */
  checkAchievements() {
    const d = Save.data; const val = { ...d.stats, level: d.level, memories: d.memories.length }; const out = [];
    for (const a of ACHIEVEMENTS) if (!d.ach.includes(a.id) && (val[a.stat] || 0) >= a.need) { d.ach.push(a.id); out.push(a); }
    return out;
  },
};
