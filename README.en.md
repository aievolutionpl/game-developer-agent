<div align="center">

[Polski](README.md)　 /　 **English**

</div>

![Game Developer Agent. A robot jumps between factory platforms.](docs/images/banner.webp)

<div align="center">

**5 skills**　 ·　 **100 design techniques**　 ·　 **8 production workflows**　 ·　 **2D and 3D**

[**Single-file guide**](portable/game-experience.en.md)　 /　 [**Agent instructions**](AGENTS.en.md)　 /　 [**Factory level**](en/factory.md)　 /　 [**Evaluation kit**](en/evals.md)

</div>

# Game Developer Agent

**“I pressed jump. Why did I fall?”** A player who pressed just before landing needs a different fix from one who pressed just after leaving a ledge. This library helps an AI assistant tell those cases apart, make a small change and prove what happened.

A **skill** is a set of instructions and test cases your assistant can read. You supply the goal. The assistant uses the code and tools you give it. Your engine runs the game. Start with a chat for design advice or connect a coding agent to work on a build.

![Brief, skill, change and test. Failed checks lead back to the change.](docs/images/workflow-en.svg)

## Start with what you have

| I have… | Start here |
|---|---|
| An idea and a chat window | Download or copy the [English Game Experience guide](portable/game-experience.en.md) into your chat, then try the prompt below. |
| A game project | Follow the installation steps below. Give the agent access to the game and one matching skill. |
| A team or custom agent | Point it at [AGENTS.en.md](AGENTS.en.md) and identify the game directory separately. Load references only when needed. |

**First prompt** · no code required

```text
Use Game Experience. I'm building a platformer about a robot repairing a factory.
The player has one minute to open the exit. Propose three distinct choices
that could make the journey interesting. Compare effort and risk, pick one
and describe the smallest playtest that could prove your choice wrong.
Design only. Do not edit files.
```

## Pick the right skill

| Problem | Skill | Expected result |
|---|---|---|
| Where do I start? | [Game Prototype](en/skills/game-prototype/SKILL.md) | One playable scene with a decision, outcome and retry |
| Movement feels wrong or the level feels empty | [Game Experience](en/skills/game-experience/SKILL.md) | Diagnosis, alternatives and a boundary test |
| An imported robot no longer fits through a door | [Game Assets 3D](en/skills/game-assets-3d/SKILL.md) | Scale, materials, rig and collision checks |
| The game stutters on the first visit | [Game Performance](en/skills/game-performance/SKILL.md) | A controlled comparison of CPU, GPU and loading costs |
| Did the fix break anything? | [Game Playtest](en/skills/game-playtest/SKILL.md) | Reproduction steps, evidence and checks still pending |

> [!TIP]
> **Start with one symptom.** Give the agent a repeatable route or an input sequence, one acceptance criterion and a constraint it must preserve. A screenshot helps with composition. For latency, supply a runnable build or timed input and frame data.

## One jump, three stages of development

![Concept art showing a blockout, a jump trajectory and a finished factory scene.](docs/images/process.webp)

*Concept art illustrating the same jump at three stages. The repository includes the design and test plan.*

| 01 · Block out | 02 · Verify | 03 · Polish |
|---|---|---|
| Build two platforms and a gate. Let the player retry immediately. | Display collision bounds and the landing point. Test just before and after the edge. | Add animation, sound and light. Retest on mute and with camera shake disabled. |

### Four ways to give the player a choice

**Risk or certainty?** Place one cell on the lower path and three beyond a moving press. Reveal the danger before the player commits. Both paths must open the gate.

**Bank or keep going?** Give the robot 40 secured points and 20 pending. A loss before banking leaves 40. A loss after banking leaves 60. Confirming twice must never grant 80.

**Keep the chain or slow down?** If another generator extends a two-second chain, try separate inputs at 1999 and 2000 ms. Pausing must stop the timer.

**Safe jump or precise jump?** Let a normal jump finish the level. Reward precise timing with a visible bonus. Check that a player can tell why it triggered.

[**Open the Factory test plan →**](en/factory.md)

## Install one English skill

### 1. Get the library

Open a terminal in the parent folder of your existing game. Replace `my-game` below with its folder name.

```bash
git clone https://github.com/aievolutionpl/game-developer-agent.git
cd game-developer-agent
```

### 2. Choose one destination

Use Python 3.10+ with the standard library. Windows users can substitute `py -3` for `python3`. For a manual install, copy the entire `en/skills/game-experience` folder, including its references, into the chosen skills directory.

<details open>
<summary><strong>Codex</strong> · .agents/skills/</summary>

```bash
python3 tools/portable.py game-experience ../my-game/.agents/skills --lang en --folder
```

