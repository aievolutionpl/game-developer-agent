import tempfile
import unittest
from pathlib import Path
from tools.portable import export, markdown, SKILLS


class PortableTests(unittest.TestCase):
    def test_all_folders(self):
        with tempfile.TemporaryDirectory() as tmp:
            for path in SKILLS.glob("*/SKILL.md"):
                dest = export(path.parent.name, tmp, True)
                for src in path.parent.rglob("*.md"):
                    self.assertEqual(src.read_bytes(), (dest / src.relative_to(path.parent)).read_bytes())

    def test_all_flat(self):
        for path in SKILLS.glob("*/SKILL.md"):
            body = markdown(path.parent.name)
            self.assertNotIn("](references/", body)
            self.assertNotIn("description:", body)
            for ref in (path.parent / "references").glob("*.md"):
                self.assertEqual(body.count("## " + ref.name + "\n"), 1)

    def test_no_overwrite(self):
        with tempfile.TemporaryDirectory() as tmp:
            for folder in (True, False):
                dest = Path(tmp) if folder else Path(tmp) / "single.md"
                export("game-experience", dest, folder)
                with self.assertRaises(FileExistsError):
                    export("game-experience", dest, folder)

    def test_invalid_source(self):
        for value in ["../skills", "missing", "/tmp"]:
            with self.assertRaises(ValueError):
                markdown(value)

    def test_snapshot(self):
        path = SKILLS.parent / "portable" / "game-experience.md"
        self.assertEqual(path.read_text(encoding="utf8"), markdown("game-experience"))
