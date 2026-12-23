// Every place has its own key, melody and air. Lyra's motif is the forest melody, and comes back slowed down in the Hollow.
export const THEME = {
  village: { k: 0, mel: [12, 10, 7, 8, 7, 3, 5, 0], amb: [520, 0.05, 2.2], pluck: 'triangle' }, forest: { k: -2, mel: [7, 12, 14, 15, 14, 10, 12, 7], amb: [900, 0.045, 0.35], pluck: 'sine' },
  aqueduct: { k: 3, mel: [12, 7, 15, 14, 12, 10, 7, 5], amb: [1500, 0.05, 0.12], pluck: 'sine' }, gate: { k: -4, mel: [0, 7, 8, 7, 12, 10, 8, 5], amb: [420, 0.06, 0.2], pluck: 'triangle' },
  hollow: { k: -7, mel: [7, 12, 14, 15, 14, 10, 12, 7], amb: [170, 0.12, 0.15], pluck: 'sine' },
  capital: { k: -5, mel: [12, 7, 8, 3, 7, 5, 2, 0], amb: [700, 0.05, 0.1], pluck: 'sine' }, archive: { k: 1, mel: [0, 3, 7, 8, 12, 11, 8, 7], amb: [620, 0.05, 2.6], pluck: 'triangle' },
  quarry: { k: -3, mel: [0, 0, 7, 5, 3, 5, 8, 7], amb: [240, 0.1, 0.5], pluck: 'triangle' }, council: { k: -6, mel: [12, 15, 14, 10, 12, 8, 7, 11], amb: [380, 0.07, 0.12], pluck: 'sine' },
};
/** Places that also have a boss piece. */
export const BOSS_AT = ['gate', 'hollow', 'council'];
/** Seconds of one step (64 steps make a loop). */
export const LEN = { calm: 0.42, fight: 0.215, boss: 0.19 };
export const RATE = { calm: 22050, fight: 32000, boss: 32000 };
export const SFX_RATE = 32000;
/** Every loop file has this much of the same loop before and after it, so the cut is seamless whatever silence the MP3 decoder adds. */
export const PAD = 0.3;
