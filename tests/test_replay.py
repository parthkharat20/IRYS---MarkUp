import json
import subprocess
import sys
from pathlib import Path

import pytest
from jsonschema import Draft202012Validator

from markflip import cli

CLI = Path(sys.executable).with_name("markflip")
ROOT = Path(__file__).resolve().parents[1]
OLD = "2024-02-29 23:59"
DUE = "2024-03-01 00:00"
OTHER = "2025-01-01 01:05"


@pytest.fixture
def case(tmp_path: Path) -> Path:
    meta = {"case_id": "pilot-7", "revision": 2, "timezone": "Asia/Kolkata", "source_ids": ["note"]}
    (tmp_path / "case.json").write_text(json.dumps(meta))
    (tmp_path / "key.csv").write_text(
        f"task,before_ist,expected_ist,source_id\nz,{OLD},{DUE},note\na,{OLD},{OLD},note\n"
    )
    obs(tmp_path, DUE, DUE)
    return tmp_path


def obs(case: Path, answer: str, active: str) -> None:
    (case / "a.csv").write_text(f"task,answer_ist\na,{OLD}\nz,{answer}\n")
    (case / "r.csv").write_text(f"task,active_task_ist\nz,{active}\na,{OLD}\n")


def args(case: Path) -> list[str]:
    return [
        "evaluate",
        "--case",
        str(case),
        "--answers",
        str(case / "a.csv"),
        "--register",
        str(case / "r.csv"),
        "--origin",
        "simulated",
    ]


def run(case: Path, tz: str = "UTC") -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [str(CLI), *args(case)],
        cwd=case,
        env={"TZ": tz, "PYTHONDONTWRITEBYTECODE": "1"},
        capture_output=True,
        text=True,
        check=False,
    )


def invalid(case: Path) -> None:
    result = run(case)
    assert (result.returncode, result.stdout) == (2, "")
    assert result.stderr.strip()
    assert "PRIVATE" not in result.stderr


def check_semantics(report: dict) -> None:
    rows = report["tasks"]
    ids = [row["task"] for row in rows]
    assert ids == sorted(set(ids))
    assert report["summary"] == {
        "total": len(rows),
        "answers_correct": sum(row["answer"] == row["expected"] for row in rows),
        "fully_correct": sum(row["answer"] == row["active"] == row["expected"] for row in rows),
    }
    for row in rows:
        assert ("ANSWER_REVIEW" in row["findings"]) == (row["answer"] is None)
        assert ("REGISTER_REVIEW" in row["findings"]) == (row["active"] is None)


@pytest.mark.parametrize(
    ("answer", "active", "findings"),
    [
        (DUE, DUE, []),
        (OTHER, DUE, ["WRONG_ANSWER"]),
        (DUE, OLD, ["STALE_TASK"]),
        (DUE, OTHER, ["WRONG_TASK"]),
        (OTHER, OLD, ["WRONG_ANSWER", "STALE_TASK"]),
        ("REVIEW", DUE, ["ANSWER_REVIEW"]),
        (DUE, "REVIEW", ["REGISTER_REVIEW"]),
        ("REVIEW", "REVIEW", ["ANSWER_REVIEW", "REGISTER_REVIEW"]),
        ("REVIEW", OLD, ["ANSWER_REVIEW", "STALE_TASK"]),
        (OLD, "REVIEW", ["WRONG_ANSWER", "REGISTER_REVIEW"]),
    ],
)
def test_results(case: Path, answer: str, active: str, findings: list[str]) -> None:
    obs(case, answer, active)
    result = run(case)
    assert result.returncode == int(bool(findings))
    report = json.loads(result.stdout)
    check_semantics(report)
    assert report["tasks"][1]["source_id"] == "note"
    assert report["tasks"][1]["findings"] == findings


def test_fixed_task(case: Path) -> None:
    path = case / "r.csv"
    path.write_text(path.read_text().replace(f"a,{OLD}", f"a,{DUE}"))
    result = run(case)
    assert result.returncode == 1
    report = json.loads(result.stdout)
    assert report["tasks"][0]["findings"] == ["UNRELATED_CHANGE"]
    check_semantics(report)


@pytest.mark.parametrize(
    "stamp",
    [
        "2023-02-29 03:00",
        "2024-2-29 03:00",
        "2024-02-29 24:00",
        "2024-02-29 00:60",
        "２０２４-02-29 03:00",
        OLD + "+05:30",
        "review",
        "",
        " " + OLD,
    ],
)
def test_invalid_stamp(case: Path, stamp: str) -> None:
    obs(case, stamp, DUE)
    invalid(case)


