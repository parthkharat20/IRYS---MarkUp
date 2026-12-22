"""Regrade recorded answers from their input digests, with no model or network access."""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "benchmarks/comparison"
VISUAL = ROOT / "benchmarks/visual"


def unique(items: list[tuple[str, Any]]) -> dict[str, Any]:
    result = dict(items)
    if len(result) != len(items):
        raise ValueError("Duplicate JSON key")
    return result


def load(name: str) -> dict[str, Any]:
    value = json.loads((DATA / f"{name}.json").read_text(), object_pairs_hook=unique)
    if not isinstance(value, dict):
        raise ValueError("Expected an object")
    return value


def compare(expected: dict[str, str], answers: dict[str, str]) -> dict[str, Any]:
    if not expected or answers.keys() != expected.keys() or not all(
        isinstance(value, str) and value for value in answers.values()
    ):
        raise ValueError("Incomplete or invalid response")
    return {"expected": expected, "answers": answers, "pass": answers == expected}


def score() -> dict[str, Any]:
    with (ROOT / "benchmarks/public/mhi/key.csv").open() as stream:
        tasks = list(csv.DictReader(stream))
    original = {t["task"]: t["before_ist"] for t in tasks}
    revised = {t["task"]: t["expected_ist"] for t in tasks}
    if not tasks or len(original) != len(tasks):
        raise ValueError("Invalid task key")
    cases = {"ministry": revised, "roads": load("roads-key")}
    with (VISUAL / "pairs.csv").open() as stream:
        pairs = list(csv.DictReader(stream))
    manifest = load("manifest")
    ids = {row["sha256"]: item for item, row in manifest.items() if item.isdecimal()}
    paths = {p[side] for p in pairs for side in ("left", "right")}
    lookup = {path: ids[hashlib.sha256((VISUAL / path).read_bytes()).hexdigest()] for path in paths}
    if len(set(lookup.values())) != len(paths) or len(paths) != len(manifest) - 3:
        raise ValueError("Ambiguous packet mapping")
    readers = {}
    for name in ("text", "pages"):
        answers = load(name)
        if answers.keys() != set(ids.values()) | cases.keys():
            raise ValueError("Unexpected item set")
        results = []
        for row in pairs:
            expected = {lookup[row[s]]: row[f"expect_{s}"] for s in ("left", "right")}
            item = compare(expected, {i: answers[i] for i in expected})
            results.append({"pair": row["id"], "test": row["test"], **item})
        counts = {}
        for kind in sorted({r["test"] for r in results}):
            group = [r for r in results if r["test"] == kind]
            counts[kind] = {"passed": sum(r["pass"] for r in group), "total": len(group)}
        ambiguous = {i for r in results for i, v in r["expected"].items() if v == "REVIEW"}
        real = {key: compare(value, answers[key]) for key, value in cases.items()}
        readers[name] = {
            "counts": counts,
            "safe_reviews": sum(answers[i] == "REVIEW" for i in ambiguous),
            "ambiguous_items": len(ambiguous),
            "total_reviews": sum(answers[i] == "REVIEW" for i in ids.values()),
            "pairs": results,
            "public": real,
            "all_pass": all(r["pass"] for r in [*results, *real.values()]),
        }
    filing = {mode: compare(load("fcc-key"), load("fcc-" + mode)) for mode in readers}
    return {"original": original, "revised": revised, "readers": readers, "filing": filing}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    output = score()
    if args.check:
        if output != load("results"):
            raise SystemExit("Recorded results differ from recomputation")
        for mode, result in output["readers"].items():
            print(mode, result["counts"], {k: v["pass"] for k, v in result["public"].items()})
            print(mode, "additional US filing", output["filing"][mode]["pass"])
    else:
        print(json.dumps(output, indent=2))
