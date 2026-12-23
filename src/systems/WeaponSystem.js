// Kael's moves. w/a/r = windup / active / recover seconds, step = forward push.
export const ATTACKS = {
  l1: { clip: 'atk1', w: 0.08, a: 0.09, r: 0.2, dmg: 1, reach: 88, kb: 110, poise: 11, step: 190 },
  l2: { clip: 'atk2', w: 0.07, a: 0.09, r: 0.21, dmg: 1.05, reach: 88, kb: 110, poise: 11, step: 210 },
  l3: { clip: 'atk3', w: 0.11, a: 0.11, r: 0.3, dmg: 1.45, reach: 108, kb: 260, poise: 20, step: 360 },
  l3h: { clip: 'heavy', w: 0.18, a: 0.1, r: 0.34, dmg: 1.8, reach: 98, kb: 260, poise: 34, step: 200, impact: true },
  l4: { clip: 'spin', w: 0.1, a: 0.26, r: 0.3, dmg: 2.1, reach: 112, kb: 340, poise: 34, step: 260, both: true },
  heavy: { clip: 'heavy', w: 0.32, a: 0.1, r: 0.34, dmg: 2.5, reach: 112, kb: 340, poise: 48, step: 170, stam: 24, heavy: true, impact: true },
  dash: { clip: 'thrust', w: 0.03, a: 0.17, r: 0.24, dmg: 1.55, reach: 122, kb: 250, poise: 24, step: 640, stam: 8 },
  plunge: { clip: 'plunge', w: 0.12, a: 9, r: 0.3, dmg: 1.9, reach: 74, kb: 220, poise: 44, both: true, air: true, stam: 18, heavy: true },
  air: { clip: 'airAtk', w: 0.06, a: 0.16, r: 0.14, dmg: 1, reach: 90, kb: 90, poise: 10, both: true, air: true },
};

/** Combo for the equipped sword, plus the finisher skill. */
export function comboFor(sword, hasFinisher) { return hasFinisher && !sword.combo.includes('l4') ? [...sword.combo, 'l4'] : sword.combo; }

export function rollDamage(atk, mult, critChance, forceCrit = false, rnd = Math.random) {
  const crit = forceCrit || rnd() * 100 < critChance;
  return { dmg: Math.max(1, Math.round(atk * mult * (crit ? 1.65 : 1) * (0.94 + rnd() * 0.12))), crit };
}
export const mitigate = (dmg, def) => Math.max(1, Math.round(dmg * (100 / (100 + def))));
