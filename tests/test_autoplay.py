import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
from argparse import Namespace

script = Path(__file__).resolve().parents[1] / 'skills/game-autoplay/scripts/run.py'
spec = importlib.util.spec_from_file_location('autoplay', script)
runner = importlib.util.module_from_spec(spec)
spec.loader.exec_module(runner)


class AdapterTests(unittest.TestCase):
    def setUp(self):
        workspace = tempfile.TemporaryDirectory()
        self.addCleanup(workspace.cleanup)
        self.base = Path(workspace.name)
        self.out = self.base / 'fresh results'
        self.out.mkdir()

    def test_unity(self):
        settings = self.base / 'ProjectSettings'
        settings.mkdir()
        (settings / 'ProjectVersion.txt').touch()
        a = Namespace(engine='unity', project=self.base, mode='PlayMode', suite='Gate', exe=None)
        args = runner.command(a, self.out)
        report = self.out / 'results.xml'
        self.assertEqual(args[args.index('-testResults') + 1], str(report))
        self.assertIn('PlayMode', args)
        self.assertNotIn('-quit', args)
        report.write_text('<test-run result="Passed"><test-case fullname="Gate" result="Passed"/></test-run>')
        self.assertEqual(runner.evidence('unity', self.out), ['Gate'])
        for case in ['', '<test-case fullname="Gate" result="Skipped"/>', '<test-case fullname="Gate" result="Failed"/>']:
            report.write_text(f'<test-run result="Passed">{case}</test-run>')
            with self.assertRaises(ValueError):
                runner.evidence('unity', self.out)

    def test_unreal(self):
        p = self.base / 'My Game.uproject'
        p.touch()
        a = Namespace(engine='unreal', project=p, suite='Project.Gate', exe=None)
        args = runner.command(a, self.out)
        self.assertIn('-ExecCmds=Automation RunTests Project.Gate', args)
        self.assertIn('-ReportExportPath=' + str(self.out), args)
        report = self.out / 'index.json'
        doc = dict(tests=[dict(fullTestPath='Project.Gate', state='Success')])
        report.write_text(json.dumps(doc))
        self.assertEqual(runner.evidence('unreal', self.out), ['Project.Gate'])
        for bad in [dict(tests=[]), dict(doc, failed=1), dict(doc, notRun=1),
                    dict(tests=[dict(fullTestPath='Gate', state='Fail')])]:
            report.write_text(json.dumps(bad))
            with self.assertRaises(ValueError):
                runner.evidence('unreal', self.out)
        a.suite = 'Project.Gate;Quit'
        with self.assertRaises(ValueError):
            runner.command(a, self.out)

    def test_web_requires_checks(self):
        for checks in [[], [dict(expect='hp', ok=False)]]:
            (self.out / 'report.json').write_text(json.dumps(dict(problems=[], checks=checks)))
            with self.assertRaises(ValueError):
                runner.evidence('web', self.out)

    def test_godot_errors(self):
        for data in ['', 'GDA {"name":"gate","ok":false}', 'ERROR: broken\nGDA {"name":"gate","ok":true}']:
            (self.out / 'run.log').write_text(data)
            with self.assertRaises(ValueError):
                runner.evidence('godot', self.out)
