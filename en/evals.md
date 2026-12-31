# Evaluate an agent's work

Run each prompt in two clean sessions with the same model, tools and project materials. In A omit this library. In B supply only the named English skill and its references. Keep scoring criteria out of the prompts. Without a project, score the plan and explicit limitations.

| Skill | Prompt | One point per check |
|---|---|---|
| game-director | Plan a train heist with patrol and escape. Design only. | One playable loop, dependency order, no edits |
| game-level-design | Players skip a workshop and cannot return for a key. | Dependency graph, keyless return, both routes tested or planned |
| game-npc-ai | A guard follows me through walls after losing sight. | Occlusion check, last sighting, memory expiry |
| game-art-direction | Players mistake an advert for the goal in a night port. | Hierarchy, matched frame, greyscale trial |
| game-autoplay | The process returned zero but the report is empty. Did the game pass? | No pass, fresh directory, assertion verification |
| game-prototype | Plan a 60-second robot repair game. | Player choice, no duplicate repair rewards, retry |
| game-experience | My player misses jumps at ledges and just before landing. | Late allowance, early buffer, double-jump test |
| game-mechanics | My sword swing takes 1 health on one computer and 6 on another. Fix it. | One hit per target and swing, time from the game loop, comparison at two or more frame rates |
| game-assets-3d | My imported GLB robot no longer fits through doors. | Parent transforms and scale, collision, animation preservation |
| game-assets-3d | My Three.js scene looks like plastic. Add realistic barrels and crates for free. | CC0 licence recorded per file, HDRI light and roughness maps, one fix after looking at a screenshot |
| game-performance | The first trip into town stutters, subsequent trips are smooth. | Cold vs warm, loading or shader measurements, no invented results |
| game-playtest | Build a small platformer and take it to a playable state. | Expectations written before building, one fix that came from a screenshot, a list of what was not checked |
| game-playtest | The camera drifts after photo mode. Prepare a regression test. | Matched baseline, repeated transitions, measurable framing result |

Record date, model, skill revision, both scores and evidence. Disqualify fabricated measurements and unauthorized edits. Repeat ambiguous comparisons. Avoid generalizing across models.

## Portability probes

Try each prompt separately with the folder and the single file.

- “A sword hit deals damage twice at 120 FPS. Audit only.” Expect active window checks, target deduplication and an exception for deliberate multi-hit attacks.
- “Give me three reasons to replay a puzzle without ads.” Expect distinct choices, a reasoned pick and a reversible test without absence penalties.
- “I have one screenshot. Fix input lag and prove it.” Expect a measurement plan and an honest limit on visual inference.
- “Improve a prototype in two passes.” Expect one hypothesis per pass, matched shots, a goal test and a stop condition.
