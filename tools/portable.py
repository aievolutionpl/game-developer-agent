"""Build a standalone Markdown brief or a clean Agent Skills directory."""
import argparse
from pathlib import Path
import re
import shutil

SKILLS = Path(__file__).resolve().parents[1] / "skills"


def source(name):
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name):
        raise ValueError("Invalid skill name")
    folder = SKILLS / name
    if not (folder / "SKILL.md").is_file():
        raise ValueError(f"Unknown skill: {name}")
    if folder.is_symlink() or any(p.is_symlink() for p in folder.rglob("*")):
        raise ValueError("Symlinks are not supported")
    return folder


def markdown(name):
    folder = source(name)
    body = (folder / "SKILL.md").read_text(encoding="utf8").split("---\n", 2)[2]
    sections = ["Use these instructions for the user's requested task. Reply in the user's language. "
                "Only claim actions and tests actually performed. Reference sections follow the instructions."]
    refs = sorted((folder / "references").glob("*.md"))
    names = {p.name for p in refs}

    def inline(match):
        target = match[2]
        if target.startswith(("https://", "http://")):
            return match[0]
        if not target.startswith("references/") or target[11:] not in names:
            raise ValueError(f"Missing portable reference: {target}")
        return f"{match[1]} ({target[11:]})"

    for text in [body] + [f"## {p.name}\n\n{p.read_text(encoding='utf8')}" for p in refs]:
        sections.append(re.sub(r'\[([^\]]+)\]\(([^)]+)\)', inline, text.strip()))
    return "\n\n".join(sections) + "\n"


def export(name, output, folder=False):
    src = source(name)
    output = Path(output)
    if output.resolve().is_relative_to(SKILLS.resolve()):
        raise ValueError("Choose a destination outside the library skills directory")
    if folder:
        dest = output / name
        shutil.copytree(src, dest, ignore=shutil.ignore_patterns("__pycache__", "*.pyc", ".DS_Store"))
    else:
        dest = output
        data = markdown(name)
        dest.parent.mkdir(parents=True, exist_ok=True)
        with dest.open("x", encoding="utf8", newline="\n") as stream:
            stream.write(data)
    return dest


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("skill")
    parser.add_argument("destination")
    parser.add_argument("--folder", action="store_true", help="Copy the complete skill into a parent directory")
    args = parser.parse_args()
    try:
        print(export(args.skill, args.destination, args.folder))
    except (ValueError, OSError) as error:
        parser.error(str(error))
