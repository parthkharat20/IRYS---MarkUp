"""Offline repository smoke check. Does not run the planned MarkFlip application."""

from __future__ import annotations

import csv
import hashlib
import json
import re
import sys
from collections import Counter
from datetime import datetime
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
VISUAL = ROOT / "benchmarks/visual"
PUBLIC = ROOT / "benchmarks/public"
REPORTS = ROOT / "contracts/examples"
REQUIRED = (
    "README.md", "NEXT.md", "AGENTS.md", "CLAUDE.md", "GEMINI.md",
    "SECURITY.md", "CONTRIBUTING.md", "LICENSE", "Makefile", "pyproject.toml",
    ".nvmrc", ".python-version", ".editorconfig", ".gitignore", ".gitattributes",
    ".github/workflows/foundation.yml", ".github/copilot-instructions.md",
    "docs/ARCHITECTURE.md", "docs/DEVELOPMENT.md", "docs/EVALUATION.md",
    "docs/PRODUCT.md", "docs/REVIEW.md", "docs/ROADMAP.md", "docs/SUBMISSION.md",
    "docs/decisions/0001-local-core.md", "benchmarks/README.md", "benchmarks/SOURCES.md",
    "benchmarks/run-log.template.csv", "tests/README.md", "contracts/README.md",
    "contracts/report.schema.json", "apps/api/README.md", "apps/web/README.md",
    "packages/core/README.md", ".env.example",
)


def require(ok: bool, message: str) -> None:
    if not ok:
        raise ValueError(message)


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def check_docs() -> None:
    for name in REQUIRED:
        require(bool(read(ROOT / name).strip()), f"Empty file {name}")
    require("@AGENTS.md" in read(ROOT / "CLAUDE.md"), "Missing shared instructions import")
    docs = [ROOT / name for name in REQUIRED if name.endswith(".md")]
    docs.extend((ROOT / ".github").rglob("*.md"))
    links = 0
    for doc in sorted(set(docs)):
        content = read(doc)
        require(re.search(r"^#{1,3} .+", content, re.MULTILINE) is not None,
                f"Missing Markdown heading in {doc.name}")
        for raw in re.findall(r"\[[^\]\n]*\]\(([^)\n]+)\)", content):
            url = urlsplit(raw)
            if url.scheme or url.netloc or not url.path:
                continue
            dest = (doc.parent / unquote(url.path)).resolve()
            require(ROOT in dest.parents, f"Link outside project in {doc.name}")
            require(dest.exists(), f"Missing link from {doc.name} to {raw}")
            # Catch case-only mistakes even on a case-insensitive filesystem.
            here = ROOT
            for part in dest.relative_to(ROOT).parts:
                require(part in {p.name for p in here.iterdir()}, f"Path case mismatch in {raw}")
                here = here / part
            links += 1
    print(f"OK  {len(set(docs))} project documents, {links} local links")


def check_config() -> None:
    env = dict(
        line.split("=", 1)
        for line in read(ROOT / ".env.example").splitlines()
        if line and not line.startswith("#")
    )
    for key, value in (("ALLOW_NETWORK", "false"), ("ALLOW_WRITES", "false"), ("PROVIDER", "none")):
        require(env.get("MARKFLIP_" + key) == value, f"Unexpected example value for {key}")
    if sys.version_info >= (3, 11):
        import tomllib

        settings = tomllib.loads(read(ROOT / "pyproject.toml"))["tool"]
        require(settings["mypy"]["strict"] is True, "Expected strict typing")
    else:
        print("SKIP  TOML parsing needs Python 3.11 or later")
    schema = json.loads(read(ROOT / "contracts/report.schema.json"))
    require(schema["properties"]["schema_version"]["const"] == "1.0", "Check report version")
    print("OK  Example defaults and report schema version")


def rows(path: Path, header: str) -> list[dict[str, str]]:
    with path.open(encoding="utf-8", newline="") as f:
        data = csv.DictReader(f, strict=True)
        require(data.fieldnames == header.split(","), f"Header mismatch in {path.name}")
        records = list(data)
    require(bool(records), f"No records in {path.name}")
    for record in records:
        require(None not in record and all(record.values()), f"Incomplete {path.name}")
    return records


