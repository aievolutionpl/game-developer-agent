---
name: game-prototype
description: Turn a brief into a first playable 2D or 3D scene. Use when someone wants to make a game, start a game project or try out rules, controls or a round goal, even if they never say prototype.
---

# First playable loop

- Describe the player action, choice and consequence in one sentence. Pick a device and target round length. In an existing project, locate the entry point, starting scene and test commands.
- Build a correctly scaled blockout. Implement input, movement, camera and goal detection first. Check the view from player height in 3D or playfield scaling across screen sizes in 2D.
- Separate start, play, pause and result states. Decide what resets and what persists. In relaxed exploration, provide a safe return instead of forcing a loss.
- Teach a move safely, ask for it again without hints, then vary one condition. Make feedback readable with sound muted. Allow another attempt.
- Complete the loop twice. Interrupt a run and resume. Fix control failures before adding more world detail. Deliver the runnable project, controls and actual test outcomes.

Example. A robot crosses a factory. Teach jumping over a shallow gap, present two routes, then open the gate. Check both routes, recovery from a fall and a restart without leftover temporary points.

## First slice by genre

| Genre | Build first | The player decides | Leave for later |
|---|---|---|---|
| Platformer | two platforms, a gap, a goal | the safe way or the fast way | enemies, a shop, a second world |
| Action | one enemy and a wall | attack, dodge or defend | skill trees |
| Puzzle | one layout and undo | which change comes first | a level editor |
| Strategy | one currency and three turns | spend now or wait | diplomacy, a world map |
| Racing | one corner and a timer | brake or take the risk | a garage, online play |
| Exploration | one goal visible from afar | which way to go | inventory, a quest log |

In a browser game start with the fixed step and the jump from [game-mechanics](https://github.com/aievolutionpl/game-developer-agent/tree/main/en/skills/game-mechanics). Those two are the hardest to add later.

Stop after the first complete run and show it. Expanding before a person has tried it locks in mistakes nobody has noticed yet.
