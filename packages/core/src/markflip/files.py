"""Read only the selected local evidence. Diagnostics identify fields without echoing values."""

import csv
import json
import re
from collections.abc import Iterator
from datetime import datetime
from pathlib import Path

from .core import Answers, Case, Expectation, Register, ValidationError

ID = re.compile(r"[a-z][a-z0-9_-]{0,63}")
STAMP = re.compile(r"[0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}")


def identifier(value: object, field: str) -> str:
    if not isinstance(value, str) or not ID.fullmatch(value):
        raise ValidationError(f"{field}: invalid identifier")
    return value


def timestamp(value: str, field: str) -> str:
    if not STAMP.fullmatch(value):
        raise ValidationError(f"{field}: expected YYYY-MM-DD HH:MM in Asia/Kolkata")
    try:
        parsed = datetime.fromisoformat(value)
    except ValueError:
        raise ValidationError(f"{field}: invalid calendar date or time") from None
    # Report v1 specifies this offset for its local civil-time fields.
    return parsed.isoformat(timespec="seconds") + "+05:30"


def unique_fields(pairs: list[tuple[str, object]]) -> dict[str, object]:
    result: dict[str, object] = {}
    for name, value in pairs:
        if name in result:
            raise ValidationError("case metadata: duplicate field")
        result[name] = value
    return result


def read_metadata(path: Path) -> tuple[str, int, set[str]]:
    try:
        meta = json.loads(path.read_text(encoding="utf-8-sig"), object_pairs_hook=unique_fields)
    except ValidationError:
        raise
    except (ValueError, OSError, RecursionError):
        raise ValidationError("case metadata: expected readable UTF-8 JSON") from None
    if not isinstance(meta, dict) or meta.keys() != {
        "case_id",
        "revision",
        "source_ids",
        "timezone",
    }:
        raise ValidationError("case metadata: expected case_id, revision, timezone and source_ids")
    case_id = identifier(meta["case_id"], "case_id")
    revision = meta["revision"]
    if type(revision) is not int or revision < 1:
        raise ValidationError("revision: expected positive integer")
    if meta["timezone"] != "Asia/Kolkata":
        raise ValidationError("timezone: expected Asia/Kolkata")
    sources = meta["source_ids"]
    if not isinstance(sources, list) or not sources:
        raise ValidationError("source_ids: expected non-empty list")
    allowed = {identifier(value, "source_ids") for value in sources}
    if len(allowed) != len(sources):
        raise ValidationError("source_ids: duplicate identifier")
    return case_id, revision, allowed


def records(path: Path, role: str, header: list[str]) -> Iterator[tuple[str, str, list[str]]]:
    seen: set[str] = set()
    try:
        with path.open(encoding="utf-8-sig", newline="") as stream:

            def lines() -> Iterator[str]:
                for line in stream:
                    if line.endswith("\r"):
                        raise ValidationError(f"{role}: expected LF or CRLF")
                    yield line

            reader = csv.reader(lines(), strict=True)
            if next(reader, None) != header:
                raise ValidationError(f"{role}: expected header {','.join(header)}")
            for row in reader:
                location = f"{role} row {reader.line_num}"
                if len(row) != len(header):
                    raise ValidationError(f"{location}: expected {len(header)} fields")
                task = identifier(row[0], f"{location} task")
                if task in seen:
                    raise ValidationError(f"{location}: duplicate task")
                seen.add(task)
                yield location, task, row[1:]
    except (OSError, UnicodeError, csv.Error):
        raise ValidationError(f"{role}: expected readable UTF-8 CSV with valid quoting") from None
    if not seen:
        raise ValidationError(f"{role}: expected at least one task")


def load_case(directory: Path) -> Case:
    case_id, revision, sources = read_metadata(directory / "case.json")
    key = {}
    header = ["task", "before_ist", "expected_ist", "source_id"]
    for location, task, fields in records(directory / "key.csv", "key", header):
        before, expected, source = fields
        if source not in sources:
            raise ValidationError(f"{location} source_id: unknown source")
        key[task] = Expectation(
            timestamp(before, f"{location} before_ist"),
            timestamp(expected, f"{location} expected_ist"),
            source,
        )
    return Case(case_id, revision, key)


def observations(path: Path, role: str, column: str) -> dict[str, str | None]:
    times = {}
    for location, task, fields in records(path, role, ["task", column]):
        value = fields[0]
        times[task] = None if value == "REVIEW" else timestamp(value, f"{location} {column}")
    return times


def load_answers(path: Path) -> Answers:
    return Answers(observations(path, "answers", "answer_ist"))


def load_register(path: Path) -> Register:
    return Register(observations(path, "register", "active_task_ist"))