Open the game project. Check for `.agents/skills/game-experience/SKILL.md` and the adjacent references folder. Select `$game-experience` if your client offers skill selection.

</details>

<details>
<summary><strong>Claude Code</strong> · .claude/skills/</summary>

```bash
python3 tools/portable.py game-experience ../my-game/.claude/skills --lang en --folder
```

Open your game and invoke `/game-experience` with the task.

</details>

<details>
<summary><strong>GitHub Copilot</strong> · .github/skills/</summary>

```bash
python3 tools/portable.py game-experience ../my-game/.github/skills --lang en --folder
```

In a supported agent mode, name the skill in the task and check the tool trace for file access.

</details>

<details>
<summary><strong>Any assistant that accepts text or Markdown</strong></summary>

```bash
python3 tools/portable.py game-experience ../my-game/game-experience.en.md --lang en
```

Attach that file or the [ready-made copy](portable/game-experience.en.md). With a small context window, send SKILL.md plus the relevant reference by filename.

</details>

Use `--lang en` for English. Polish is the default. Both use the same skill names. Install one language per destination. The exporter refuses to overwrite existing files. To update, export to a separate directory and compare changes. To install a different skill, substitute its directory name, such as `game-playtest`.

### 3. Verify activation

```text
Use game-experience. Identify the file or section you read.
Jump sometimes fails just before landing and just after leaving a platform.
Separate these cases. Give me a test that catches an unintended double jump.
No edits.
```

A useful answer distinguishes **input buffering** from **coyote time**, then checks that one press cannot trigger two jumps. Confirm the actual skill selection or file read in your client. A correct explanation alone does not establish activation.

[Agent Skills specification](https://agentskills.io/specification) · [Codex](https://developers.openai.com/codex/skills/) · [Claude Code](https://code.claude.com/docs/en/skills) · [Copilot](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/add-skills)

## What counts as done?

| Stage | Evidence before moving on |
|---|---|
| Prototype | A new player can identify the goal, act and retry without coaching. |
| Vertical slice | One short section combines controls, visuals, audio, pause and outcome on target hardware. |
| Production | Saves survive upgrades, assets have documented permissions and rules still work with effects disabled. |
| Release candidate | A clean build launches outside the editor. Record device, version, results, accessibility checks, known issues and rollback steps. |

<details>
<summary><strong>Copy a project brief</strong></summary>

```text
Game, platform and engine version:
Project directory:
What the player should do in the first minute:
What goes wrong and how to reproduce it:
What must stay unchanged:
Mode: design / read-only audit / implementation
Acceptance criterion:

Choose the relevant skill. Separate evidence from guesses.
For implementation, reproduce first, make one reversible change and rerun
the same case. Give launch steps, files changed, before/after evidence
and checks you could not run.
```

</details>

## Technique library

| Guide | Focus |
|---|---|
| [20 gameplay mechanics](en/skills/game-experience/references/mechanics.md) | Choices, combos, risk and discovery |
| [20 game feel techniques](en/skills/game-experience/references/game-feel.md) | Movement, feedback, camera and timing |
| [20 realism techniques](en/skills/game-experience/references/realism-3d.md) | Light, materials, scale and depth |
| [20 combat techniques](en/skills/game-experience/references/combat.md) | Contact, defense, displacement and timing windows |
| [20 progression patterns](en/skills/game-experience/references/progression.md) | Collections, rewards and voluntary replay |
| [8 agent workflows](en/skills/game-experience/references/iteration.md) | References, implementation, review and demo |

## Test bench

<details>
<summary><strong>Compare frame times from two builds</strong></summary>

```bash
python3 tools/frames.py examples/before.csv examples/after.csv
```

| Synthetic run | P95 before | P95 after | Change |
|---|---:|---:|---:|
| 1 | 14 ms | 12 ms | −14.29% |
| 2 | 15 ms | 13 ms | −13.33% |
| 3 | 16 ms | 14 ms | −12.50% |

P95 is the time at or below which at least 95% of frames completed. Lower is better. Check the maximum too, as a single hitch can disappear from P95. The samples above are for learning the tool.

Export two CSV files from your own profiler with header `run,frame_ms`, one frame per row, for example `run-1,16.7`. Match run IDs and conditions across files. This script compares logs, it does not capture them.

</details>

<details>
<summary><strong>Validate both languages, exports and calculations</strong></summary>

```bash
python3 tools/check.py
python3 -m unittest discover -s tests -v
```

These checks cover the library. Playtest the actual build separately on the target device.

</details>

---

[Agent evaluation](en/evals.md) · [Contribution guide](en/contributing.md) · [Polski](README.md)
