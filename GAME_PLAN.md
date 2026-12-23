# SHADOW SWITCH – Full Game Plan

> **Your greatest enemy is the darkness you carry within.**
>
> 2D side-scrolling dark fantasy Action RPG. প্রথমে browser (PC, tablet, mobile), পরে mobile app, তারপর multiplayer।

---

## 1. মূল সিদ্ধান্ত

| বিষয় | সিদ্ধান্ত | কেন |
| --- | --- | --- |
| Engine | Phaser 3 + Vite, JavaScript | তোমার concept অনুযায়ী। Browser-এ হালকা, পরে app বানানো সহজ |
| প্রথম লক্ষ্য | Chapter 1 = ৫টি mission + Hollow Beast boss | ৩০টা দুর্বল mission-এর চেয়ে ৫টা ভালো mission জরুরি |
| Character art | Code দিয়ে আঁকা, হাড়ের (bone) মতো জোড়া দেওয়া অংশ | Armor বদলালে Kael-এর শরীরেও সত্যি সত্যি বদলায়। আলাদা sprite sheet লাগে না |
| Menu, HUD | HTML/CSS | Phone, tab, PC সবখানে পরিষ্কার লেখা ও বোতাম |
| Save | LocalStorage | Login বা server লাগে না |
| Multiplayer | এখন না, Phase 6-এ | আগে single-player অসাধারণ হতে হবে |

### Signature mechanic: "Shadow Switch"

গেমের নামটাই যেন gameplay হয়, তাই এটি যোগ করা হয়েছে। এক বোতামে Kael **Light** থেকে **Shadow** অবস্থায় যায়।

- **Light:** stamina দ্রুত ফেরে, parry করলে বেশি লাভ।
- **Shadow:** damage বেশি, লুকানো shadow platform দেখা যায় ও পা রাখা যায়, কিন্তু Shadow Energy খরচ হতে থাকে।

এটি puzzle নয়। এটি combat ও secret খোঁজার অস্ত্র।

---

## 2. Story – পাঁচ Chapter, পাঁচ রহস্য

| Chapter | জায়গা | Boss | যে রহস্যের উত্তর মেলে |
| --- | --- | --- | --- |
| 1. Ashes of Elarion | পোড়া গ্রাম, বন, aqueduct, পুরনো gate | **Hollow Beast** | Lyra কেন Shadow Realm-এ গেল? তাকে কেউ নেয়নি, সে নিজেই গিয়েছিল |
| 2. The Stone Oath | রাজধানীর ধ্বংসাবশেষ, council hall | **Stone Guardian** | রাজ্যের পতনের জন্য কে দায়ী? Council, এবং তারা একা নয় **(তৈরি হয়েছে: mission 6–10)** |
| 3. The Broken Brother | তুষার দুর্গ, Guardian academy | **Fallen Knight** (Aldric, Kael-এর গুরু) | Kael-এর Shadow Power কোথা থেকে এলো? |
| 4. The Loom of Night | Shadow Realm | **Void Weaver** | বাবা কি সত্যিই মারা গেছেন? (Twist 1 ও 2) |
| 5. Eclipse | ভাঙা আকাশ, throne | **Eclipse King** | Eclipse King কেন Kael-কে বাঁচিয়ে রাখে? (Twist 3) |

### চরিত্র

- **Kael** – ভাঙা, অনভিজ্ঞ, নিজের শক্তিকে ভয় পায়।
- **Lyra** – ছোট বোন। শুধু উদ্ধারের অপেক্ষায় নেই, Shadow Realm থেকে নিজেই পথ দেখায় ও লুকিয়ে কিছু করছে।
- **Seren** – বন্ধু, Guardian cadet। Council-এর কাছে তার একটি গোপন ঋণ আছে (Chapter 2-3 এর বিশ্বাসঘাতকতা)।
- **Toren** – কামার। বাবার পুরনো সঙ্গী, সব সত্য জানে কিন্তু বলে না।
- **Orin (বাবা)** – শেষ Guardian। Memory-তে ধীরে ধীরে চেনা যায়।
- **The Voice / Eclipse King** – Kael-এর Shadow Self।

### Endings (Chapter 5)

1. **Destroy the Shadow** – Kael জেতে, কিন্তু নিজের একটি অংশ হারায়।
2. **Sacrifice** – Kael Shadow Realm-এ থেকে যায়।
3. **Reunite (True Ending)** – সব Memory Shard ও optional objective লাগবে। বাবার শেষ message এখানে।

---

## 3. Combat

