---
name: game-npc-ai
description: Design and debug perception, patrol, combat, search and navigation of non-player characters.
---
# NPC AI

1. Separate sensing, memory, decisions and movement. Record suspicion with source, time and position. Update targets only from available stimuli.

2. Specify state, guard condition, successor, entry effect and interrupt. A patrol chases on detection, searches the last sighting on loss and returns on timeout. Death interrupts all states and releases reservations.

3. Bound retries for unreachable targets and pick a safe fallback. Log time, previous state, reason and target on transition. Budget queries per frame using group measurements.

4. Compare open corridor, wall, sound without sight and mid-chase reload. Return transitions, divergence log and cost for one NPC and a crowd. Leave unmeasured costs unknown.

## Choose one catalogue by symptom

- [NPC decisions](references/behavior.md)
