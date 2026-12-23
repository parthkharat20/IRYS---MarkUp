"""Reproduce the dated tender sample from exact issuer files and simulated registers."""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
import subprocess
import sys
from datetime import datetime
from pathlib import Path
from typing import Literal, TypedDict

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "benchmarks/tender-audit"
CAPTURE = ROOT / "examples/field/capture.py"
EXPECTED_FINDINGS = {
    ("barc", "register"): {"physical_deposit": ["STALE_TASK"]},
    ("barc", "register-reviewed"): {},
    ("bmc", "register"): {},
    ("wb", "register"): {"question_cutoff": ["ANSWER_REVIEW"]},
}

Layout = Literal["dash", "dot", "row-clock", "dot-at"]


class Selector(TypedDict):
    task: str
    row: str
    column: int


class Source(TypedDict):
    sha256: str
    page: int
    layout: Layout
    selectors: list[Selector]


def format_time(text: str, layout: Layout, row_label: str) -> str:
    """Convert the extracted cell and, where printed there, the row's clock."""
    if "~~" in text:
        # Do not assume a neighbouring clock survived a cancellation.
        return "REVIEW"
    if layout == "dash":
        time = datetime.strptime(text, "%d-%m-%Y, %H:%M:%S")
        if time.second:
            return "REVIEW"
    elif layout == "dot":
        time = datetime.strptime(" ".join(text.lower().split()), "%d.%m.%Y upto %H.%M hrs")
    elif layout == "dot-at":
        time = datetime.strptime(" ".join(text.split()), "%d.%m.%Y at %I:%M %p")
    elif layout == "row-clock":
        clocks = re.findall(r"(\d{1,2})(?:\.(\d{2}))?\s*([ap]m)\b", row_label.lower())
        if len(clocks) != 1:
            return "REVIEW"
        hour, minute, period = clocks[0]
        time = datetime.strptime(f"{text} {hour}:{minute or '00'} {period}", "%d/%m/%Y %I:%M %p")
    else:
        raise ValueError("unsupported layout")
    return time.strftime("%Y-%m-%d %H:%M")


def capture_answers(source: Path, config: Source, output: Path) -> None:
    with output.open("x", encoding="utf-8", newline="") as stream:
        writer = csv.writer(stream)
        writer.writerow(("task", "answer_ist"))
        for selection in config["selectors"]:
            task, label, column = selection["task"], selection["row"], selection["column"]
            run = subprocess.run(
                [
                    sys.executable, str(CAPTURE), "--pdf", str(source),
                    "--page", str(config["page"]), "--row", label,
                    "--column", str(column), "--field-id", task,
                    "--preserve-strikes", "--fold-whitespace",
                ],
                capture_output=True, text=True, check=False,
            )
            if run.returncode != 0:
                raise RuntimeError(f"{source.stem}/{task}: {run.stderr.strip()}")
            observed = json.loads(run.stdout)
            (output.parent / f"{source.stem}-{task}.json").write_text(run.stdout)
            answer = "REVIEW"
            if observed["mapping"] == "unique":
                try:
                    answer = format_time(observed["text"], config["layout"], label)
                except ValueError:
                    pass
            if answer == "REVIEW":
                print(source.stem, task, observed["mapping"], "REVIEW")
            writer.writerow((task, answer))


def replay(case: str, register: str, answers: Path, output: Path) -> None:
    folder = DATA / case
    run = subprocess.run(
        [
            str(Path(sys.executable).with_name("markflip")), "evaluate", "--case", str(folder),
            "--answers", str(answers), "--register", str(folder / f"{register}.csv"),
            "--origin", "simulated",
        ],
        capture_output=True, text=True, check=False,
    )
    expected = EXPECTED_FINDINGS[(case, register)]
    if run.returncode != int(bool(expected)):
        raise RuntimeError(f"{case}/{register}: unexpected exit {run.returncode} {run.stderr}")
    report = json.loads(run.stdout)
    actual = {task["task"]: task["findings"] for task in report["tasks"] if task["findings"]}
    if actual != expected:
        raise RuntimeError(f"{case}/{register}: unexpected findings {actual}")
    output.write_text(run.stdout, encoding="utf-8")
    print(case, register, report["summary"], actual, "exit", run.returncode)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sources", type=Path, help="folder with the four exact issuer PDFs")
    parser.add_argument("output", type=Path, help="a new directory for results")
    args = parser.parse_args()
    configs: dict[str, Source] = json.loads((DATA / "sources.json").read_text(encoding="utf-8"))
    for case, config in configs.items():
        source = args.sources / f"{case}.pdf"
        with source.open("rb") as stream:
            digest = hashlib.file_digest(stream, "sha256").hexdigest()
        if digest != config["sha256"]:
            parser.error(f"{source.name} changed; review and version the new revision before scoring")

    args.output.mkdir(mode=0o700)
    for case, config in configs.items():
        answers = args.output / f"{case}-answers.csv"
        capture_answers(args.sources / f"{case}.pdf", config, answers)
        for case_id, register in EXPECTED_FINDINGS:
            if case_id == case:
                replay(case, register, answers, args.output / f"{case}-{register}.json")


if __name__ == "__main__":
    main()
