<div align="center">

[Polski](README.md)　 /　 **English**

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/banner.webp">
  <img src="docs/images/hero.webp" alt="Game Developer Agent. A robot leaps across a gap towards an open gate." width="100%">
</picture>

### From “I have a game idea” to something you want to play again

A beautiful trailer cannot save a jump that does not work. This kit teaches your AI agent what players feel in their fingers: when to forgive a mistake, how to land a hit and why they want one more try.

**300 techniques**　·　**11 skills**　·　**tested mechanics code**　·　**a playable level**　·　**6 worlds to start from**

[**Install**](#install)　 ·　 [**Play the demo**](#play-the-demo)　 ·　 [**Six worlds**](#what-will-you-make)　 ·　 [**Pick a skill**](#which-skill)　 ·　 [**Chat version**](portable/game-experience.en.md)

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/world-duel.webp">
  <img src="docs/images/worlds.webp" alt="Six worlds: a duel with a colossus, a valley with a sleeping machine, a night rally, a wrecked station, a snowbound harbour and a city on a turtle." width="100%">
</picture>

<sub>AI concept art. Six worlds with a brief and a prompt are waiting <a href="#what-will-you-make">below</a>.</sub>

</div>

## Same button, two outcomes

What separates a great game from a pretty one lasts a tenth of a second. In every pair both games receive identical inputs. One rule differs.

<table>
<tr>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/images/lab-coyote-still.webp"><img src="docs/images/lab-coyote.webp" alt="Without the rule the robot falls, with it the robot clears the gap."></picture>

**Coyote time.** The player pressed 75 ms past the ledge. A good game forgives that.
</td>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/images/lab-buffer-still.webp"><img src="docs/images/lab-buffer.webp" alt="Without the rule the second jump is lost, with it the robot bounces off the pillar."></picture>

**Jump buffer.** A press just before landing works on landing.
</td>
</tr>
<tr>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/images/lab-variable-still.webp"><img src="docs/images/lab-variable.webp" alt="Without the rule a short jump goes too far, with it the robot lands on the middle platform."></picture>

**Variable height.** A tap gives a low hop, a hold gives a full jump.
</td>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/images/lab-dedupe-still.webp"><img src="docs/images/lab-dedupe.webp" alt="Without the rule one swing deals damage many times, with it exactly once."></picture>

**One swing, one hit.** Without the rule a swing counts on every tick of the game.
</td>
</tr>
</table>

These clips are recorded automatically from the [working demo](demo/index.html). A test makes sure every game marked OFF fails and every game marked ON passes.

## One mission, five new skills

> Use Game Director to design a night harbour escape. Cut across a lit pier or sneak around a warehouse. The guard should lose sight behind a wall. Explain how to test both routes without a minimap.

**Level Design** frames the exit. **NPC AI** checks guard perception. **Art Direction** separates goal lighting from decoration. **AutoPlay** runs prepared tests. This is a sample brief. The runnable examples below cover the Factory and gate.

[Integrations and requirements](en/skills/game-autoplay/SKILL.md) · [Game Director](en/skills/game-director/SKILL.md)

| Web · Node 22+ · Chromium | Godot 4 · headless | Unity · Test Framework | Unreal · Automation |
|---|---|---|---|
| Demo and screenshots | Gate test | Project tests, XML fixture verified | Project tests, JSON fixture verified |

```bash
python3 en/skills/game-autoplay/scripts/run.py web . --page demo/ --plan demo/plan.json --out playtest/factory
python3 en/skills/game-autoplay/scripts/run.py godot examples/godot --out playtest/gate
```

## Install

**Claude Code**, one command in the conversation. You get all 11 skills.

```text
/plugin install game-developer --marketplace aievolutionpl/game-developer-agent
```

Then call a skill by name and describe the task, for example `/game-developer:game-mechanics fix my jump`. The agent can also pick one on its own, but it often answers simple questions from memory.

<details>
<summary><strong>Codex, GitHub Copilot and other agents</strong></summary>

Clone the repository into the folder that contains your game. Replace `my-game` with your game's folder name. You need Python 3.10 or newer, on Windows type `py -3` instead of `python3`.

```bash
git clone https://github.com/aievolutionpl/game-developer-agent.git
cd game-developer-agent
```

| Agent | Command |
|---|---|
| Codex | `python3 tools/portable.py game-mechanics ../my-game/.agents/skills --lang en --folder` |
| GitHub Copilot | `python3 tools/portable.py game-mechanics ../my-game/.github/skills --lang en --folder` |
| Claude Code without the plugin | `python3 tools/portable.py game-mechanics ../my-game/.claude/skills --lang en --folder` |

To add another skill, replace `game-mechanics` with a name from the table below. The exporter never overwrites existing files.

</details>

<details>
<summary><strong>Any chat, without file access</strong></summary>

Attach one file to the conversation.

- [Game Experience](portable/game-experience.en.md) for ideas and diagnosis.
- [Game Mechanics](portable/game-mechanics.en.md) for code. The code is inside.

</details>

**Check that it works.** Paste this task into your game project.

```text
My jump sometimes fails right at a ledge and just before landing.
Find the cause, write a test that fails now, and fix one thing.
Show the result at 30, 60 and 144 FPS.
```

A good answer separates those two cases and shows that one press never gives two jumps.

## Which skill?

| You say | Skill | You get |
|---|---|---|
| “Plan the first playable mission” | [game-director](en/skills/game-director/SKILL.md) | Milestones, dependencies and acceptance checks |
| “Players cannot find their way back” | [game-level-design](en/skills/game-level-design/SKILL.md) | Route plan and traversal test |
| “The guard sees me through walls” | [game-npc-ai](en/skills/game-npc-ai/SKILL.md) | States, reactions and edge cases |
| “Neon signs hide the exit” | [game-art-direction](en/skills/game-art-direction/SKILL.md) | Palette, reference frames and accessibility |
| “Repeat the test and save evidence” | [game-autoplay](en/skills/game-autoplay/SKILL.md) | Test execution and JSON report |
| “I have a game idea, where do I start?” | [game-prototype](en/skills/game-prototype/SKILL.md) | one playable scene with a decision and a retry |
| “The game works but it is boring” | [game-experience](en/skills/game-experience/SKILL.md) | a diagnosis, three ideas and a test that could rule them out |
| “Write a proper jump, attack or combo” | [game-mechanics](en/skills/game-mechanics/SKILL.md) | proven code with timing boundaries settled |
| “My game looks like a pile of grey boxes” | [game-assets-3d](en/skills/game-assets-3d/SKILL.md) | free models and textures, your own props from Blender, realistic light |
| “It stutters when I enter the city” | [game-performance](en/skills/game-performance/SKILL.md) | a measurement and the most expensive part of the frame |
| “Play it and fix what does not work” | [game-playtest](en/skills/game-playtest/SKILL.md) | a build, play, fix loop with screenshots and a report |

Building your own agent? Point it at [AGENTS.en.md](AGENTS.en.md). It covers skill choice, permissions and when work counts as done.

## Realistic models without buying assets

<img src="docs/images/realism.webp" alt="The same workshop twice. Grey shapes on the left, crates, barrels and a shelf with materials, light and shadow on the right." width="100%">

One scene in a browser, bare shapes on the left, what the skill adds on the right. The barrels, shelf, toolbox, lamp, wall and floor are free models and textures from [Poly Haven](https://polyhaven.com) that the agent finds and downloads by itself. The orange crate was built in Blender by [a short recipe](en/skills/game-assets-3d/assets/reactor-crate.py).

- **Downloads legally.** CC0 only. Author and source go into a credits file.
- **Measures every model.** The shelf in this picture was 21 metres tall in its file. The tool noticed and gave the right scale.
- **Builds what does not exist.** Paint chips on edges, dirt gathers in corners, and everything fits into one light material.
- **Looks at the result.** The agent sees its model from six views and improves it until it fits the rest.

<img src="docs/images/model-sheet.webp" alt="Six views of the same crate. Front, back, top, close up, from game distance and the bare shape without textures." width="100%">

Downloading needs Node 22, and building models needs the free [Blender](https://www.blender.org/download/).

## How the agent works

<img src="docs/images/workflow-en.svg" alt="Reproduce the problem, write a failing test, change one thing and show proof. A failed attempt returns to the change." width="100%">

The agent does not stop when the code runs. It opens the game, presses buttons, looks at screenshots, fixes the worst thing and plays again.

The test comes before the fix and has to fail first. After two failed attempts the agent stops and says what it ruled out instead of guessing on.

## Play the demo

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/play-still.webp">
  <img src="docs/images/play.webp" alt="The robot collects cells under a press, parries a drone, starts the generators and runs into the gate." width="100%">
</picture>

Factory is a short level built from the same rules your agent receives. The low road is safe, the high road holds three cells. You can switch any rule off while playing and feel the difference at once.

```bash
python3 -m http.server 8000
```

Run it in the repository folder and open `http://localhost:8000/demo/`. Nothing to install or build.

## What will you make?

Six original worlds, each built around one hard decision. Click a picture for the first scene, a test of the idea and a prompt for your agent.

<table>
<tr>
<td width="50%" valign="top">
<a href="en/worlds.md#clockwork-tide"><img src="docs/images/world-duel.webp" alt="Clockwork Tide. A duel with a bronze colossus where defence is the best attack."></a>

**Clockwork Tide.** A duel with a bronze colossus where defence is the best attack.

*Parry at the last moment and earn an opening, or block safely and lose ground?*
</td>
<td width="50%" valign="top">
<a href="en/worlds.md#the-sleeping-engine"><img src="docs/images/world-explore.webp" alt="The Sleeping Engine. A journey through a valley where you see the goal in the first minute and have to invent the way."></a>

**The Sleeping Engine.** A journey through a valley where you see the goal in the first minute and have to invent the way.

*Take the ridge and see more, or follow the river and spare your animal?*
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="en/worlds.md#wet-line"><img src="docs/images/world-race.webp" alt="Wet Line. Night rallies where the fastest line is also the most slippery."></a>

**Wet Line.** Night rallies where the fastest line is also the most slippery.

*Cut the corner through a puddle and gain half a second, or go wide and keep your grip?*
</td>
<td width="50%" valign="top">
<a href="en/worlds.md#broken-spine"><img src="docs/images/world-station.webp" alt="Broken Spine. A walk across a wrecked station where sunlight is both fuel and danger."></a>

**Broken Spine.** A walk across a wrecked station where sunlight is both fuel and danger.

*Charge the suit in full sun, or stay in shadow and burn oxygen?*
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="en/worlds.md#snow-remembers"><img src="docs/images/world-stealth.webp" alt="Snow Remembers. A stealth game where your own footprints give you away, not the guards."></a>

**Snow Remembers.** A stealth game where your own footprints give you away, not the guards.

*Run straight through fresh snow, or take the long way over ice that leaves no tracks?*
</td>
<td width="50%" valign="top">
<a href="en/worlds.md#shellhaven"><img src="docs/images/world-strategy.webp" alt="Shellhaven. You build a city on the back of a turtle that chooses where to swim."></a>

**Shellhaven.** You build a city on the back of a turtle that chooses where to swim.

*Add a mill to feed your people, or keep the garden that makes the turtle avoid storms?*
</td>
</tr>
</table>

*AI generated concept art. It shows a direction, not finished games. Real gameplay from this repository is in the recordings above.*

## What is in the mechanics kit

One JavaScript file without dependencies, [kit.mjs](en/skills/game-mechanics/scripts/kit.mjs).

| Movement | Combat | Score | Picture | Memory |
|---|---|---|---|---|
| coyote time and jump buffer | attack phases | chain multiplier | camera look ahead | saves with migration |
| variable height | parry and block | points at risk and secured | shake with an off switch | ghost of your best run |
| fast object detection | enemy attack queue | timing grade | hit stop | seeded random numbers |
| fixed simulation step | command buffer | guaranteed reward | smoothing free of FPS | input replay |

```js
const jump = createJump({ coyoteMs: 100, bufferMs: 100 });

// on every simulation tick
const r = jump.step({ now, grounded, pressed, held });
if (r.jump) player.vy = -JUMP_SPEED;
if (r.cut && player.vy < 0) player.vy *= jump.cutFactor;
```

[12 recipes with traps](en/skills/game-mechanics/references/recipes.md) · [Ports for Godot, Unity, Phaser and Three.js](en/skills/game-mechanics/references/engines.md)

> [!NOTE]
> The kit and the demo have automated tests. The C# class for Unity is compiled and checked outside the engine. The Godot code and the engine wiring have not been run yet, and the status next to each port says so.

## Technique library · 300 techniques plus 8 separate workflows

| Guide | Helps when you want to |
|---|---|
| [20 mechanics](en/skills/game-experience/references/mechanics.md) | give the player a better decision |
| [20 game feel techniques](en/skills/game-experience/references/game-feel.md) | improve controls and camera |
| [20 combat rules](en/skills/game-experience/references/combat.md) | make a fight readable |
| [20 progression patterns](en/skills/game-experience/references/progression.md) | bring players back without pressure |
| [20 techniques for 3D realism](en/skills/game-experience/references/realism-3d.md) | improve light, materials and scale |
| [20 · Economy](en/skills/game-director/references/economy.md) | Game Director |
| [20 · Quests and narrative](en/skills/game-director/references/quests.md) | Game Director |
| [20 · Open worlds](en/skills/game-level-design/references/world.md) | Level Design |
| [20 · Level layout](en/skills/game-level-design/references/layout.md) | Level Design |
| [20 · Vehicles](en/skills/game-level-design/references/vehicles.md) | Level Design |
| [20 · NPC decisions](en/skills/game-npc-ai/references/behavior.md) | NPC AI |
| [20 · Camera](en/skills/game-art-direction/references/camera.md) | Art Direction |
| [20 · Effects and lighting](en/skills/game-art-direction/references/lighting.md) | Art Direction |
| [20 · Sound](en/skills/game-art-direction/references/audio.md) | Art Direction |
| [20 · Interface and accessibility](en/skills/game-art-direction/references/access.md) | Art Direction |
| [8 workflows](en/skills/game-experience/references/iteration.md) | go from a sketch to a demo |

<details>
<summary><strong>Copy a brief for your game</strong></summary>

```text
Game and platform:
Engine, version and project directory:
What the player does in the first minute:
What goes wrong and how to reproduce it:
What must stay unchanged:
Mode: design / audit / implementation
How we will know it is good:
```

</details>

<details>
<summary><strong>Compare frame times of two builds</strong></summary>

Export frame times from your profiler to two CSV files with the header `run,frame_ms` and matching run names.

```bash
python3 tools/frames.py examples/before.csv examples/after.csv
```

You get the median, P95 and worst frame for every run. P95 is the time that covers 95% of frames. The files in `examples` are synthetic and only show how the tool works.

</details>

<details>
<summary><strong>Run the repository tests</strong></summary>

```bash
node --test
python3 tools/check.py
python3 -m unittest discover -s tests
```

`python3 tools/capture.py` records the animations again. It needs the playwright and Pillow packages.

</details>

---

Free under the [MIT license](LICENSE). Use it, change it and sell your games, just keep the copyright notice in copies of this code.

[Six worlds](en/worlds.md) · [Example level design](en/factory.md) · [Evaluation scenarios](en/evals.md) · [Contributing](en/contributing.md) · [Polski](README.md)
