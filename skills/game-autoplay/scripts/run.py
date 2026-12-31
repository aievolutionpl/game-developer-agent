"""Run trusted local game tests. Require fresh, positive evidence for success."""
import argparse
import json
from pathlib import Path
import re
import subprocess
import sys
import xml.etree.ElementTree as ET


def command(a, out):
    p = a.project.resolve()
    exe = a.exe or dict(web="node", godot="godot", unity="Unity", unreal="UnrealEditor-Cmd")[a.engine]
    if a.engine == "web":
        player = a.player or Path(__file__).resolve().parents[2] / "game-playtest/scripts/play.mjs"
        if not player.is_file() or not a.plan or not a.plan.is_file() or not p.is_dir():
            raise ValueError("Provide a web root, --plan and installed game-playtest or --player")
        return [exe, str(player), str(p), "--page", a.page, "--plan", str(a.plan), "--out", str(out)]
    if a.engine == "unreal":
        if not p.is_file() or p.suffix != ".uproject" or not re.fullmatch(r"[\w.]+", a.suite or ""):
            raise ValueError("Provide a .uproject and --suite Project.Tests")
        return [exe, str(p), "-unattended", "-nop4", "-nosplash",
                "-ExecCmds=Automation RunTests " + a.suite,
                "-TestExit=Automation Test Queue Empty", "-ReportExportPath=" + str(out)]
    if a.engine == "unity":
        if not (p / "ProjectSettings/ProjectVersion.txt").is_file():
            raise ValueError("Missing Unity project")
        args = [exe, "-batchmode", "-projectPath", str(p), "-runTests",
                "-testPlatform", a.mode, "-testResults", str(out / "results.xml"),
                "-logFile", str(out / "unity.log")]
        return args + (["-testFilter", a.suite] if a.suite else [])
    if not (p / "project.godot").is_file() or not (p / a.script).is_file():
        raise ValueError("Expected project.godot and a project-relative SceneTree script")
    return [exe, "--headless", "--path", str(p), "--script", "res://" + a.script]


def evidence(engine, out):
    if engine == "unity":
        root = ET.parse(out / "results.xml").getroot()
        if root.get("result") != "Passed":
            raise ValueError("Unity run did not pass")
        cases = [(t.get("fullname"), t.get("result") == "Passed") for t in root.iter("test-case")]
    elif engine == "godot":
        lines = (out / "run.log").read_text(encoding="utf8").splitlines()
        if any("ERROR:" in line for line in lines):
            raise ValueError("Engine errors in run.log")
        rows = [json.loads(line[4:]) for line in lines if line.startswith("GDA ")]
        cases = [(r["name"], r["ok"]) for r in rows]
    elif engine == "web":
        doc = json.loads((out / "report.json").read_text(encoding="utf8"))
        if doc["problems"]:
            raise ValueError("Browser problems in report.json")
        cases = [(r["expect"], r["ok"]) for r in doc["checks"]]
    else:
        doc = json.loads((out / "index.json").read_text(encoding="utf-8-sig"))
        cases = [(t["fullTestPath"], t["state"] == "Success") for t in doc["tests"]]
        if doc.get("failed", 0) or doc.get("notRun", 0) or doc.get("inProcess", 0):
            raise ValueError("Incomplete or failed Unreal run")
    if not cases or any(not name or ok is not True for name, ok in cases):
        raise ValueError(f"Empty or unsuccessful test run: {cases!r}")
    return [name for name, _ in cases]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("engine", choices=["web", "godot", "unity", "unreal"])
    parser.add_argument("project", type=Path)
    parser.add_argument("--out", type=Path, required=True, help="New directory for this run")
    parser.add_argument("--exe")
    parser.add_argument("--timeout", type=int, default=300)
    parser.add_argument("--plan", type=Path)
    parser.add_argument("--player", type=Path)
    parser.add_argument("--page", default="")
    parser.add_argument("--mode", choices=["EditMode", "PlayMode"], default="PlayMode")
    parser.add_argument("--suite")
    parser.add_argument("--script", default="autoplay.gd")
    a = parser.parse_args()
    out = a.out.resolve()
    try:
        cmd = command(a, out)
        out.mkdir(parents=True, exist_ok=False)
    except (OSError, ValueError) as error:
        parser.error(str(error))
    result = dict(engine=a.engine, command=cmd, passed=False)
    try:
        with (out / "run.log").open("wb") as log:
            proc = subprocess.run(cmd, timeout=a.timeout, stdout=log, stderr=subprocess.STDOUT)
        result["exit"] = proc.returncode
        if proc.returncode:
            raise ValueError("Process failed, inspect logs")
        result["checks"] = evidence(a.engine, out)
        result["passed"] = True
    except (OSError, ValueError, KeyError, TypeError, AttributeError, ET.ParseError, subprocess.TimeoutExpired) as error:
        result["error"] = str(error)
    data = json.dumps(result, indent=2)
    (out / "summary.json").write_text(data + "\n", encoding="utf8")
    print(data)
    return 0 if result["passed"] else 1


if __name__ == "__main__":
    sys.exit(main())
