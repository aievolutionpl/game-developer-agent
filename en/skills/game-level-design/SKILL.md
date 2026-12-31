---
name: game-level-design
description: Design layouts, exploration routes, shortcuts and vehicle paths. Diagnose navigation confusion, dead ends and unreachable goals.
---
# Level Design

1. Measure speed, turn radius, jump and camera reach. Flag unknown dimensions as estimates. Map entrances, decisions and exits. Label edges with direction and requirements.

2. Traverse the graph with inventory state. Fix keys behind their own locks and stranded drops. Provide a bypass or reset. Compare safe and risky route costs.

3. For implementation block out geometry at player scale. Show payoff and risk at the fork. Test reverse entry, slowest movement and fastest traversal.

4. Return the graph, route times, hesitation points and reload trial. Separate automated reachability from newcomer orientation. Defer decoration until traversal works.

## Choose one catalogue by symptom

- [Open worlds](references/world.md)
- [Level layout](references/layout.md)
- [Vehicles](references/vehicles.md)
