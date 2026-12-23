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

/** Plays after the Stone Guardian. */
export const OUTRO2 = [
  { theme: 'council', pan: 30, shake: true, actors: [{ look: 'stoneGuardian', x: 110, clip: 'stagger', flip: true }, { look: 'kaelStart', x: -140, clip: 'tired' }], text: 'The Stone Guardian knelt. Five hundred voices said the same word, one after another, until there was only one left. "Rest."' },
  { theme: 'capital', pan: 40, actors: [{ look: 'frozenC', x: -70, clip: 'statue' }, { look: 'frozenB', x: 90, clip: 'reach' }], text: 'That night, in the silent capital, a stone hand closed around a loaf of bread. It was the first thing to move there in three months.' },
  { theme: 'gate', pan: 30, actors: [{ look: 'orin', x: 0, clip: 'reach' }], orbs: true, text: 'The order carried six seals. Five for the Council. The sixth was Orin\'s. Kael read it until the light was gone, and it did not change.' },
  { theme: 'forest', pan: 30, actors: [{ look: 'seren', x: -110, clip: 'sit' }, { look: 'kaelStart', x: 120, clip: 'sit', flip: true }], text: 'Seren sat on the far side of the fire. After a long time, Kael moved the bread to the middle.' },
  { theme: 'gate', pan: 50, actors: [{ look: 'elite', x: 60, clip: 'guardIdle', flip: true }], text: 'Far in the north, a knight in a Guardian\'s armor laid his sword across his knees. "Orin has a son," said Aldric. "Good. Then somebody can still answer for him."' },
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
    ['narrator', 'End of Chapter 1.'],
  ],
  // ---------------------------------------------------------------- Chapter 2
  m6_start: [
    ['kael', 'The capital. Forty thousand people live here. Listen.'],
    ['kael', '... Nothing. Not even a dog.'],
  ],
  m6_statue: [
    ['kael', 'These are not carvings. This one is still holding a loaf of bread.'],
    ['voice', 'Most of them are only stone. Some are only waiting. Hit those hard. Quick cuts will not reach what is inside.'],
  ],
  m6_square: [
    ['kael', 'The whole market. They were all looking the same way when it happened.'],
    ['voice', 'Toward the Council Hall. As if someone up there had asked them a question.'],
  ],
  m6_end: [
    ['lyra', 'You are in the city. I walked through it too, on my way to the door.'],
    ['kael', 'Then you saw them. The night the sky broke turned them all to stone.'],
    ['lyra', 'No, Kael. They were stone a whole season before the sky broke. That is the part nobody told us.'],
    ['voice', 'You keep falling, little Guardian. Next time, let me hold you up.'],
  ],
  m7_start: [
    ['seren', 'The Council wrote everything down. Every order, every name. If there is a truth, it is on these shelves.'],
    ['kael', 'The shelves are on fire.'],
    ['seren', 'Yes. So somebody else thinks so, too.'],
  ],
  m7_binder: [
    ['seren', 'Oathbinders! They put a ward on the others and hide behind them. Take the one with the staff first.'],
    ['kael', 'And the green light they throw?'],
    ['seren', 'It follows you. Parry it, and it follows them.'],
  ],
  m7_hold: [
    ['seren', 'Here. The ledger of the last year. I need half a minute to read it.'],
    ['kael', 'Then read fast. They heard us.'],
  ],
  m7_read: [
    ['seren', '"The five seats agree. The door shall be opened, and the people shall be the lock."'],
    ['kael', 'The people? They turned their own city to stone, to hold a door?'],
    ['seren', 'Everyone in the square swore an oath to stand by Elarion. Nobody told them what the word "stand" meant.'],
  ],
  m7_end: [
    ['kael', 'One page is cut out. Clean, with a small knife.'],
    ['seren', '... I see it.'],
    ['kael', 'You turned straight to it, Seren.'],
    ['seren', 'The quarry is below us. We should go before the roof does.'],
  ],
  m8_start: [
    ['voice', 'This is where they cut the Guardian out of the mountain. Do you hear it? They are still cutting.'],
    ['kael', 'Machines, with nobody left to stop them. Fine. I will wait for my moment.'],
  ],
  m8_names: [
    ['kael', 'There are names on every block. Hundreds of them.'],
    ['lyra', 'They gave it five hundred voices, so that it would never feel alone. It feels alone, Kael. I hear it at night.'],
  ],
  m8_forge: [
    ['kael', 'Fresh tools. Somebody was here today.'],
  ],
  m8_end: [
    ['toren', 'You should not have found this place, boy.'],
    ['kael', 'Toren? What are you doing here?'],
    ['toren', 'I carved its hands. Before I knew what they were for.'],
    ['kael', 'You built it. You, too.'],
    ['toren', 'Everybody built a little of it. That is how nobody had to build all of it.'],
  ],
  m9_start: [
    ['seren', 'I sat outside this door for a year, waiting to be called in.'],
    ['kael', 'And were you?'],
    ['seren', 'Once.'],
  ],
  m9_vael: [
    ['vael', 'Cadet Seren. You came back, and you brought the Guardian\'s boy. The Council thanks you. A second time.'],
    ['kael', 'A second time? Seren, what does he mean?'],
    ['vael', 'She never told you? Then let me finish my duty first. The dead keep secrets so well.'],
  ],
  m9_confess: [
    ['seren', 'My brother was sick. The Council had the medicine. They wanted one thing. Where Orin kept his key.'],
    ['seren', 'I told them, Kael. It took one afternoon.'],
    ['kael', '... What happened to your brother?'],
    ['seren', 'You walked past him. Third statue from the fountain.'],
    ['kael', 'Seren. The ceiling. Get up. Get UP!'],
  ],
  m9_end: [
    ['kael', 'I am not ready to forgive you.'],
    ['seren', 'I know.'],
    ['kael', 'But I am not leaving you under a roof, either.'],
    ['seren', 'It is behind that door, Kael. The thing they made us swear to.'],
  ],
  m10_start: [
    ['stone', 'WE STAND. WE SWORE. WE STAND.'],
    ['lyra', 'It is not angry. It was told to stand, and nobody ever told it to stop.'],
  ],
  m10_boss: [
    ['voice', 'Its chest is an oath. You can not break an oath from the front. Let it strike the ground, and cut while its hands are stuck.'],
    ['kael', 'And if I jump behind it?'],
    ['voice', 'Now you are thinking like me.'],
  ],
  stone2: [['stone', 'WHO BREAKS THE OATH?'], ['lyra', 'It is tearing up the floor! Those stones are heavy, but you can send them back!']],
  stone3: [
    ['kael', 'You can stop now. You kept it. All of you kept it.'],
    ['stone', 'THEN WHO WILL HOLD THE DOOR?'],
    ['voice', 'We will. Let me in, Kael. Not for me. For them.'],
  ],
  m10_end: [
    ['narrator', 'The stone chest opens like a hand. Inside lies the order that turned a city to stone.'],
    ['kael', 'Five seals. The whole Council. They did this. So now I know who to...'],
    ['kael', 'Wait. There is a sixth.'],
    ['voice', 'You wanted a list of people to blame. I am sorry. It is never as short as you hope.'],
    ['kael', 'That is my father\'s seal.'],
    ['narrator', 'End of Chapter 2. Chapter 3, The Broken Brother, is still being written.'],
  ],
};

