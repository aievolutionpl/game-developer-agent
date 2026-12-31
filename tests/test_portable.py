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
        for name in ("game-experience", "game-mechanics"):
            path = SKILLS.parent / "portable" / f"{name}.md"
            self.assertEqual(path.read_text(encoding="utf8"), markdown(name))

    def test_code_travels_with_the_skill(self):
        self.assertIn("export function createJump", markdown("game-mechanics"))
        with tempfile.TemporaryDirectory() as tmp:
            dest = export("game-mechanics", tmp, True)
            self.assertTrue((dest / "scripts" / "kit.mjs").is_file())
            dest = export("game-assets-3d", tmp, True)
            self.assertTrue((dest / "scripts" / "forge.py").is_file() and (dest / "assets" / "stage.mjs").is_file())
        self.assertNotIn("createServer", markdown("game-playtest"))


class LanguageTests(unittest.TestCase):
    def test_catalog_parity(self):
        import re
        from tools.portable import ROOTS
        def inventory(root):
            result = {}
            for p in root.glob('*/SKILL.md'):
                refs = {}
                for ref in (p.parent / 'references').glob('*.md'):
                    text = ref.read_text(encoding="utf8")
                    ids = tuple(re.findall(r'^(\d+)\. ', text, re.M))
                    sources = tuple(sorted(re.findall(r'https://[^)\s]+', text)))
                    self.assertTrue(sources)
                    self.assertNotIn(sources, refs)
                    refs[sources] = ids
                result[p.parent.name] = refs
            return result
        self.assertEqual(inventory(ROOTS['pl']), inventory(ROOTS['en']))

    def test_english_exports(self):
        from tools.portable import ROOTS
        with tempfile.TemporaryDirectory() as tmp:
            for skill in ROOTS['en'].glob('*/SKILL.md'):
                name = skill.parent.name
                dest = export(name, tmp, True, lang='en')
                flat = markdown(name, lang='en')
                self.assertNotIn('](references/', flat)
                for src in skill.parent.rglob('*.md'):
                    self.assertEqual(src.read_bytes(), (dest / src.relative_to(skill.parent)).read_bytes())
                    if src != skill:
                        self.assertIn(src.read_text(encoding='utf8').strip(), flat)
                with self.assertRaises(FileExistsError):
                    export(name, tmp, True, lang='pl')

    def test_english_snapshot(self):
        for name in ('game-experience', 'game-mechanics'):
            path = SKILLS.parent / 'portable' / f'{name}.en.md'
            self.assertEqual(path.read_text(encoding='utf8'), markdown(name, 'en'))

    def test_same_code_in_both_languages(self):
        from tools.portable import ROOTS
        for path in ROOTS['pl'].glob('*/scripts/*'):
            if not path.is_file():
                continue
            twin = ROOTS['en'] / path.relative_to(ROOTS['pl'])
            self.assertEqual(path.read_bytes(), twin.read_bytes(), f'Copy {path.name} to {twin}')

    def test_invalid_language(self):
        with self.assertRaises(ValueError):
            markdown('game-experience', '../')
