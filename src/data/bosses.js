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
  // Carved stone in front: only small damage gets through, except while its fists are stuck or its balance is broken.
  stoneGuardian: {
    name: 'The Stone Guardian', title: 'Five hundred people swore one oath', look: 'stoneGuardian', rig: 'golem',
    scale: 1.62, w: 130, h: 226, hp: 15000, dmg: 42, speed: 125, poise: 560, xp: 900, gold: [260, 320], plated: 0.35, hue: 0x5affdc,
    attacks: {
      punch: { clip: 'punch', w: 0.66, a: 0.16, r: 0.18, reach: 230, mult: 1, step: 220, maxRange: 250, next: 'back' },
      back: { clip: 'back', w: 0.42, a: 0.16, r: 0.8, reach: 225, mult: 1, step: 160, chainOnly: true },
      slam: { clip: 'slam', w: 0.95, a: 0.16, r: 1.9, reach: 215, mult: 1.35, step: 120, unblockable: true, wave: true, stuck: true, maxRange: 300 },
      stomp: { clip: 'stomp', w: 0.7, a: 0.16, r: 0.7, reach: 150, mult: 0.7, slam: true, kb: 460, maxRange: 110 },
      boulder: { clip: 'throw', w: 1.05, a: 0.1, r: 0.9, mult: 1, projectile: 'boulder', minRange: 250 },
      beam: { clip: 'beam', w: 0.95, a: 1.15, r: 1, mult: 1, beam: 780, unblockable: true, minRange: 120 },
      leap: { clip: 'leap', w: 0.75, a: 0.85, r: 1.5, reach: 130, mult: 1.35, leap: true, unblockable: true, minRange: 160, stuck: true },
      pillars: { clip: 'roar', w: 0.8, a: 1.3, r: 0.6, mult: 0.8, rain: 6, unblockable: true },
    },
    phases: [
      { until: 0.68, pool: ['punch', 'slam', 'stomp', 'beam'], idle: [0.55, 0.9], speed: 1, wind: 1 },
      { until: 0.34, pool: ['punch', 'slam', 'stomp', 'boulder', 'beam', 'pillars'], idle: [0.35, 0.65], speed: 1.15, wind: 0.94, intro: 'roar', line: 'stone2' },
      { until: 0, pool: ['punch', 'slam', 'stomp', 'boulder', 'beam', 'leap'], idle: [0.2, 0.45], speed: 1.7, wind: 0.86, intro: 'roar', line: 'stone3', enraged: true, shed: true, gift: 'shadowForm' },
    ],
  },
};