export const MEMORIES = [
  { id: 'mem1', title: 'The Wooden Birds', text: 'Lyra carves two birds from one branch. "One for you, one for me. If they are ever apart, they will be angry." Father laughs. You had forgotten that he could.' },
  { id: 'mem2', title: 'First Lesson', text: '"Again," says Father. You fall again. He does not help you up. He sits down in the mud next to you. "There. Now we are both down here. Shall we get up?"' },
  { id: 'mem3', title: 'The Argument', text: 'Voices through a wall. "He is a child, Orin." "He is both, Toren. That is the whole problem." You were not supposed to hear it. You never asked.' },
  { id: 'mem4', title: 'The Crest', text: 'Father scratches the Council crest from his armor with a kitchen knife. When he sees you, he smiles too fast. "It was crooked," he says.' },
  { id: 'mem5', title: 'The Empty Bed', text: 'The night the sky broke. Lyra\'s bed is made, neatly. On the pillow there is one wooden bird. She took the other. You always thought someone had pulled her out of the house.' },
  { id: 'mem6', title: 'Market Day', text: 'The capital, years ago. Lyra trades her shoes for a sparrow in a cage, and opens the cage on the spot. Father has to carry her home. "Worth it," she says into his collar.' },
  { id: 'mem7', title: 'The Crossed-Out Line', text: 'Father teaches you to read from a Council book. At one sentence he stops, takes the pen, and crosses it out. "This one is wrong," he says. "I should know. I wrote it."' },
  { id: 'mem8', title: 'Toren\'s Hands', text: 'Toren is drinking alone in the smithy. Two stone fingers, big as barrels, lie on the bench. "They want them to close," he tells the fire. "Why would a guard need to close his hand?"' },
  { id: 'mem9', title: 'Half a Loaf', text: 'Your first week as cadets. Seren breaks her bread in two and puts one half in her pocket. "For my brother," she says, before you can ask. You give her half of yours. Neither of you mentions it again.' },
  { id: 'mem10', title: 'The Sixth Seal', text: 'You are small, and you can not sleep. Father holds his seal over the warm wax. His hand shakes. "Some doors," he says, without turning around, "can only be held shut from the inside."' },
];

export const TIPS = [
  'Stone Sentinels laugh at quick cuts. One heavy attack or one parry breaks their skin.', 'Hold Jump while you fall to glide. Hot air lifts you even higher.', 'An Oathbinder protects others, never itself. Go for the staff.', 'The Stone Guardian can not hurt what stands behind it for long. It can not protect it, either.', 'A piston does not care who stands under it. Use that.',
  'Dash at the very last moment to trigger Time Echo.', 'A heavy attack on a staggered enemy heals you. That is Soul Link.', 'In Shadow, a plunge attack becomes a Dark Nova.', 'When the assassin fades away, turn around.',
  'Yellow flash: block or parry. Red flash: dash.', 'Press Block just before a hit lands to parry it.', 'Hitting from behind always gets past a shield.',
  'The same button again and again teaches enemies to counter you.', 'In Shadow you see platforms that Light hides.', 'Heavy attacks break shields and balance.',
];
