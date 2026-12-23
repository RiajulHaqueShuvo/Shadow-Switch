export const RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
export const RARITY_COLOR = { common: '#b9b6c4', uncommon: '#6fcf7f', rare: '#5aa9ff', epic: '#b57bff', legendary: '#ffb347', mythic: '#ff5d7a' };
export const SLOTS = ['helmet', 'chest', 'gloves', 'boots', 'cloak', 'amulet', 'sword'];
export const SLOT_NAME = { helmet: 'Helmet', chest: 'Chest Armor', gloves: 'Gloves', boots: 'Boots', cloak: 'Cloak', amulet: 'Amulet', sword: 'Sword' };

export const SETS = {
  guardian: { name: 'Guardian Set', two: { def: 6 }, twoText: '+6 Defense', four: 'bulwark', fourText: 'Bulwark: a perfect parry heals 6% health' },
  hunter: { name: 'Shadow Hunter Set', two: { crit: 5 }, twoText: '+5% Critical', four: 'phantom', fourText: 'Phantom: after a dash, your next hit is a critical' },
  eclipse: { name: 'Eclipse Knight Set', two: { def: 14 }, twoText: '+14 Defense', four: 'sunder', fourText: 'Sunder: heavy attacks deal 40% more and send a shockwave' },
  void: { name: 'Void Reaper Set', two: { energy: 25 }, twoText: '+25 Shadow Energy', four: 'devour', fourText: 'Devour: Shadow skills cost 35% less and heal you' },
};

const I = {};
const add = (id, slot, name, rarity, level, stats, desc, extra = {}) => { I[id] = { id, slot, name, rarity, level, stats, desc, ...extra }; };

