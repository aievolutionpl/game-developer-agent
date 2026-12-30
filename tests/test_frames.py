import io
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from tools.frames import compare, read_runs, p95


class FrameTests(unittest.TestCase):
    def test_nearest_rank(self):
        self.assertEqual(p95(range(100, 0, -1)), 95)
        self.assertEqual(p95([2]), 2)
        self.assertEqual(p95(range(1, 21)), 19)

    def test_pairing(self):
        with self.assertRaises(ValueError):
            compare({"a": [1]}, {"b": [1]})

    def test_csv_errors(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "bad.csv"
            for row in ["", "a,nan", "a,inf", "a,-1", ",2", "a", "a,1,2", "b,0"]:
                with self.subTest(row=row), self.assertRaises(ValueError):
                    path.write_text("run,frame_ms\n" + row)
                    read_runs(path)

    def test_report(self):
        out = io.StringIO()
        with redirect_stdout(out):
            compare({"a": [10], "b": [20], "c": [10]},
                    {"b": [40], "a": [8], "c": [9]})
        self.assertIn("change: -10.00%", out.getvalue())
        self.assertIn("Short sample", out.getvalue())
