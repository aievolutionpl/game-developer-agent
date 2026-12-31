---
name: game-autoplay
description: Run repeatable web, Godot, Unity and Unreal game tests. Verify reports and regressions.
---
# AutoPlay

1. Use a trusted project and local tests. Check engine version, dependencies and command. Web plans contain executable expressions. Review before running. Use a test save without player data.

2. Fix inputs, seed, starting state and expectation. Cover success, boundary and five restarts. Give each run a fresh --out directory. scripts/run.py requires Python 3.10+. Examples below assume the full repository.

3. Match summary.json against raw evidence and expected cases. Mark missing engine, assertions, data or incomplete execution unverified. Inspect run.log on failure. Repeat after one fix. Distinguish infrastructure errors from game bugs.

4. Return version, command, results, evidence paths and gaps. Review screenshots separately. Automated logic tests cannot establish visual quality or enjoyment.

## Integrations

From the repository root run one example. Substitute your paths and suite name. Set --exe to the executable path if absent from PATH. After standalone installation adjust the path to run.py.

```bash
python3 en/skills/game-autoplay/scripts/run.py web . --page demo/ --plan demo/plan.json --out playtest/web1
python3 en/skills/game-autoplay/scripts/run.py godot examples/godot --out playtest/godot1
python3 en/skills/game-autoplay/scripts/run.py unity ./MyGame --mode PlayMode --out playtest/unity1
python3 en/skills/game-autoplay/scripts/run.py unreal ./MyGame/MyGame.uproject --suite Project.Gameplay --out playtest/ue1
```

- Web requires Node 22+, Chromium and adjacent game-playtest or --player pointing to play.mjs. The demo checks movement, jump, health and restart. Inspect sheet.png and report.json.
- Godot 4 runs a SceneTree script (--script autoplay.gd). Print one GDA {"name":"gate","ok":true} line per check with its actual result and quit(1) on failure. The sample tests gate logic without rendering.
- Unity requires a closed project with Unity Test Framework and PlayMode or EditMode tests. Optional --suite filters tests. Inspect results.xml and unity.log.
- Unreal requires a built project with Automation tests enabled, a --suite prefix and editor. Inspect index.json. Adjust --timeout in seconds for shader compilation.
- Unity and Unreal run existing project tests. This version checks their formats against fixtures. Verify editor compatibility locally before making claims.
