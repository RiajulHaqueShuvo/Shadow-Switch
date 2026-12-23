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

## What is built (version 0.2, Chapter 1)

- 5 missions, prologue, dialogue, 5 memories, objectives, chests, checkpoints
- Mission kinds: waves, Shadow Nests (m2), hold the bridge and falling stones (m3), Seren fights beside you (m4), chase and boss (m5)
- 7 enemies: Shadow Soldier, Night Hunter, Dark Archer, Shadow Knight, Elite Guardian, Blood Beast, Void Assassin
- Chapter 1 ending in 5 pictures, can be watched again under Memories
- 1 boss with 3 phases: The Hollow Beast
- Combat: combo, heavy, air attack, dash, block, parry, Shadow Switch, Shadow Strike, Clone, Shadow Form
- Special moves: K in the air = Plunge (Dark Nova in Shadow), dash at the last moment = Time Echo, K on a staggered enemy = Soul Link
- Own melody, key and ambience for each place, music grows with the boss phase
- Levels 1-30, 7 attributes, 20 skills, 29 items, 4 armor sets, 5 swords, blacksmith, achievements
- 3 difficulties, autosave (LocalStorage), keyboard, mouse, touch and gamepad
- Any fighting button skips a conversation (Enter or a tap on the text = next line), a memory, a story picture or the boss entrance. Esc skips the whole story

## Not built yet

- Chapters 2-5, the other 4 bosses, the 3 endings
- Eclipse and Void gear exists and can be forged, but it needs level 16+ and Chapter 1 ends near level 7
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
| `node tools/memory.mjs` | Download size and memory in every mission |
| `node tools/gait.mjs` | Pictures of each step, and how much a planted foot slides |
| `node tools/fuzz.mjs` | 20 seconds of random buttons, reports every crash |
| `node tools/playtest.mjs normal 0.5` | A bot plays all 5 missions (difficulty, skill 0-1) |
| `node tools/playtest.mjs normal 0.5 campaign` | The bot plays missions 1-5 on one new save |
| `node tools/perf.mjs` | Frame rate and loading time |
| `node tools/shots.mjs` | Screenshots into `tools/out/` (`shots.mjs boss,new` for some groups) |
| `node tools/moves.mjs kael` | Pictures of the moves (`kael`, `sets` or `foes`) |

## Adding content

Most new content is only data: `src/data/enemies.js`, `bosses.js`, `missions.js`, `equipment.js`, `skills.js`, `story.js`.
`src/systems/World.js` runs a mission. `World.step(dt, intent)` is the whole simulation, and Kael only reads `intent`, which is what multiplayer will need later.
