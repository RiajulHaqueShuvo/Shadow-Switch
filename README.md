# Shadow Switch

2D dark fantasy action RPG for the browser (PC, tablet, mobile). Phaser 3 + Vite. Full plan: [GAME_PLAN.md](GAME_PLAN.md).

## Run

```
npm install
npm run dev        # http://127.0.0.1:8790
npm run build      # makes dist/, ready for any static host
```

## Online

Play: https://riajulhaqueshuvo.github.io/Shadow-Switch/

`npm run publish-game` builds the game and updates the online version (branch `gh-pages`).

## What is built (version 0.3, Chapters 1 and 2)

**Chapter 2, The Stone Oath**

- 5 missions: The Silent Capital, The Burned Archive, The Guardian Quarry, The Council Hall, The Stone Guardian
- New power: Shadow Glide (hold Jump while falling), with rising air that lifts Kael
- Moving stone lifts, pistons that crush Kael and enemies, statues that wake up, a falling hall to run from
- New enemies: Stone Sentinel (heavy or parry breaks its skin), Oathbinder (wards others, throws a seeking orb), Inquisitor Vael (mini-boss)
- Boss with 3 phases: The Stone Guardian. Strong from the front, open while its hands are stuck or from behind, and its boulders can be parried back
- 5 more memories, 5 achievements, sword Oathbreaker, amulet Heart of the Oath, music for 4 new places, an ending in 5 pictures

**Chapter 1 and the systems**

- 5 missions, prologue, dialogue, 5 memories, objectives, chests, checkpoints
- Mission kinds: waves, Shadow Nests (m2), hold the bridge and falling stones (m3), Seren fights beside you (m4), chase and boss (m5)
- 7 enemies: Shadow Soldier, Night Hunter, Dark Archer, Shadow Knight, Elite Guardian, Blood Beast, Void Assassin
- Chapter 1 ending in 5 pictures, can be watched again under Memories
- 1 boss with 3 phases: The Hollow Beast
- Combat: combo, heavy, air attack, dash, block, parry, Shadow Switch, Shadow Strike, Clone, Shadow Form
- Special moves: K in the air = Plunge (Dark Nova in Shadow), dash at the last moment = Time Echo, K on a staggered enemy = Soul Link
- Own melody, key and ambience for each place, music grows with the boss phase
- Levels 1-30, 7 attributes, 20 skills, 31 items, 4 armor sets, 6 swords, blacksmith, achievements
- 3 difficulties, autosave (LocalStorage), keyboard, mouse, touch and gamepad
- Any fighting button skips a conversation (Enter or a tap on the text = next line), a memory, a story picture or the boss entrance. Esc skips the whole story

## Not built yet

- Chapters 3-5, the other 3 bosses, the 3 endings
- Eclipse and Void gear exists and can be forged, but it needs level 16+ and Chapter 2 ends near level 11
- Mobile app and multiplayer

## Art and sound

Kael, the human enemies and the friends are cut from the owner's poster art (`src/art/atlas/parts.webp`, `src/ui/art/hero.webp`), then recoloured and animated by code. The friends' faces are recoloured from Kael's, and all swords share one shape. Beasts and backgrounds are made by code.
Walking and running place every foot on the ground with leg maths (`gait` in `AnimationController.js`), at the real speed, so feet do not slide.
Music and effects are written as notes in `src/audio/synth.js`. `node tools/build-sound.mjs` turns them into the MP3 files in `src/audio` (needs `pip install lameenc`). The game only plays the files, so a busy phone does not make the sound stutter. Run it again after changing `synth.js`.
`python tools/build-art.py` and `python tools/build-hero.py` rebuild the cut-outs (they need pillow, numpy and opencv).

## Tests (need Google Chrome, run `npm run build` first)

| Command | What it does |
| --- | --- |
| `node tools/check.mjs` | Combat rules, menus, saving, touch buttons |
| `node tools/check-new.mjs` | Special moves, nests, hold, chase, ally, gamepad, music, chapter ending |
| `node tools/check-new.mjs skips,sound` | Only some groups: moves, places, shell, skips, sound |
| `node tools/check2.mjs` | Everything new in Chapter 2: statues, wards, glide, lifts, pistons, boss, menus, music |
| `node tools/shots2.mjs` | Pictures of Chapter 2 (`shots2.mjs boss,beam` for some) |
| `node tools/places.mjs capital` | One picture of a place with its props |
| `node tools/cast.mjs name look:clip:phase` | A sheet of characters in chosen poses |
| `node tools/fps2.mjs` | Real speed in the busiest Chapter 2 fights |
| `node tools/memory.mjs` | Download size and memory in every mission |
| `node tools/gait.mjs` | Pictures of each step, and how much a planted foot slides |
| `node tools/fuzz.mjs` | 20 seconds of random buttons, reports every crash |
| `node tools/playtest.mjs normal 0.5` | A bot plays all 10 missions (difficulty, skill 0-1). Add `m9,m10` for some. More than 5 at once is slow |
| `node tools/playtest.mjs normal 0.5 campaign2` | The bot plays missions 6-10 on one Chapter 1 save |
| `node tools/playtest.mjs normal 0.5 campaign` | The bot plays missions 1-5 on one new save |
| `node tools/perf.mjs` | Frame rate and loading time |
| `node tools/shots.mjs` | Screenshots into `tools/out/` (`shots.mjs boss,new` for some groups) |
| `node tools/moves.mjs kael` | Pictures of the moves (`kael`, `sets` or `foes`) |

## Adding content

Most new content is only data: `src/data/enemies.js`, `bosses.js`, `missions.js`, `equipment.js`, `skills.js`, `story.js`.
`src/systems/World.js` runs a mission. `World.step(dt, intent)` is the whole simulation, and Kael only reads `intent`, which is what multiplayer will need later.
