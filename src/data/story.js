// who: kael | lyra | seren | toren | voice | orin | narrator
export const PROLOGUE = [
  { theme: 'hollow', pan: 40, actors: [], orbs: true, text: 'Elarion stood between two powers. Light, which shows us the world. Shadow, which remembers it.' },
  { theme: 'gate', pan: 40, actors: [{ look: 'orin', x: 0, clip: 'guardIdle' }], text: 'One Guardian kept them in balance. My father, Orin, was the last.' },
  { theme: 'gate', pan: 60, actors: [{ look: 'elite', x: -140, clip: 'idle' }, { look: 'elite', x: 20, clip: 'idle' }, { look: 'orin', x: 170, clip: 'idle', flip: true }], text: 'The Council wanted the Shadow for a weapon. He told them no. They stopped asking.' },
  { theme: 'hollow', pan: 20, shake: true, burst: true, actors: [], text: 'Then, one night, the sky broke.' },
  { theme: 'village', pan: 30, actors: [{ look: 'lyra', x: 110, clip: 'idle', ghost: true }, { look: 'kaelStart', x: -110, clip: 'reach' }], text: 'Father was gone. Lyra was gone. And something that was not mine crawled into my chest, and stayed.' },
];

/** Plays after the Hollow Beast. */
export const OUTRO = [
  { theme: 'hollow', pan: 30, actors: [{ look: 'hollowBeast', x: 120, clip: 'death', flip: true }, { look: 'kaelStart', x: -150, clip: 'tired' }], text: 'The Hollow Beast grew quiet. He had guarded this door for forty years. He had a name. Nobody had written it down.' },
  { theme: 'village', pan: 30, actors: [{ look: 'lyra', x: 60, clip: 'reach' }], orbs: true, text: 'The night the sky broke, Lyra did not scream. She put a wooden bird in her pocket, and opened the door from this side.' },
  { theme: 'hollow', pan: 50, shake: true, burst: true, actors: [{ look: 'lyra', x: 90, clip: 'idle', ghost: true }], text: 'Something behind it had been knocking for years. She was the only one who had listened.' },
  { theme: 'forest', pan: 30, actors: [{ look: 'seren', x: -60, clip: 'sit' }, { look: 'toren', x: 170, clip: 'idle', flip: true }], text: 'At the camp, Seren burned a letter with the Council crest on it. Toren saw. He said nothing, and that was worse.' },
  { theme: 'gate', pan: 40, actors: [{ look: 'kaelStart', x: -90, clip: 'idle' }, { look: 'assassin', x: 90, clip: 'idle', ghost: true }], text: 'And the thing with Kael\'s own voice looked at the open door, and for the first time, it was afraid.' },
];