// ---- Guardian: starter set, found in Chapter 1
add('guardian_helmet', 'helmet', 'Guardian Helm', 'common', 1, { def: 5, resist: 3 }, "Dented on the left side. Father never had it repaired.", { set: 'guardian', price: { gold: 90, iron: 4 } });
add('guardian_chest', 'chest', 'Guardian Plate', 'common', 1, { hp: 20, def: 8 }, 'The crest is scratched out, but you can still feel it.', { set: 'guardian', price: { gold: 120, iron: 6 } });
add('guardian_gloves', 'gloves', 'Guardian Gauntlets', 'common', 1, { atk: 3, aspd: 3 }, 'Still warm, as if someone just took them off.', { set: 'guardian', price: { gold: 80, iron: 3 } });
add('guardian_boots', 'boots', 'Guardian Greaves', 'common', 1, { move: 3, def: 4 }, 'Made to stand your ground.', { set: 'guardian', price: { gold: 80, iron: 3 } });
// ---- Shadow Hunter
add('hunter_helmet', 'helmet', 'Hunter Hood', 'rare', 5, { def: 6, crit: 4, resist: 5 }, 'Inside it, every sound is a footstep.', { set: 'hunter', price: { gold: 260, iron: 8, crystal: 4 } });
add('hunter_chest', 'chest', 'Hunter Leathers', 'rare', 6, { hp: 28, def: 10, crit: 3 }, 'Light enough to forget. Strong enough to live.', { set: 'hunter', price: { gold: 340, iron: 10, crystal: 6 } });
add('hunter_gloves', 'gloves', 'Hunter Wraps', 'rare', 5, { atk: 6, aspd: 7 }, 'The cloth moves a moment before your hands do.', { set: 'hunter', price: { gold: 260, iron: 8, crystal: 4 } });
add('hunter_boots', 'boots', 'Hunter Treads', 'rare', 5, { move: 8, dash: 15 }, 'They leave no prints, even in ash.', { set: 'hunter', price: { gold: 260, iron: 8, crystal: 4 } });
// ---- Eclipse Knight
add('eclipse_helmet', 'helmet', 'Eclipse Helm', 'epic', 16, { def: 18, resist: 10 }, 'The horns point to where the sun died.', { set: 'eclipse', price: { gold: 1200, iron: 25, crystal: 14, core: 2 } });
add('eclipse_chest', 'chest', 'Eclipse Cuirass', 'epic', 17, { hp: 70, def: 26 }, 'The embers inside have never gone out.', { set: 'eclipse', price: { gold: 1500, iron: 30, crystal: 18, core: 3 } });
add('eclipse_gloves', 'gloves', 'Eclipse Fists', 'epic', 16, { atk: 16, def: 8 }, 'Built to break gates.', { set: 'eclipse', price: { gold: 1200, iron: 25, crystal: 14, core: 2 } });
add('eclipse_boots', 'boots', 'Eclipse Sabatons', 'epic', 16, { def: 14, stam: 20 }, 'Each step is a small earthquake.', { set: 'eclipse', price: { gold: 1200, iron: 25, crystal: 14, core: 2 } });
// ---- Void Reaper
add('void_helmet', 'helmet', 'Void Crown', 'legendary', 21, { def: 16, energy: 25, resist: 14 }, 'It whispers your name in your own voice.', { set: 'void', price: { gold: 3000, crystal: 35, core: 6, essence: 1 } });
add('void_chest', 'chest', 'Void Shroud', 'legendary', 22, { hp: 60, def: 22, energy: 30 }, 'There is no back side to this armor.', { set: 'void', price: { gold: 3600, crystal: 40, core: 7, essence: 1 } });
add('void_gloves', 'gloves', 'Void Talons', 'legendary', 21, { atk: 22, aspd: 8, crit: 5 }, 'What they touch forgets its shape.', { set: 'void', price: { gold: 3000, crystal: 35, core: 6, essence: 1 } });
add('void_boots', 'boots', 'Void Striders', 'legendary', 21, { move: 10, dash: 25, energy: 15 }, 'The ground is only a suggestion.', { set: 'void', price: { gold: 3000, crystal: 35, core: 6, essence: 1 } });
// ---- Cloaks
add('worn_cloak', 'cloak', "Traveler's Cloak", 'common', 1, { energy: 5 }, "Lyra sewed the torn edge. The stitches are crooked.", { color: '#c8182c' });
add('ember_cloak', 'cloak', 'Ember Cloak', 'uncommon', 3, { energy: 12, eregen: 15 }, 'It was in the fire all night and did not burn.', { color: '#8a3222', price: { gold: 180, iron: 4, crystal: 2 } });
add('night_cloak', 'cloak', 'Cloak of the Hunt', 'rare', 6, { energy: 20, eregen: 25, move: 3 }, 'Cut from the dark between two trees.', { color: '#3c2a86', price: { gold: 380, crystal: 8 } });
add('eclipse_cloak', 'cloak', 'Mantle of the Eclipse', 'epic', 16, { energy: 35, eregen: 35, hp: 30 }, 'Its lining shows a sky with no sun.', { color: '#a34a12', price: { gold: 1400, crystal: 16, core: 2 } });
// ---- Amulets
add('lyra_charm', 'amulet', "Lyra's Charm", 'uncommon', 1, { hp: 12, energy: 5 }, 'A wooden bird. She made two.', { color: '#8fe3ff' });
add('stone_amulet', 'amulet', 'Oathstone', 'rare', 4, { def: 8, stam: 15 }, 'The oath on it has been scratched away on purpose.', { color: '#ffd27a', price: { gold: 260, iron: 6, crystal: 4 } });
add('hollow_heart', 'amulet', 'Hollow Heart', 'epic', 6, { atk: 8, crit: 5, energy: 15 }, 'It beats faster when Lyra is near.', { color: '#ff5d8a' });
add('oath_heart', 'amulet', 'Heart of the Oath', 'epic', 10, { hp: 40, def: 12, stam: 15 }, 'If you hold it to your ear, five hundred people wish you a good night.', { color: '#5affdc' });
add('void_eye', 'amulet', 'Eye of the Void', 'legendary', 21, { energy: 40, crit: 8, resist: 12 }, 'It blinks when you do not look.', { color: '#59d8ff', price: { gold: 3200, crystal: 38, core: 6, essence: 1 } });
// ---- Swords: combo = list of moves in ATTACKS (WeaponSystem)
add('guardian_sword', 'sword', 'Guardian Sword', 'common', 1, { atk: 8 }, "A cadet's sword. Honest and a little too heavy.", { speed: 1, crit: 0, combo: ['l1', 'l2', 'l3'], special: 'steady', specialText: 'Steady: a parry returns 30 stamina', trail: 0xa24dff });
add('iron_blade', 'sword', 'Iron Blade', 'uncommon', 3, { atk: 14 }, "Toren's work. It does not shine, it just wins.", { speed: 0.94, crit: 2, combo: ['l1', 'l2', 'l3h'], special: 'weight', specialText: 'Weight: breaks enemy balance 35% faster', trail: 0xffe0b0, price: { gold: 200, iron: 8 } });
add('shadow_fang', 'sword', 'Shadow Fang', 'rare', 6, { atk: 17 }, 'Pulled out of the Hollow Beast. It was never the beast\'s tooth.', { speed: 1.2, crit: 8, combo: ['l1', 'l2', 'l1', 'l3'], special: 'bleed', specialText: 'Bleed: critical hits make enemies bleed', trail: 0xb26bff });
add('oathbreaker', 'sword', 'Oathbreaker', 'rare', 9, { atk: 27, def: 5 }, 'Vael never drew it against an enemy. Only against people who changed their minds.', { speed: 0.96, crit: 4, combo: ['l1', 'l2', 'l4', 'l3h'], special: 'weight', specialText: 'Weight: breaks enemy balance 35% faster', trail: 0x5affdc });
add('eclipse_blade', 'sword', 'Eclipse Blade', 'epic', 16, { atk: 44 }, 'Too heavy for one hand. Too hot for two.', { speed: 0.82, crit: 4, combo: ['l2', 'l3h'], special: 'burn', specialText: 'Burn: heavy attacks explode in fire', trail: 0xff9a3c, price: { gold: 1800, iron: 40, crystal: 20, core: 4 } });
add('void_reaper', 'sword', 'Void Reaper', 'legendary', 21, { atk: 58 }, 'It drinks first and cuts second.', { speed: 1.06, crit: 10, combo: ['l2', 'l1', 'l4', 'l3'], special: 'drain', specialText: 'Drain: hits return 4% of damage as health', trail: 0x59d8ff, price: { gold: 4200, crystal: 50, core: 10, essence: 2 } });

export const ITEMS = I;
export const STAT_NAME = {
  hp: 'Health', atk: 'Attack', def: 'Defense', resist: 'Shadow Resist', aspd: 'Attack Speed %', move: 'Move Speed %', dash: 'Dash Distance %',
  energy: 'Shadow Energy', eregen: 'Energy Recovery %', crit: 'Critical %', stam: 'Stamina',
};
export const MATS = {
  gold: { name: 'Gold', color: '#ffd166' }, iron: { name: 'Iron Shards', color: '#a9b7c9' }, crystal: { name: 'Shadow Crystals', color: '#b26bff' },
  core: { name: 'Ancient Cores', color: '#59d8ff' }, essence: { name: 'Legendary Essence', color: '#ff9a3c' },
};
