"""Run a local rule-based importer against a new, offline Todoman directory."""

import argparse
import io
import json
import os
import re
import subprocess
import sys
from datetime import UTC, datetime, timedelta
from importlib.metadata import version
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

import pdfplumber
from icalendar import Calendar

from .source import capture, digest, sources

IST = ZoneInfo("Asia/Kolkata")
STAMP = "%Y-%m-%d %H:%M"


def interpret(notice: bytes, amendment: Path | None) -> dict[str, str]:
    with pdfplumber.open(io.BytesIO(notice)) as pdf:
        text = pdf.pages[0].extract_text()
    deadlines = {}
    for task, field, label in (
        ("bid_due", "bid-due", "Bid Due Date"),
        ("technical_open", "opening", "Opening of Technical Bids"),
    ):
        [(clock, date)] = re.findall(
            rf"^{label} (\d\d:\d\d) HRS IST on (\d{{2}}/\d{{2}}/\d{{4}})$", text, re.M
        )
        deadline = datetime.strptime(f"{date} {clock}", "%d/%m/%Y %H:%M")
        if amendment:
            cell = json.loads(capture(amendment, field, True))
            if cell["mapping"] != "unique":
                raise ValueError("Ambiguous amendment row")
            tokens = cell["text"].split()
            tokens.remove(deadline.strftime("~~%d-%m-%Y~~"))
            [replacement] = tokens
            deadline = datetime.strptime(f"{replacement} {clock}", "%d-%m-%Y %H:%M")
        deadlines[task] = deadline
    deadlines["internal_check"] = deadlines["bid_due"] - timedelta(days=7)
    return {task: value.strftime(STAMP) for task, value in deadlines.items()}


class Workspace:
    """A fresh, local-only store with no user config, sync targets or notifications."""

    def __init__(self, folder: Path) -> None:
        self.folder = folder.resolve()
        if any(char in str(self.folder) for char in "*?["):
            raise ValueError("Choose a store path without wildcard characters")
        self.store = self.folder / "lists" / "tasks"
        self.store.mkdir(parents=True)
        self.config = self.folder / "config.py"
        self.config.write_text(
            f"path = {str(self.store.parent / '*')!r}\n"
            f"cache_path = {str(self.folder / 'cache')!r}\n"
            "default_list = 'tasks'\n"
        )

    def cli(self, *args: str) -> Any:
        command = [
            str(Path(sys.executable).with_name("todo")),
            "-c",
            str(self.config),
            "--porcelain",
            *args,
        ]
        return json.loads(
            subprocess.check_output(
                command,
                timeout=10,
                cwd=self.folder,
                env={"HOME": str(self.folder), "TZ": IST.key, "PATH": os.defpath},
            )
        )

    def deliver(self, times: dict[str, str], skip_unchanged: bool) -> None:
        rows = self.cli("list")
        current = {item["summary"]: item for item in rows}
        if len(current) != len(rows):
            raise ValueError("Duplicate task identifiers")
        for task, stamp in times.items():
            epoch = datetime.strptime(stamp, STAMP).replace(tzinfo=IST).timestamp()
            previous = current.get(task)
            if skip_unchanged and previous and previous["due"] == epoch:
                continue
            action, target = ("edit", str(previous["id"])) if previous else ("new", task)
            self.cli(action, "--priority", "0", "--due", str(int(epoch)), target)

    def export(self) -> dict[str, Any]:
        # Read the native files from disk after the writer exits. Never retain the host in UID.
        records = []
        for path in sorted(self.store.glob("*.ics")):
            raw = path.read_bytes()
            [component] = Calendar.from_ical(raw).walk("VTODO")
            due = component.decoded("DUE")
            if not isinstance(due, datetime) or due.tzinfo is None or due.second or due.microsecond:
                raise ValueError("Expected a timezone-aware due time at minute precision")
            records.append(
                dict(
                    task=str(component["SUMMARY"]),
                    status=str(component["STATUS"]),
                    due_utc=due.astimezone(UTC).isoformat(),
                    sequence=int(str(component["SEQUENCE"])),
                    uid_sha256=digest(str(component["UID"]).encode()),
                    file_sha256=digest(raw),
                )
            )
        return dict(read_utc=datetime.now(UTC).isoformat(), native=records, export=self.cli("list"))


def run(folder: Path, out: Path, skip_unchanged: bool) -> None:
    data = sources(folder)
    out.mkdir(mode=0o700, parents=True, exist_ok=False)
    amendment = out / "addendum.pdf"
    amendment.write_bytes(data["addendum"])
    stages = {}
    for name, steps in (("fresh", ["fresh"]), ("sequence", ["original", "update", "repeat"])):
        store = Workspace(out / name)
        for step in steps:
            times = interpret(data["notice"], None if step == "original" else amendment)
            store.deliver(times, skip_unchanged)
            stages[step] = {"importer": times, **store.export()}
    result: dict[str, Any] = {
        "workflow": "local rules, owner-run",
        "todoman": version("todoman"),
        "sources": {k: digest(v) for k, v in data.items()},
        "stages": stages,
    }
    if skip_unchanged:
        result["skip_unchanged"] = True
    (out / "destination.json").write_text(json.dumps(result, indent=2) + "\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("issuer", type=Path)
    parser.add_argument("new_folder", type=Path)
    parser.add_argument("--skip-unchanged", action="store_true")
    args = parser.parse_args()
    run(args.issuer, args.new_folder, args.skip_unchanged)
