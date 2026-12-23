// w/a/r = windup / active / recover seconds. unblockable attacks flash red.
export const ENEMIES = {
  soldier: {
    name: 'Shadow Soldier', look: 'soldier', scale: 1, hp: 74, dmg: 14, speed: 125, poise: 46, xp: 14, gold: [5, 9],
    detect: 380, block: 0.12, dodge: 0.05, prefer: 62,
    attacks: [
      { id: 'slash', clip: 'atk1', w: 0.5, a: 0.12, r: 0.5, range: 84, reach: 82, mult: 1 },
      { id: 'combo', clip: 'atk1', w: 0.46, a: 0.12, r: 0.16, range: 84, reach: 82, mult: 0.8, next: 'combo2' },
      { id: 'combo2', clip: 'atk2', w: 0.26, a: 0.12, r: 0.6, range: 0, reach: 86, mult: 0.9, step: 190, chainOnly: true },
    ],
  },
  hunter: {
    name: 'Night Hunter', look: 'nightHunter', scale: 0.96, hp: 62, dmg: 13, speed: 215, poise: 36, xp: 18, gold: [6, 11],
    detect: 460, block: 0, dodge: 0.38, prefer: 120, retreats: true,
    attacks: [
      { id: 'pounce', clip: 'atk3', w: 0.42, a: 0.2, r: 0.5, range: 210, reach: 70, mult: 1.1, step: 620, hop: 230 },
      { id: 'cuts', clip: 'atk2', w: 0.3, a: 0.1, r: 0.12, range: 80, reach: 74, mult: 0.7, next: 'cuts2' },
      { id: 'cuts2', clip: 'atk1', w: 0.18, a: 0.1, r: 0.45, range: 0, reach: 78, mult: 0.8, step: 170, chainOnly: true },
    ],
  },
  archer: {
    name: 'Dark Archer', look: 'archer', scale: 0.98, hp: 50, dmg: 15, speed: 140, poise: 22, xp: 18, gold: [6, 11],
    detect: 620, block: 0, dodge: 0.22, prefer: 330, ranged: true, retreats: true,
    attacks: [
      { id: 'shot', clip: 'bow', w: 0.75, a: 0.06, r: 0.55, range: 560, projectile: 'arrow', mult: 1 },
      { id: 'kick', clip: 'kick', w: 0.32, a: 0.1, r: 0.45, range: 64, reach: 62, mult: 0.6, kb: 330 },
    ],
  },
  knight: {
    name: 'Shadow Knight', look: 'knight', scale: 1.14, hp: 150, dmg: 21, speed: 92, poise: 75, xp: 34, gold: [12, 20],
    detect: 400, block: 0.6, dodge: 0, prefer: 74, shield: true, armored: true,
    attacks: [
      { id: 'cleave', clip: 'heavy', w: 0.72, a: 0.14, r: 0.75, range: 100, reach: 104, mult: 1.3, step: 90, unblockable: true },
      { id: 'thrust', clip: 'atk3', w: 0.5, a: 0.12, r: 0.55, range: 110, reach: 108, mult: 1, step: 220 },
      { id: 'counter', clip: 'atk1', w: 0.2, a: 0.12, r: 0.5, range: 0, reach: 92, mult: 0.9, chainOnly: true },
    ],
  },
  elite: {
    name: 'Elite Guardian', look: 'elite', scale: 1.24, hp: 620, dmg: 22, speed: 135, poise: 110, xp: 150, gold: [60, 80],
    detect: 520, block: 0.42, dodge: 0.2, prefer: 86, armored: true, enrageAt: 0.45, miniboss: true,
    attacks: [
      { id: 'triple', clip: 'atk1', w: 0.5, a: 0.12, r: 0.12, range: 112, reach: 108, mult: 0.8, next: 'triple2' },
      { id: 'triple2', clip: 'atk2', w: 0.26, a: 0.12, r: 0.14, range: 0, reach: 108, mult: 0.8, step: 220, chainOnly: true, next: 'triple3' },
      { id: 'triple3', clip: 'heavy', w: 0.46, a: 0.14, r: 0.85, range: 0, reach: 118, mult: 1.4, step: 160, chainOnly: true, unblockable: true },
      { id: 'lunge', clip: 'atk3', w: 0.62, a: 0.22, r: 0.7, range: 330, reach: 100, mult: 1.2, step: 900 },
      { id: 'quake', clip: 'heavy', w: 0.82, a: 0.14, r: 0.8, range: 260, reach: 90, mult: 1, wave: true, unblockable: true },
      { id: 'counter', clip: 'atk2', w: 0.2, a: 0.12, r: 0.45, range: 0, reach: 104, mult: 0.9, chainOnly: true },
    ],
  },
  assassin: {
    name: 'Void Assassin', look: 'assassin', scale: 0.98, hp: 88, dmg: 17, speed: 190, poise: 40, xp: 40, gold: [14, 22],
    detect: 620, block: 0, dodge: 0.3, prefer: 150, retreats: true, blink: 3.4, slash: 0xb04aff,
    attacks: [
      { id: 'reap', clip: 'atk1', w: 0.46, a: 0.12, r: 0.55, range: 100, reach: 92, mult: 1.1, step: 160 },
      { id: 'twin', clip: 'atk2', w: 0.38, a: 0.1, r: 0.12, range: 90, reach: 88, mult: 0.8, next: 'twin2' },
      { id: 'twin2', clip: 'spin', w: 0.3, a: 0.16, r: 0.6, range: 0, reach: 96, mult: 0.9, step: 200, chainOnly: true },
      { id: 'behind', clip: 'heavy', w: 0.5, a: 0.12, r: 0.75, range: 0, reach: 98, mult: 1.35, chainOnly: true, unblockable: true },
    ],
  },
  // ---- Chapter 2
  // stone skin: light hits barely scratch it until a heavy hit, a parry or a lost balance breaks it
  sentinel: {
    name: 'Stone Sentinel', look: 'sentinel', woken: 'sentinelWoken', stone: true, scale: 1.1, hp: 96, dmg: 19, speed: 84, poise: 52, xp: 34, gold: [10, 18],
    detect: 420, block: 0, dodge: 0, prefer: 78, armored: true, slash: 0x5affdc,
    attacks: [
      { id: 'chop', clip: 'heavy', w: 0.7, a: 0.14, r: 0.7, range: 104, reach: 102, mult: 1.2, step: 110 },
      { id: 'sweep', clip: 'atk1', w: 0.52, a: 0.12, r: 0.16, range: 96, reach: 96, mult: 0.8, next: 'sweep2' },
      { id: 'sweep2', clip: 'atk2', w: 0.3, a: 0.12, r: 0.6, range: 0, reach: 98, mult: 0.9, step: 190, chainOnly: true },
    ],
  },
  binder: {
    name: 'Oathbinder', look: 'binder', scale: 1, hp: 70, dmg: 16, speed: 135, poise: 30, xp: 34, gold: [12, 20],
    detect: 640, block: 0, dodge: 0.2, prefer: 300, ranged: true, retreats: true, slash: 0x5affdc,
    attacks: [
      { id: 'ward', clip: 'raise', w: 0.8, a: 0.12, r: 0.5, range: 900, ward: true },
      { id: 'orb', clip: 'raise', w: 0.7, a: 0.08, r: 0.6, range: 620, projectile: 'orb', mult: 1 },
      { id: 'push', clip: 'spin', w: 0.5, a: 0.14, r: 0.6, range: 78, reach: 92, mult: 0.8, kb: 380, unblockable: true },
    ],
  },
  inquisitor: {
    name: 'Inquisitor Vael', look: 'examiner', scale: 1.12, hp: 700, dmg: 25, speed: 165, poise: 105, xp: 240, gold: [80, 110],
    detect: 560, block: 0.4, dodge: 0.22, prefer: 88, armored: true, enrageAt: 0.5, miniboss: true, slash: 0x5affdc,
    attacks: [
      { id: 'duel', clip: 'atk1', w: 0.46, a: 0.12, r: 0.1, range: 110, reach: 106, mult: 0.75, next: 'duel2' },
      { id: 'duel2', clip: 'atk2', w: 0.24, a: 0.12, r: 0.12, range: 0, reach: 106, mult: 0.75, step: 220, chainOnly: true, next: 'duel3' },
      { id: 'duel3', clip: 'atk3', w: 0.34, a: 0.16, r: 0.85, range: 0, reach: 118, mult: 1.2, step: 420, chainOnly: true },
      { id: 'lunge', clip: 'atk3', w: 0.6, a: 0.22, r: 0.7, range: 360, minRange: 120, reach: 104, mult: 1.2, step: 940 },
      { id: 'verdict', clip: 'heavy', w: 0.85, a: 0.14, r: 0.9, range: 280, reach: 96, mult: 1.2, wave: true, unblockable: true },
      { id: 'sentence', clip: 'raise', w: 0.8, a: 1, r: 0.8, range: 700, minRange: 170, rain: 4, mult: 0.8, unblockable: true },
      { id: 'counter', clip: 'atk2', w: 0.2, a: 0.12, r: 0.45, range: 0, reach: 104, mult: 0.9, chainOnly: true },
    ],
  },
  nest: { name: 'Shadow Nest', look: 'nest', nest: true, scale: 1, w: 66, h: 74, hp: 170, dmg: 0, speed: 0, poise: 9999, xp: 30, gold: [10, 16], detect: 0, block: 0, dodge: 0, prefer: 0, armored: true, attacks: [] },
  bloodbeast: {
    name: 'Blood Beast', look: 'bloodbeast', rig: 'beast', scale: 0.62, w: 78, h: 66, hp: 150, dmg: 21, speed: 170, poise: 60, xp: 36, gold: [12, 20],
    detect: 480, block: 0, dodge: 0, prefer: 80, enrageAt: 0.4, armored: true,
    attacks: [
      { id: 'bite', clip: 'swipe', w: 0.5, a: 0.14, r: 0.55, range: 100, reach: 92, mult: 1, step: 160 },
      { id: 'charge', clip: 'charge', w: 0.75, a: 0.75, r: 0.8, range: 420, minRange: 130, reach: 66, mult: 1.3, step: 560, hold: true, unblockable: true, kb: 380 },
    ],
  },
};

export const DIFFICULTY = {
  normal: { name: 'Normal', desc: 'Fair fights. Enemies take turns to attack.', dmg: 0.85, hp: 1, windup: 1.12, tokens: 1, smart: 0.8, cooldown: 1.2, potions: 2, heal: 1, xp: 1, loot: 1, chain: 0.15 },
  hard: { name: 'Hard', desc: 'More enemies, faster attacks, less healing.', dmg: 1.2, hp: 1.08, windup: 0.92, tokens: 2, smart: 1.25, cooldown: 0.85, potions: 2, heal: 0.8, xp: 1.2, loot: 1.25, chain: 0.4 },
  nightmare: { name: 'Nightmare', desc: 'Enemies work together and punish every habit.', dmg: 1.55, hp: 1.15, windup: 0.78, tokens: 3, smart: 1.7, cooldown: 0.55, potions: 1, heal: 0.65, xp: 1.45, loot: 1.5, chain: 0.7 },
};
