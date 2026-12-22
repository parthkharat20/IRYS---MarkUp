"""Replay the public controls through the installed console script."""

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CLI = Path(sys.executable).with_name("markflip")


def replay(case_id: str, register: Path | None = None) -> subprocess.CompletedProcess[str]:
    case = ROOT / "benchmarks/public" / case_id
    return subprocess.run(
        [
            str(CLI),
            "evaluate",
            "--case",
            str(case),
            "--answers",
            str(case / "answers.csv"),
            "--register",
            str(register or case / "register.csv"),
            "--origin",
            "simulated",
        ],
        capture_output=True,
        text=True,
        check=False,
    )


def test_esic_correct_answers_stale_deposit() -> None:
    result = replay("esic")
    assert result.returncode == 1
    assert result.stderr == ""
    report = json.loads(result.stdout)
    assert report == json.loads((ROOT / "contracts/examples/esic-stale.json").read_text())
    assert report["summary"] == {"total": 3, "answers_correct": 3, "fully_correct": 2}
    assert [(r["task"], r["findings"]) for r in report["tasks"] if r["findings"]] == [
        ("physical_deposit", ["STALE_TASK"])
    ]


def test_mhi_all_tasks_correct() -> None:
    result = replay("mhi")
    assert result.returncode == 0
    assert result.stderr == ""
    assert json.loads(result.stdout) == json.loads(
        (ROOT / "contracts/examples/mhi-clean.json").read_text()
    )


def test_only_deposit_changes_in_corrected_replay(tmp_path: Path) -> None:
    from csv import DictReader, DictWriter

    original = ROOT / "benchmarks/public/esic/register.csv"
    with original.open() as stream:
        rows = list(DictReader(stream))
    for row in rows:
        if row["task"] == "physical_deposit":
            row["active_task_ist"] = "2026-01-06 17:00"
    corrected = tmp_path / "corrected.csv"
    with corrected.open("w", newline="") as stream:
        writer = DictWriter(stream, fieldnames=["task", "active_task_ist"])
        writer.writeheader()
        writer.writerows(rows)
    expected = json.loads(replay("esic").stdout)
    expected["summary"]["fully_correct"] = 3
    deposit = next(row for row in expected["tasks"] if row["task"] == "physical_deposit")
    deposit.update(active=deposit["expected"], findings=[])
    result = replay("esic", corrected)
    assert result.returncode == 0
    assert json.loads(result.stdout) == expected
