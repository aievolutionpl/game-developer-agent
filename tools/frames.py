"""Compare paired frame timings. Python standard library only."""
import argparse
import csv
import math
from pathlib import Path
from statistics import median


def read_runs(path):
    runs = {}
    with Path(path).open(encoding="utf-8-sig", newline="") as stream:
        rows = csv.DictReader(stream)
        if rows.fieldnames != ["run", "frame_ms"]:
            raise ValueError(f"{path}: expected run,frame_ms")
        for row in rows:
            try:
                run = row["run"].strip()
                ms = float(row["frame_ms"])
                if not run or None in row or not math.isfinite(ms) or ms <= 0:
                    raise ValueError
            except (AttributeError, TypeError, ValueError):
                raise ValueError(f"{path}:{rows.line_num}: invalid run or frame_ms") from None
            runs.setdefault(run, []).append(ms)
    if not runs:
        raise ValueError(f"{path}: no samples")
    return runs


def p95(values):
    return sorted(values)[(95 * len(values) - 1) // 100]


def compare(before, after):
    if before.keys() != after.keys():
        raise ValueError("run identifiers differ")
    print("| Run | Frames A/B | Median ms A/B | P95 ms A/B | Max ms A/B | P95 change |")
    print("|---|---:|---:|---:|---:|---:|")
    changes = []
    for run in sorted(before):
        a, b = before[run], after[run]
        delta = 100 * (p95(b) / p95(a) - 1)
        changes.append(delta)
        print(f"| {run} | {len(a)}/{len(b)} | {median(a):.2f}/{median(b):.2f} "
              f"| {p95(a):.2f}/{p95(b):.2f} | {max(a):.2f}/{max(b):.2f} | {delta:+.2f}% |")
    print(f"\nMedian paired P95 change: {median(changes):+.2f}%")
    if len(changes) < 3 or any(len(v) < 100 for d in (before, after) for v in d.values()):
        print("Short sample: exploratory only.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("before")
    parser.add_argument("after")
    args = parser.parse_args()
    try:
        compare(read_runs(args.before), read_runs(args.after))
    except (ValueError, OSError, csv.Error) as exc:
        parser.error(str(exc))
