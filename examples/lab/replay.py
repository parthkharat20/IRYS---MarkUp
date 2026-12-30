"""Reconcile native VTODO records with the separate CLI export and replay the SDK."""

import argparse
import csv
import io
import json
import re
from datetime import UTC, datetime
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

from markflip import evaluate, load_case
from markflip.core import Case, Expectation
from markflip.files import parse_answers, parse_register

from .source import ROOT

LAB = ROOT / "benchmarks/lab"
IST = ZoneInfo("Asia/Kolkata")


def csv_text(values: dict[str, str], column: str) -> str:
    output = io.StringIO()
    rows = csv.writer(output, lineterminator="\n")
    rows.writerow(("task", column))
    rows.writerows(sorted(values.items()))
    return output.getvalue()


def register(stage: dict[str, Any]) -> dict[str, str]:
    native = {record["task"]: record for record in stage["native"]}
    exported = {record["summary"]: record for record in stage["export"]}
    if (
        not native
        or native.keys() != exported.keys()
        or len(native) != len(stage["native"])
        or len(exported) != len(stage["export"])
        or len({r["uid_sha256"] for r in native.values()}) != len(native)
        or len({r["id"] for r in exported.values()}) != len(exported)
    ):
        raise ValueError("Missing or duplicate task identity")
    active = {}
    for task, record in native.items():
        row = exported[task]
        if record["status"] != "NEEDS-ACTION" or row["completed"] is not False:
            raise ValueError("Inactive task")
        if any(not re.fullmatch("[0-9a-f]{64}", record[k]) for k in ("uid_sha256", "file_sha256")):
            raise ValueError("Invalid native digest")
        due = datetime.fromisoformat(record["due_utc"])
        if (
            due.tzinfo is None
            or due.second
            or due.microsecond
            or type(row["due"]) is not int
            or due != datetime.fromtimestamp(row["due"], UTC)
        ):
            raise ValueError("Native and exported deadlines must agree at minute precision")
        active[task] = due.astimezone(IST).strftime("%Y-%m-%d %H:%M")
    return active


def replay(data: dict[str, Any]) -> dict[str, Any]:
    case = load_case(ROOT / "benchmarks/public/mhi")
    manifest = json.loads((ROOT / "benchmarks/hosted-suite/cases.json").read_text())
    hashes = [item["sha256"] for item in manifest["mhi-amended"]["sources"]]
    if [data["sources"][name] for name in ("notice", "addendum")] != hashes:
        raise ValueError("Unexpected source revision")
    original = Case(
        case.case_id,
        case.revision,
        {
            task: Expectation(key.before, key.before, key.source_id)
            for task, key in case.key.items()
        },
    )
    scores = {}
    uids: dict[str, str] = {}
    snapshots = {}
    for step in ("fresh", "original", "update", "repeat"):
        stage = data["stages"][step]
        observed = register(stage)
        snapshots[step] = {r["task"]: r["file_sha256"] for r in stage["native"]}
        identities = {r["task"]: r["uid_sha256"] for r in stage["native"]}
        if step in ("update", "repeat") and identities != uids:
            raise ValueError("Task identity changed on redelivery")
        uids = identities
        report = evaluate(
            original if step == "original" else case,
            parse_answers(csv_text(stage["importer"], "answer_ist")),
            parse_register(csv_text(observed, "active_task_ist")),
            origin="independent",
        )
        scores[step] = report.summary.fully_correct
    changed = sum(snapshots["update"][k] != value for k, value in snapshots["repeat"].items())
    return {"fully_correct": scores, "total_per_step": len(case.key), "changed_on_repeat": changed}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "files",
        type=Path,
        nargs="*",
        default=[LAB / "always-edit.json", LAB / "skip-unchanged.json"],
    )
    for path in parser.parse_args().files:
        print(path.name, json.dumps(replay(json.loads(path.read_bytes()))))
