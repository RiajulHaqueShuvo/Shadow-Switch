import { Save } from './SaveSystem.js';
import { SKILLS, SKILL } from '../data/skills.js';

export const Skills = {
  rank: (id) => Save.data.skills[id] || 0,
  /** null when it can be learned, otherwise the reason as text. */
  blocked(id) {
    const s = SKILL[id]; const list = SKILLS.filter((x) => x.branch === s.branch); const i = list.indexOf(s);
    if (this.rank(id) >= s.max) return 'Mastered';
    if (Save.data.level < s.level) return `Needs level ${s.level}`;
    if (i > 0 && !this.rank(list[i - 1].id)) return `Learn ${list[i - 1].name} first`;
    if (Save.data.skillPts < 1) return 'No skill points';
    return null;
  },
  learn(id) { if (this.blocked(id)) return false; Save.data.skills[id] = this.rank(id) + 1; Save.data.skillPts--; return true; },
  respec() { let n = 0; for (const k in Save.data.skills) n += Save.data.skills[k]; const cost = { gold: 50 * n }; if (!n || Save.data.mats.gold < cost.gold) return false; Save.data.mats.gold -= cost.gold; Save.data.skills = {}; Save.data.skillPts += n; return true; },
  respecCost() { let n = 0; for (const k in Save.data.skills) n += Save.data.skills[k]; return 50 * n; },
};