export const TALK = {
  m1_start: [
    ['narrator', 'Three days after the sky broke.'],
    ['kael', 'Lyra! ... Lyra, answer me!'],
    ['kael', 'The whole street is burning. Someone must still be here.'],
  ],
  m1_soldier: [
    ['kael', 'That is a cadet uniform. Hey! Are you hurt?'],
    ['kael', 'No... there is nobody inside that armor.'],
  ],
  m1_block: [
    ['kael', 'Father used to say: watch the blade, not the eyes.'],
    ['kael', 'A yellow flash, I can block. A red flash, I must move.'],
  ],
  m1_ambush: [
    ['kael', 'Too many. I can not...'],
    ['voice', 'You can. You just do not want to know how.'],
  ],
  m1_awaken: [
    ['kael', 'What... what was that? That came out of me.'],
    ['voice', 'We are awake now.'],
    ['kael', 'Who said that?'],
  ],
  m1_end: [
    ['lyra', 'Kael? Can you hear me? I do not have long.'],
    ['kael', 'Lyra! Where are you? I am coming to get you.'],
    ['lyra', 'Go through the Whispering Forest. Find Toren. And Kael... whatever it tells you, do not listen to the one who sounds like you.'],
  ],
  m2_start: [
    ['kael', 'We used to pick berries here. Now even the trees are holding their breath.'],
    ['voice', 'Press the dark, Kael. Let me show you what the light is hiding.'],
  ],
  m2_hunter: [
    ['seren', 'Do not move. They hunt by sound.'],
    ['kael', 'Seren? You are alive!'],
    ['seren', 'For now. They jump when you get lazy. Dash through them, then hit them from behind.'],
  ],
  m2_nest: [
    ['seren', 'See those roots? That is what calls them. Cut the nests, or they will never stop coming.'],
  ],
  m2_end: [
    ['seren', 'Your eyes, Kael. They were purple just now.'],
    ['kael', 'It helps me fight.'],
    ['seren', 'That is what everyone in the Council said, too.'],
    ['kael', 'How do you know what the Council said?'],
    ['seren', '... Toren has a fire. Let us get warm.'],
  ],
  m3_start: [
    ['toren', 'The aqueduct is the only way to the old gate. Half of it fell. The other half is thinking about it.'],
    ['kael', 'You worked with my father. What happened that night?'],
    ['toren', 'Come back alive and ask me again.'],
  ],
  m3_archer: [
    ['kael', 'Archers. They step back when I get close. Then I will not stop getting close.'],
  ],
  m3_hold: [
    ['toren', 'The sluice wheel is rusted shut. Give me half a minute and I will drown the lot of them!'],
    ['kael', 'Half a minute. Fine. Hurry!'],
  ],
  m3_end: [
    ['lyra', 'You are getting stronger. I can feel it from here. It scares me.'],
    ['kael', 'Lyra, who took you?'],
    ['lyra', 'Took me? Is that what they told you?'],
    ['kael', 'Lyra? Lyra!'],
  ],
  m4_start: [
    ['seren', 'The Old Guard held this gate for two hundred years.'],
    ['kael', 'They still do. They just do not know why.'],
    ['seren', 'I am coming with you. I trained with half of them. I owe them a clean end.'],
  ],
  m4_knight: [
    ['seren', 'A shield like that will not break from quick cuts. Hit it hard, or parry and get behind.'],
  ],
  m4_elite: [
    ['kael', 'That crest on your armor. That is not the Guard. That is the Council.'],
    ['voice', 'Look at the lock, Kael. This gate was not closed to keep the Shadow out.'],
  ],
  m4_end: [
    ['kael', 'The lock is on this side. They locked something in. Or someone.'],
    ['seren', 'Kael, I need to tell you something. About the Council. About me.'],
    ['kael', 'Then tell me.'],
    ['seren', '... After. If we both come back.'],
  ],
  m5_start: [
    ['lyra', 'It is close to me. It is so hungry, Kael. It was a man once. It guarded the door I used.'],
    ['kael', 'The door you... used?'],
  ],
  m5_assassin: [
    ['lyra', 'Kael, behind you! That one walks through the dark like it is a door!'],
    ['kael', 'Then I will stop looking where it is, and look where it wants to be.'],
  ],
  m5_boss: [
    ['voice', 'Look at it. That is what a Guardian becomes, when he keeps the dark out for too long.'],
    ['kael', 'Then I will set him free.'],
  ],
  phase2: [['lyra', 'It is calling the bones down! Watch the ground!']],
  phase3: [
    ['voice', 'You are going to die here. Unless you stop holding me by the throat.'],
    ['lyra', 'Kael. Just this once. Let it in!'],
  ],
  m5_end: [
    ['narrator', 'Inside the beast there is no heart. Only a memory, still warm.'],
    ['lyra', 'If I ask him, he will say no. So I will not ask. Forgive me, Kael.'],
    ['kael', 'That is her voice. That is the night the sky broke.'],
    ['kael', 'Nobody took her. She opened the door herself.'],
    ['voice', 'Now ask the better question, Kael. What was she running to?'],
    ['narrator', 'End of Chapter 1. Chapter 2, The Stone Oath, is still being written.'],
  ],
};

export const MEMORIES = [
  { id: 'mem1', title: 'The Wooden Birds', text: 'Lyra carves two birds from one branch. "One for you, one for me. If they are ever apart, they will be angry." Father laughs. You had forgotten that he could.' },
  { id: 'mem2', title: 'First Lesson', text: '"Again," says Father. You fall again. He does not help you up. He sits down in the mud next to you. "There. Now we are both down here. Shall we get up?"' },
  { id: 'mem3', title: 'The Argument', text: 'Voices through a wall. "He is a child, Orin." "He is both, Toren. That is the whole problem." You were not supposed to hear it. You never asked.' },
  { id: 'mem4', title: 'The Crest', text: 'Father scratches the Council crest from his armor with a kitchen knife. When he sees you, he smiles too fast. "It was crooked," he says.' },
  { id: 'mem5', title: 'The Empty Bed', text: 'The night the sky broke. Lyra\'s bed is made, neatly. On the pillow there is one wooden bird. She took the other. You always thought someone had pulled her out of the house.' },
];

export const TIPS = [
  'Dash at the very last moment to trigger Time Echo.', 'A heavy attack on a staggered enemy heals you. That is Soul Link.', 'In Shadow, a plunge attack becomes a Dark Nova.', 'When the assassin fades away, turn around.',
  'Yellow flash: block or parry. Red flash: dash.', 'Press Block just before a hit lands to parry it.', 'Hitting from behind always gets past a shield.',
  'The same button again and again teaches enemies to counter you.', 'In Shadow you see platforms that Light hides.', 'Heavy attacks break shields and balance.',
];
