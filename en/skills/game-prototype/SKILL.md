---
name: game-prototype
description: Turn a brief into a first playable 2D or 3D scene. Use to prototype controls, decisions, outcomes and retries before expanding content.
---

# First playable loop

- Describe the player action, choice and consequence in one sentence. Pick a device and target round length. In an existing project, locate the entry point, starting scene and test commands.
- Build a correctly scaled blockout. Implement input, movement, camera and goal detection first. Check the view from player height in 3D or playfield scaling across screen sizes in 2D.
- Separate start, play, pause and result states. Decide what resets and what persists. In relaxed exploration, provide a safe return instead of forcing a loss.
- Teach a move safely, ask for it again without hints, then vary one condition. Make feedback readable with sound muted. Allow another attempt.
- Complete the loop twice. Interrupt a run and resume. Fix control failures before adding more world detail. Deliver the runnable project, controls and actual test outcomes.

Example. A robot crosses a factory. Teach jumping over a shallow gap, present two routes, then open the gate. Check both routes, recovery from a fall and a restart without leftover temporary points.
