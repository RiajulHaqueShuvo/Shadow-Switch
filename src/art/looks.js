// Which parts each character wears. The part pictures are in atlas/, made by tools/build-art.py.
const all = (s) => ({ helmet: s, chest: s, gloves: s, boots: s });
export const LOOKS = {
  kaelStart: { base: 'kael', helmet: null, chest: null, gloves: null, boots: null, cloak: '#c8182c', sword: 'guardian_sword', amulet: '#8fe3ff' },
  soldier: { base: 'enemy', ...all('soldier'), sword: 'jagged', cloak: null }, nightHunter: { base: 'enemy', ...all('nightHunter'), sword: 'dagger', cloak: '#12333d' },
  archer: { base: 'enemy', ...all('archer'), sword: 'bow', cloak: '#3a2f1a' }, knight: { base: 'enemy', ...all('knight'), sword: 'great', shield: true, cloak: '#2a1830', bulk: 1.08 },
  assassin: { base: 'kael', ...all('void'), sword: 'void_reaper', cloak: '#46106a' }, elite: { base: 'enemy', ...all('elite'), sword: 'great', cloak: '#7a2028', bulk: 1.05 }, orin: { base: 'orin', helmet: null, chest: 'orin', gloves: 'orin', boots: 'orin', sword: 'guardian_sword', cloak: '#2f3f66' },
  lyra: { base: 'lyra', helmet: null, chest: 'dress', gloves: null, boots: null, sword: null, cloak: null, bulk: 0.9 }, seren: { base: 'seren', helmet: null, chest: 'guardian', gloves: 'leather', boots: 'leather', sword: 'iron_blade', cloak: '#2f5a4a', bulk: 0.92 },
  toren: { base: 'toren', helmet: null, chest: 'leather', gloves: 'leather', boots: 'leather', sword: 'hammer', cloak: null, bulk: 1.08 },
  bloodbeast: { beast: true, base: '#5a1a28', dark: '#12040a', light: '#c0505a', bone: '#c9b3a6', glow: '#ff3d4d', rim: '#ff6a7c' },
  hollowBeast: { beast: true, base: '#40345f', dark: '#0c0716', light: '#8d78c4', bone: '#e2d8e8', glow: '#c25bff', rim: '#c08aff', antlers: true, hollow: true },
};
