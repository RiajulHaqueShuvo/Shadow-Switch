// Which parts each character wears. The part pictures are in atlas/, made by tools/build-art.py.
const all = (s) => ({ helmet: s, chest: s, gloves: s, boots: s });
export const LOOKS = {
  kaelStart: { base: 'kael', helmet: null, chest: null, gloves: null, boots: null, cloak: '#c8182c', sword: 'guardian_sword', amulet: '#8fe3ff' },
  soldier: { base: 'enemy', ...all('soldier'), sword: 'jagged', cloak: null }, nightHunter: { base: 'enemy', ...all('nightHunter'), sword: 'dagger', cloak: '#12333d' },
  archer: { base: 'enemy', ...all('archer'), sword: 'bow', cloak: '#3a2f1a' }, knight: { base: 'enemy', ...all('knight'), sword: 'great', shield: true, cloak: '#2a1830', bulk: 1.08 },
  assassin: { base: 'kael', ...all('void'), sword: 'void_reaper', cloak: '#46106a' }, elite: { base: 'enemy', ...all('elite'), sword: 'great', cloak: '#7a2028', bulk: 1.05 }, orin: { base: 'orin', helmet: null, chest: 'orin', gloves: 'orin', boots: 'orin', sword: 'guardian_sword', cloak: '#2f3f66' },
  lyra: { base: 'lyra', helmet: null, chest: 'dress', gloves: null, boots: null, sword: null, cloak: null, bulk: 0.9 }, seren: { base: 'seren', helmet: null, chest: 'guardian', gloves: 'leather', boots: 'leather', sword: 'iron_blade', cloak: '#2f5a4a', bulk: 0.92 },
  toren: { base: 'toren', helmet: null, chest: 'leather', gloves: 'leather', boots: 'leather', sword: 'hammer', cloak: null, bulk: 1.08 },
  // Chapter 2
  sentinel: { base: 'enemy', ...all('knight'), sword: 'great', cloak: null, bulk: 1.1, stone: '#8a9c98' }, sentinelWoken: { base: 'enemy', ...all('knight'), sword: 'great', cloak: '#1f6a66', bulk: 1.04, dye: '#5fb0a4' },
  binder: { base: 'enemy', helmet: 'nightHunter', chest: 'orin', gloves: 'nightHunter', boots: 'orin', sword: 'staff', cloak: '#1f5a5c', dye: '#4f9c94' },
  examiner: { base: 'kael', ...all('eclipse'), sword: 'oathbreaker', cloak: '#d8c48a', bulk: 1.05, dye: '#c8b070' },
  frozenA: { base: 'seren', helmet: null, chest: 'leather', gloves: null, boots: 'leather', sword: null, cloak: null, stone: '#94a29c' }, frozenB: { base: 'lyra', helmet: null, chest: 'dress', gloves: null, boots: null, sword: null, cloak: null, bulk: 0.9, stone: '#94a29c' }, frozenC: { base: 'orin', helmet: null, chest: 'orin', gloves: 'orin', boots: 'orin', sword: null, cloak: null, stone: '#94a29c' },
  stoneGuardian: { golem: true, base: '#6f837f', dark: '#1a2628', light: '#c4d2c4', glow: '#5affdc', gold: '#e0b860' },
  bloodbeast: { beast: true, base: '#5a1a28', dark: '#12040a', light: '#c0505a', bone: '#c9b3a6', glow: '#ff3d4d', rim: '#ff6a7c' },
  hollowBeast: { beast: true, base: '#40345f', dark: '#0c0716', light: '#8d78c4', bone: '#e2d8e8', glow: '#c25bff', rim: '#c08aff', antlers: true, hollow: true },
};
