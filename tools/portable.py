"""Build a standalone Markdown brief or a clean Agent Skills directory."""
import argparse
from pathlib import Path
import re
import shutil

SKILLS = Path(__file__).resolve().parents[1] / "skills"


ROOTS = {"pl": SKILLS, "en": SKILLS.parent / "en" / "skills"}


def source(name, lang="pl"):
    if lang not in ROOTS:
        raise ValueError("Language must be pl or en")
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name):
        raise ValueError("Invalid skill name")
    folder = ROOTS[lang] / name
    if not (folder / "SKILL.md").is_file():
        raise ValueError(f"Unknown skill: {name}")
    if folder.is_symlink() or any(p.is_symlink() for p in folder.rglob("*")):
        raise ValueError("Symlinks are not supported")
    return folder


def markdown(name, lang="pl"):
    folder = source(name, lang)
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
    for path in sorted((folder / "scripts").glob("*.mjs")):
        code = path.read_text(encoding="utf8").strip()
        if path.name.endswith(".test.mjs"):
            continue
        if code.startswith("#!"):  # a command line tool is no use in a chat
            sections.append(f"## scripts/{path.name}\n\nThis tool runs on a computer. Get it from https://github.com/aievolutionpl/game-developer-agent.")
        else:  # a chat has no files, so the document carries the code
            sections.append(f"## scripts/{path.name}\n\n```js\n{code}\n```")
    return "\n\n".join(sections) + "\n"


def export(name, output, folder=False, lang="pl"):
    src = source(name, lang)
    output = Path(output)
    if any(output.resolve().is_relative_to(root.resolve()) for root in ROOTS.values()):
        raise ValueError("Choose a destination outside the library skills directory")
    if folder:
        dest = output / name
        shutil.copytree(src, dest, ignore=shutil.ignore_patterns("__pycache__", "*.pyc", ".DS_Store"))
    else:
        dest = output
        data = markdown(name, lang)
        dest.parent.mkdir(parents=True, exist_ok=True)
        with dest.open("x", encoding="utf8", newline="\n") as stream:
            stream.write(data)
    return dest


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("skill")
    parser.add_argument("destination")
    parser.add_argument("--folder", action="store_true", help="Copy the complete skill into a parent directory")
    parser.add_argument("--lang", choices=sorted(ROOTS), default="pl", help="Language, default pl")
    args = parser.parse_args()
    try:
        print(export(args.skill, args.destination, args.folder, args.lang))
    except (ValueError, OSError) as error:
        parser.error(str(error))