def check_examples() -> None:
    # These are committed golden files. No scoring logic or provider access here.
    samples = (("esic", "esic-stale.json", 2), ("mhi", "mhi-clean.json", 3))
    sources = read(ROOT / "benchmarks/SOURCES.md")
    for case_id, report_name, matches in samples:
        case = PUBLIC / case_id
        meta = json.loads(read(case / "case.json"))
        require(meta["case_id"] == case_id, f"Wrong case ID for {case_id}")
        require(meta["timezone"] == "Asia/Kolkata", "Unexpected timezone")
        require(all(s in sources for s in meta["source_ids"]), "Unknown source")
        require("STEP 2" in read(case / "prompts.txt"), f"Missing second prompt in {case_id}")
        key = rows(case / "key.csv", "task,before_ist,expected_ist,source_id")
        labels = {r["task"] for r in key}
        require(len(labels) == len(key) == 3, f"Unexpected task list for {case_id}")
        require(all(r["source_id"] in meta["source_ids"] for r in key), "Unlisted source")
        # Compare literal fixture values with the golden JSON without computing a verdict.
        tables = {"key": {row["task"]: row for row in key}}
        for filename, field in (("answers.csv", "answer_ist"), ("register.csv", "active_task_ist")):
            obs = rows(case / filename, "task," + field)
            require(Counter(r["task"] for r in obs) == Counter(labels), f"Task IDs in {filename}")
            tables[filename] = {row["task"]: row for row in obs}
        report = json.loads(read(REPORTS / report_name))
        require(report["case_id"] == case_id, f"Wrong report {report_name}")
        require(report["revision"] == meta["revision"], f"Old revision in {report_name}")
        require(report["origin"] == "simulated", "Example must be labelled simulated")
        require([r["task"] for r in report["tasks"]] == sorted(labels), "Report task IDs")
        for row in report["tasks"]:
            task = row["task"]
            source_id = tables["key"][task]["source_id"]
            require(row["source_id"] == source_id, f"Source mismatch for {task}")
            for table, column, prop in (
                ("key", "before_ist", "before"),
                ("key", "expected_ist", "expected"),
                ("answers.csv", "answer_ist", "answer"),
                ("register.csv", "active_task_ist", "active"),
            ):
                value = tables[table][task][column]
                datetime.strptime(value, "%Y-%m-%d %H:%M")
                timestamp = value.replace(" ", "T") + ":00+05:30"
                require(row[prop] == timestamp, f"Inconsistent {case_id} {task} {prop}")
        expected = {"total": 3, "answers_correct": 3, "fully_correct": matches}
        require(report["summary"] == expected, f"Changed control totals in {report_name}")
    print("OK  Two public case definitions and two simulated reports")


def check_visual() -> None:
    pairs = rows(VISUAL / "pairs.csv", "id,test,left,right,question,expect_left,expect_right")
    counts = Counter(r["test"] for r in pairs)
    require(counts == {"change": 12, "cosmetic": 12, "ambiguous": 6}, "Visual group sizes")
    require(len({(r["id"], r["test"]) for r in pairs}) == len(pairs), "Duplicate visual pair")
    paths = {r[key] for r in pairs for key in ("left", "right")}
    actual = {p.relative_to(VISUAL).as_posix() for p in (VISUAL / "cases").rglob("*.pdf")}
    require(len(paths) == 42 and paths == actual, "Missing or unreferenced visual files")
    records = read(VISUAL / "SHA256SUMS").splitlines()
    checks = dict(line.split("  ", 1)[::-1] for line in records)
    require(len(records) == len(checks) and set(checks) == paths | {"pairs.csv"}, "Checksum list")
    for name, expected in checks.items():
        file = (VISUAL / name).resolve()
        require(VISUAL in file.parents, "Path escaped visual fixtures")
        require(hashlib.sha256(file.read_bytes()).hexdigest() == expected, f"Changed file {name}")
    print("OK  42 fictional PDFs, 30 pair definitions and 43 checksums")


def main() -> int:
    if sys.version_info < (3, 9):
        print("Use Python 3.9 or later.", file=sys.stderr)
        return 1
    try:
        check_docs()
        check_config()
        check_examples()
        check_visual()
    except (OSError, ValueError, KeyError, TypeError, csv.Error) as exc:
        print(f"Foundation check failed: {exc}", file=sys.stderr)
        return 1
    print("Foundation checks passed. No product or AI tests were run.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
