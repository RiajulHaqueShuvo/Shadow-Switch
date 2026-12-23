export const BRANCHES = {
  sword: { name: 'Sword Mastery', color: '#ffd9a0' }, shadow: { name: 'Shadow Mastery', color: '#b57bff' },
  defense: { name: 'Defense', color: '#7fb8ff' }, survival: { name: 'Survival', color: '#7fe0a0' },
};
const S = (id, branch, name, max, level, text, icon) => ({ id, branch, name, max, level, text, icon });
// Order inside a branch is the unlock order.
export const SKILLS = [
  S('keen_edge', 'sword', 'Keen Edge', 3, 1, (r) => `+${r * 6}% sword damage`, 'blade'),
  S('swift_combo', 'sword', 'Swift Combo', 3, 2, (r) => `+${r * 6}% attack speed`, 'wind'),
  S('critical_eye', 'sword', 'Critical Eye', 3, 3, (r) => `+${r * 4}% critical chance`, 'eye'),
  S('finisher', 'sword', 'Heavy Finisher', 1, 4, () => 'Adds a spinning finisher to the end of every combo', 'spin'),
  S('blade_wave', 'sword', 'Blade Wave', 2, 6, (r) => `Heavy attacks send out a wave (${r * 60}% damage)`, 'wave'),
  S('shadow_dash', 'shadow', 'Shadow Dash', 3, 2, (r) => `Dash cuts through enemies for ${40 + r * 30}% damage`, 'dash'),
  S('shadow_strike', 'shadow', 'Shadow Strike', 3, 3, (r) => `Teleport behind an enemy and strike for ${150 + r * 50}% damage`, 'strike'),
  S('shadow_clone', 'shadow', 'Shadow Clone', 2, 5, (r) => `A clone copies your attacks for ${5 + r * 2}s`, 'clone'),
  S('shadow_shield', 'shadow', 'Shadow Shield', 2, 7, (r) => `In Shadow, energy absorbs ${r * 25}% of damage`, 'shield'),
  S('shadow_form', 'shadow', 'Ultimate Shadow Form', 1, 9, () => 'Transform for 9s: more damage, no stamina cost', 'form'),
  S('iron_guard', 'defense', 'Iron Guard', 3, 1, (r) => `Blocking costs ${r * 18}% less stamina`, 'guard'),
  S('riposte', 'defense', 'Riposte', 3, 2, (r) => `After a parry, your next hit deals +${r * 35}%`, 'counter'),
  S('thick_skin', 'defense', 'Thick Skin', 3, 3, (r) => `Take ${r * 4}% less damage`, 'skin'),
  S('quick_step', 'defense', 'Quick Step', 2, 4, (r) => `Dash costs ${r * 20}% less and protects longer`, 'step'),
  S('last_stand', 'defense', 'Last Stand', 1, 7, () => 'Once per mission, survive a killing blow', 'stand'),
  S('vitality', 'survival', 'Vitality', 3, 1, (r) => `+${r * 8}% maximum health`, 'heart'),
  S('second_wind', 'survival', 'Second Wind', 3, 2, (r) => `+${r * 15}% stamina recovery`, 'lungs'),
  S('herbalist', 'survival', 'Herbalist', 3, 3, (r) => `Potions heal +${r * 15}%`, 'leaf'),
  S('deep_pockets', 'survival', 'Deep Pockets', 2, 4, (r) => `Carry ${r} more potion${r > 1 ? 's' : ''}`, 'bag'),
  S('dark_communion', 'survival', 'Dark Communion', 2, 6, (r) => `+${r * 30}% Shadow Energy recovery`, 'moon'),
];
export const SKILL = Object.fromEntries(SKILLS.map((s) => [s.id, s]));

export const ATTRIBUTES = {
  health: { name: 'Health', text: '+10 maximum health' }, strength: { name: 'Strength', text: '+2 attack' },
  defense: { name: 'Defense', text: '+3 defense' }, stamina: { name: 'Stamina', text: '+6 stamina' },
  shadow: { name: 'Shadow Energy', text: '+6 energy' }, critical: { name: 'Critical Chance', text: '+1% critical' },
  movement: { name: 'Movement', text: '+1% speed and dash' },
};