- Light combo, Heavy attack, Air attack, Dash (অল্প সময় damage লাগে না), Block, Parry, Counter।
- **হলুদ ঝলক** = block/parry করা যায়। **লাল ঝলক** = block হবে না, dash করতে হবে।
- একই বোতাম বারবার চাপলে enemy শিখে যায়: block, dodge বা counter করে।
- একসাথে কতজন আক্রমণ করবে তা difficulty ঠিক করে, তাই ভিড়েও unfair লাগে না।

| Enemy | আচরণ | প্রথম দেখা |
| --- | --- | --- |
| Shadow Soldier | Sword combo | Mission 1 |
| Night Hunter | দ্রুত dodge, লাফিয়ে আঘাত | Mission 2 |
| Dark Archer | দূর থেকে তীর, কাছে গেলে পিছায় | Mission 3 |
| Shadow Knight | Shield, counter | Mission 4 |
| Elite Guardian | লম্বা combo, defensive | Mission 4 (mini-boss) |
| Blood Beast | Charge, ভারী damage | Mission 5 |
| Void Assassin | Teleport | Chapter 2 |

**Difficulty:** শুধু health বাড়ে না। Enemy-র সংখ্যা, telegraph-এর সময়, একসাথে আক্রমণ, block/dodge-এর বুদ্ধি আর potion বদলায়।

---

## 4. Progression

- Level 1–30। প্রতি level-এ ৩ attribute point ও ১ skill point।
- ৭টি attribute। বেশি point দিলে লাভ ধীরে ধীরে কমে, তাই stat লাগামছাড়া হয় না।
- ৪ branch × ৫ skill = ২০টি skill।
- ৭টি equipment slot, ৪টি armor set, ৫টি sword, ৬টি rarity।
- Blacksmith: upgrade, rarity বাড়ানো, forge, potion, material, appearance বদল।

| Level | ধাপ | কী পাওয়া যায় |
| --- | --- | --- |
| 1–5 | The Beginner | Guardian set, Iron Blade, Shadow Dash |
| 6–10 | The Warrior | Shadow Hunter set, Shadow Fang, Clone, Shadow Form |
| 11–15 | The Hunter | Advanced combo, শক্ত enemy |
| 16–20 | The Knight | Eclipse Knight set, Eclipse Blade |
| 21–25 | The Shadow Master | Void Reaper set ও sword |
| 26–30 | The Eclipse Guardian | Mythic gear, final battle |

Shadow Hunter set ও Shadow Clone তোমার তালিকার চেয়ে আগে দেওয়া হয়েছে, যাতে প্রথম chapter-এই player নতুন শক্তির স্বাদ পায়।

---

## 5. Code structure

```
src/
  data/       enemies, bosses, equipment, skills, missions, story (নতুন content এখানে যোগ হবে)
  systems/    CharacterProgression, Equipment, ArmorUpgrade, Weapon, SkillTree,
              EnemyAI, BossPhase, AnimationController, Loot, Inventory, Save, Input, Audio
  entities/   Fighter, Player, Enemy, Boss
  art/        poster থেকে কাটা character (atlas), beast ও background আঁকার code
  scenes/     Title/Camp, Story, Game
  ui/         HUD, touch controls, সব menu
tools/        automatic play-test
```

**Multiplayer-এর প্রস্তুতি:** Kael সরাসরি keyboard পড়ে না, একটি `intent` object পড়ে (move, attack, dash…)। পরে network থেকে আসা `intent` দিয়ে দ্বিতীয় player চালানো যাবে। Game-এর হিসাব (`simulate`) আর ছবি আঁকাও আলাদা।

---

## 6. Roadmap

| Phase | কাজ | শেষ হয়েছে কীভাবে বুঝব |
| --- | --- | --- |
| **1. Chapter 1** | ৫ mission, ৭ enemy (Void Assassin সহ), Hollow Beast, chapter ending, পুরো progression, touch ও gamepad | শুরু থেকে boss পর্যন্ত খেলা যায় |
| **2. Feedback ও polish** | আসল phone-এ ৫–১০ জনকে খেলানো, balance, sound, art উন্নতি | Player নিজে থেকে পরের mission খেলতে চায় |
| **3. Chapter 2–3** | ১০–১২ mission, Stone Guardian, Fallen Knight | Level 20 পর্যন্ত content |
| **4. Chapter 4–5** | Void Weaver, ৪ stage-এর Eclipse King, ৩টি ending | পুরো গল্প শেষ করা যায় |
| **5. Mobile app** | Capacitor দিয়ে একই code Android/iOS app | Play Store test build |
| **6. Multiplayer** | আগে ২ জনের co-op arena, পরে PvP। Server ও account লাগবে | দুই phone-এ একসাথে খেলা যায় |
