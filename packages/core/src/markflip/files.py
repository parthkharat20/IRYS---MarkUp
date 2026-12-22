"""Read only the selected local evidence. Diagnostics identify fields without echoing values."""

import csv
import json
import re
from collections.abc import Iterator
from datetime import datetime
from io import StringIO
from pathlib import Path
from typing import TextIO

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


def read_metadata(text: str) -> tuple[str, int, set[str]]:
    try:
        meta = json.loads(text.removeprefix("\ufeff"), object_pairs_hook=unique_fields)
    except ValidationError:
        raise
    except (ValueError, RecursionError):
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


def records(stream: TextIO, role: str, header: list[str]) -> Iterator[tuple[str, str, list[str]]]:
    seen: set[str] = set()

    def lines() -> Iterator[str]:
        for line in stream:
            if line.endswith("\r"):
                raise ValidationError(f"{role}: expected LF or CRLF")
            yield line

    try:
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
    except csv.Error:
        raise ValidationError(f"{role}: expected valid CSV quoting") from None
    if not seen:
        raise ValidationError(f"{role}: expected at least one task")


def read_text(path: Path, role: str) -> str:
    try:
        with path.open(encoding="utf-8", newline="") as stream:
            return stream.read()
    except (OSError, UnicodeError, ValueError):
        raise ValidationError(f"{role}: expected a readable UTF-8 file") from None


def parse_case(metadata: str, key_csv: str) -> Case:
    case_id, revision, sources = read_metadata(metadata)
    key = {}
    header = ["task", "before_ist", "expected_ist", "source_id"]
    for location, task, fields in records(csv_stream(key_csv), "key", header):
        before, expected, source = fields
        if source not in sources:
            raise ValidationError(f"{location} source_id: unknown source")
        key[task] = Expectation(
            timestamp(before, f"{location} before_ist"),
            timestamp(expected, f"{location} expected_ist"),
            source,
        )
    return Case(case_id, revision, key)


def observations(text: str, role: str, column: str) -> dict[str, str | None]:
    times = {}
    for location, task, fields in records(csv_stream(text), role, ["task", column]):
        value = fields[0]
        times[task] = None if value == "REVIEW" else timestamp(value, f"{location} {column}")
    return times


def csv_stream(text: str) -> StringIO:
    return StringIO(text.removeprefix("\ufeff"), newline="")


def parse_answers(text: str) -> Answers:
    return Answers(observations(text, "answers", "answer_ist"))


def parse_register(text: str) -> Register:
    return Register(observations(text, "register", "active_task_ist"))


def load_case(directory: Path) -> Case:
    return parse_case(
        read_text(directory / "case.json", "case metadata"),
        read_text(directory / "key.csv", "key"),
    )


def load_answers(path: Path) -> Answers:
    return parse_answers(read_text(path, "answers"))


def load_register(path: Path) -> Register:
    return parse_register(read_text(path, "register"))
