# Six worlds to start from

Six original game ideas. The illustrations are AI generated concept art. They show a direction, not a finished game. Each world has one decision, the smallest first scene and a test that tells you whether the idea works. Pick one, copy the prompt and start with simple shapes.

## Clockwork Tide

![Clockwork Tide. A duel with a bronze colossus where defence is the best attack.](../docs/images/world-duel.webp)

A duel with a bronze colossus where defence is the best attack.

- **The decision.** Parry at the last moment and earn an opening, or block safely and lose ground?
- **First scene.** One colossus on a square courtyard. Three swings, each with its own silhouette. A parry opens it for 1.5 seconds.
- **Idea test.** Guard 109 ms before contact parries, 110 ms before contact only blocks.
- **From the kit.** `resolveContact`, `createAttack`, `createHitStop`. More in [Combat](skills/game-experience/references/combat.md).

```text
Use game-prototype. Build the first scene of a game called "Clockwork Tide".
Idea: A duel with a bronze colossus where defence is the best attack.
The player's decision: Parry at the last moment and earn an opening, or block safely and lose ground?
Scene: One colossus on a square courtyard. Three swings, each with its own silhouette. A parry opens it for 1.5 seconds.
Use simple shapes and the ready rules from game-mechanics.
Stop when this test passes: Guard 109 ms before contact parries, 110 ms before contact only blocks.
```

## The Sleeping Engine

![The Sleeping Engine. A journey through a valley where you see the goal in the first minute and have to invent the way.](../docs/images/world-explore.webp)

A journey through a valley where you see the goal in the first minute and have to invent the way.

- **The decision.** Take the ridge and see more, or follow the river and spare your animal?
- **First scene.** One hill, two trails and the machine visible from both. No enemies, counters or map.
- **Idea test.** A new player points at the goal within 30 seconds, without a marker on screen.
- **From the kit.** `createLookAhead`, `damp`, `createSave`. More in [Mechanics](skills/game-experience/references/mechanics.md).

```text
Use game-prototype. Build the first scene of a game called "The Sleeping Engine".
Idea: A journey through a valley where you see the goal in the first minute and have to invent the way.
The player's decision: Take the ridge and see more, or follow the river and spare your animal?
Scene: One hill, two trails and the machine visible from both. No enemies, counters or map.
Use simple shapes and the ready rules from game-mechanics.
Stop when this test passes: A new player points at the goal within 30 seconds, without a marker on screen.
```

## Wet Line

![Wet Line. Night rallies where the fastest line is also the most slippery.](../docs/images/world-race.webp)

Night rallies where the fastest line is also the most slippery.

- **The decision.** Cut the corner through a puddle and gain half a second, or go wide and keep your grip?
- **First scene.** One hairpin, one puddle and the ghost of your last run. Garage and online play come later.
- **Idea test.** The same recorded inputs give the same lap time at 30, 60 and 144 FPS.
- **From the kit.** `createLoop`, `createGhost`, `timingGrade`. More in [Game feel](skills/game-experience/references/game-feel.md).

```text
Use game-prototype. Build the first scene of a game called "Wet Line".
Idea: Night rallies where the fastest line is also the most slippery.
The player's decision: Cut the corner through a puddle and gain half a second, or go wide and keep your grip?
Scene: One hairpin, one puddle and the ghost of your last run. Garage and online play come later.
Use simple shapes and the ready rules from game-mechanics.
Stop when this test passes: The same recorded inputs give the same lap time at 30, 60 and 144 FPS.
```

## Broken Spine

![Broken Spine. A walk across a wrecked station where sunlight is both fuel and danger.](../docs/images/world-station.webp)

A walk across a wrecked station where sunlight is both fuel and danger.

- **The decision.** Charge the suit in full sun, or stay in shadow and burn oxygen?
- **First scene.** Twenty metres of hull, one line between light and shadow, one airlock at the end.
- **Idea test.** A fast piece of debris never passes through a thin hull plate.
- **From the kit.** `createBank`, `sweep`, `createSave`. More in [3D realism](skills/game-experience/references/realism-3d.md).

```text
Use game-prototype. Build the first scene of a game called "Broken Spine".
Idea: A walk across a wrecked station where sunlight is both fuel and danger.
The player's decision: Charge the suit in full sun, or stay in shadow and burn oxygen?
Scene: Twenty metres of hull, one line between light and shadow, one airlock at the end.
Use simple shapes and the ready rules from game-mechanics.
Stop when this test passes: A fast piece of debris never passes through a thin hull plate.
```

## Snow Remembers

![Snow Remembers. A stealth game where your own footprints give you away, not the guards.](../docs/images/world-stealth.webp)

A stealth game where your own footprints give you away, not the guards.

- **The decision.** Run straight through fresh snow, or take the long way over ice that leaves no tracks?
- **First scene.** One alley, one walking lamp and two kinds of ground. The light always moves the same way.
- **Idea test.** After being caught, the player can say which track gave them away.
- **From the kit.** `createTokens`, `createRng`, `createBuffer`. More in [Mechanics](skills/game-experience/references/mechanics.md).

```text
Use game-prototype. Build the first scene of a game called "Snow Remembers".
Idea: A stealth game where your own footprints give you away, not the guards.
The player's decision: Run straight through fresh snow, or take the long way over ice that leaves no tracks?
Scene: One alley, one walking lamp and two kinds of ground. The light always moves the same way.
Use simple shapes and the ready rules from game-mechanics.
Stop when this test passes: After being caught, the player can say which track gave them away.
```

## Shellhaven

![Shellhaven. You build a city on the back of a turtle that chooses where to swim.](../docs/images/world-strategy.webp)

You build a city on the back of a turtle that chooses where to swim.

- **The decision.** Add a mill to feed your people, or keep the garden that makes the turtle avoid storms?
- **First scene.** Nine tiles, two buildings, three turns and one storm announced in advance.
- **Idea test.** Saving and loading mid turn gives an identical city.
- **From the kit.** `createRng`, `createPity`, `createSave`. More in [Progression](skills/game-experience/references/progression.md).

```text
Use game-prototype. Build the first scene of a game called "Shellhaven".
Idea: You build a city on the back of a turtle that chooses where to swim.
The player's decision: Add a mill to feed your people, or keep the garden that makes the turtle avoid storms?
Scene: Nine tiles, two buildings, three turns and one storm announced in advance.
Use simple shapes and the ready rules from game-mechanics.
Stop when this test passes: Saving and loading mid turn gives an identical city.
```
