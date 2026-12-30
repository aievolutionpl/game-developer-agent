# Contributing

Open an issue with the source, player problem, project context and a repeatable test. Check for overlapping ideas before adding a technique. Extend an existing entry when possible. Keep independently usable workflows in separate skill folders.

Write in your own words. Include costs, contraindications, a cheaper option and a rejection criterion. Respect the source license. Label ideas, test plans and measured results separately. For measured results include build, device, conditions and before/after evidence.

Keep Polish and English versions in sync. Update both READMEs, agent routing files and evaluations. Use a single-line description and a stable folder name. Number each reference continuously and preserve its source links.

For Game Experience and Game Mechanics, export both languages to fresh temporary files. Compare with the checked-in copies under portable before replacing them. Run the checks in [the English README](../README.en.md). Keep private traces and unrelated game assets out of submissions.

## Changing the mechanics code

`kit.mjs` has two identical copies, in `skills` and `en/skills`, because each skill installs on its own. After a change copy the file and run the tests. A new function needs a test on both sides of its boundary, a row in the symptom table and a recipe with its trap. Functions never draw, read the keyboard or use the system clock. After changing how the demo looks, record the animations with `python3 tools/capture.py`.