@pytest.mark.parametrize(("role", "field"), [("a.csv", "answer_ist"), ("r.csv", "active_task_ist")])
@pytest.mark.parametrize(
    "body",
    [
        "task,field\nz,T\n",
        "task,field\nz,T\na,T\nx,T",
        "task,field\nz,T\na,T\nz,T",
        "task,field\n",
        "field,task\nz,T\na,T",
        "task,task\nz,T",
        "task,field\n\nz,T\na,T",
        "task,field\nz,T\na,T\n\n",
        "task,field\nz,T,\na,T",
        "task,field\nz\na,T",
        'task,field\n"z,T\na,T',
        "task,field\n=PRIVATE,T\na,T",
        "task,field\n z,T\na,T",
        "task,field\ntask,field\nz,T\na,T",
        "task,field\rz,T\ra,T",
        "task,field\n" + "z" * 65 + ",T\na,T",
    ],
)
def test_invalid_csv(case: Path, role: str, field: str, body: str) -> None:
    (case / role).write_text(body.replace("field", field).replace(",T", "," + DUE))
    invalid(case)


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("revision", True),
        ("revision", 0),
        ("revision", 1.1),
        ("revision", "1"),
        ("timezone", "UTC"),
        ("case_id", "PRIVATE"),
        ("source_ids", ["note", "note"]),
        ("source_ids", [" note"]),
        ("source_ids", "note"),
        ("source_ids", []),
        ("unexpected", "PRIVATE"),
    ],
)
def test_metadata(case: Path, field: str, value: object) -> None:
    path = case / "case.json"
    meta = json.loads(path.read_text())
    meta[field] = value
    path.write_text(json.dumps(meta))
    invalid(case)


@pytest.mark.parametrize(
    ("name", "data"),
    [
        (
            "case.json",
            b'{"case_id":"pilot","revision":1,"revision":2,"timezone":"Asia/Kolkata",'
            b'"source_ids":["note"]}',
        ),
        ("case.json", b"[]"),
        ("case.json", b"{"),
        ("key.csv", b"task,before_ist,expected_ist,source_id\n"),
        ("r.csv", b"\xff"),
    ],
)
def test_unusable_evidence(case: Path, name: str, data: bytes) -> None:
    (case / name).write_bytes(data)
    invalid(case)


@pytest.mark.parametrize(("old", "new"), [(OLD, "REVIEW"), (DUE, "REVIEW"), ("note", "PRIVATE")])
def test_key_requires_reviewed_time_and_source(case: Path, old: str, new: str) -> None:
    path = case / "key.csv"
    path.write_text(path.read_text().replace(old, new))
    invalid(case)


def test_unreadable_and_usage(case: Path) -> None:
    (case / "a.csv").unlink()
    invalid(case)
    for options in [args(case)[:-2], [*args(case)[:-1], "PRIVATE"], ["PRIVATE"]]:
        result = subprocess.run([str(CLI), *options], capture_output=True, text=True)
        assert (result.returncode, result.stdout) == (2, "")
        assert result.stderr and "PRIVATE" not in result.stderr


def test_internal_error(
    case: Path, monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture
) -> None:
    def broken(path: Path) -> None:
        raise RuntimeError("PRIVATE")

    monkeypatch.setattr(cli, "load_case", broken)
    assert cli.main(args(case)) == 3
    assert capsys.readouterr() == ("", "Internal replay error.\n")


def test_equivalent_encodings_and_locations(case: Path) -> None:
    baseline = run(case)
    assert baseline.returncode == 0
    moved = case / "relocated"
    moved.mkdir()
    (moved / "case.json").write_text((case / "case.json").read_text(), encoding="utf-8-sig")
    for path in case.glob("*.csv"):
        header, *rows = path.read_text().splitlines()
        lines = [header, *reversed(rows)]
        quoted = ['"' + line.replace(",", '","') + '"' for line in lines]
        (moved / path.name).write_bytes(("\r\n".join(quoted) + "\r\n").encode("utf-8-sig"))
    before = {p: p.read_bytes() for p in moved.iterdir()}
    for path in before:
        path.chmod(0o444)
    result = run(moved, "America/Los_Angeles")
    assert result.returncode == 0
    assert result.stdout == baseline.stdout
    assert before == {p: p.read_bytes() for p in moved.iterdir()}


def test_replay_without_network(case: Path) -> None:
    # Limit the socket audit hook to a disposable interpreter.
    program = """
import sys
from markflip.cli import main
def offline(event, args):
    if event.startswith("socket."):
        raise RuntimeError("Network disabled")
sys.addaudithook(offline)
sys.exit(main(sys.argv[1:]))
"""
    options = args(case)
    options[-1] = "independent"
    result = subprocess.run(
        [sys.executable, "-I", "-c", program, *options], env={}, capture_output=True, text=True
    )
    assert result.returncode == 0
    assert json.loads(result.stdout)["origin"] == "independent"


def test_schema_and_semantic_control(case: Path) -> None:
    schema = json.loads((ROOT / "contracts/report.schema.json").read_text())
    Draft202012Validator.check_schema(schema)
    checker = Draft202012Validator.FORMAT_CHECKER
    assert "date-time" in checker.checkers
    validator = Draft202012Validator(schema, format_checker=checker)
    for path in (ROOT / "contracts/examples").glob("*.json"):
        golden = json.loads(path.read_text())
        validator.validate(golden)
        check_semantics(golden)
    report = json.loads(run(case).stdout)
    validator.validate(report)
    check_semantics(report)
    report["summary"]["fully_correct"] += 1
    validator.validate(report)
    with pytest.raises(AssertionError):
        check_semantics(report)
