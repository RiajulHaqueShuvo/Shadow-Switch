// Boss attacks are picked by BossPhaseSystem from the current phase.
export const BOSSES = {
  hollowBeast: {
    name: 'The Hollow Beast', title: 'It ate the light, and it is still hungry', look: 'hollowBeast', rig: 'beast',
    scale: 1.45, w: 170, h: 150, hp: 6600, dmg: 30, speed: 150, poise: 520, xp: 520, gold: [180, 220],
    attacks: {
      swipe: { clip: 'swipe', w: 0.62, a: 0.16, r: 0.55, reach: 205, mult: 1, step: 200, maxRange: 230 },
      double: { clip: 'swipe', w: 0.52, a: 0.16, r: 0.12, reach: 205, mult: 0.8, step: 240, maxRange: 240, next: 'swipe2' },
      swipe2: { clip: 'swipe', w: 0.34, a: 0.16, r: 0.7, reach: 210, mult: 0.9, step: 280, chainOnly: true },
      stomp: { clip: 'leap', w: 0.72, a: 0.18, r: 0.8, reach: 165, mult: 0.7, slam: true, maxRange: 95 },
      charge: { clip: 'charge', w: 0.95, a: 1.5, r: 0.6, reach: 110, mult: 1.3, step: 640, hold: true, unblockable: true, minRange: 200, wallStun: true, kb: 460 },
      leap: { clip: 'leap', w: 0.7, a: 0.85, r: 0.85, reach: 120, mult: 1.35, leap: true, unblockable: true, minRange: 140, wave: true },
      shards: { clip: 'roar', w: 0.8, a: 1.3, r: 0.6, mult: 0.8, rain: 7, unblockable: true },
      flame: { clip: 'breath', w: 0.85, a: 0.9, r: 0.75, reach: 330, mult: 0.45, tick: 0.18, unblockable: true, maxRange: 360, flame: true },
    },
    phases: [
      { until: 0.68, pool: ['swipe', 'stomp', 'charge', 'leap'], idle: [0.7, 1.1], speed: 1, wind: 1 },
      { until: 0.34, pool: ['double', 'stomp', 'charge', 'leap', 'shards', 'swipe'], idle: [0.45, 0.8], speed: 1.12, wind: 0.92, intro: 'roar', line: 'phase2' },
      { until: 0, pool: ['double', 'stomp', 'charge', 'leap', 'flame', 'shards'], idle: [0.25, 0.55], speed: 1.25, wind: 0.84, intro: 'roar', line: 'phase3', enraged: true, gift: 'shadowForm' },
    ],
  },
};
