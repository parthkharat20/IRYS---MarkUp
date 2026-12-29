"""Append one maintainer-verified, consented GitHub trial receipt."""
from __future__ import annotations

import argparse
import json
import math
import os
import re
import tempfile
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
TRIALS = ROOT / "benchmarks/trials"
LEDGER_SCHEMA = "markflip-trial-ledger/v1"
ISSUE_URL = "https://github.com/parthkharat20/IRYS---MarkUp/issues/"
FIELDS = {
    "schema", "publicationConsent", "origin", "caseId", "boundary", "status", "correct",
    "total", "reviewCount", "tool", "delivery", "run", "elapsedSeconds", "appVersion",
}
OPTIONS = json.loads((TRIALS / "options.json").read_text(encoding="utf-8"))
PUBLIC_CASES = json.loads(
    (ROOT / "benchmarks/hosted-suite/cases.json").read_text(encoding="utf-8")
)


def read_json(path: Path) -> Any:
    if path.stat().st_size > 1024 * 1024:
        raise ValueError("JSON input must be at most 1 MiB.")
    return json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=unique_fields)


def unique_fields(pairs: list[tuple[str, Any]]) -> dict[str, Any]:
    result: dict[str, Any] = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("Duplicate JSON field.")
        result[key] = value
    return result


def valid_int(value: Any, low: int, high: int) -> bool:
    return type(value) is int and low <= value <= high


def validate_receipt(receipt: Any) -> dict[str, Any]:
    if not isinstance(receipt, dict) or set(receipt) != FIELDS:
        raise ValueError("Receipt must contain exactly the supported fields.")
    if (
        receipt["schema"] != OPTIONS["schema"]
        or receipt["publicationConsent"] is not True
        or receipt["origin"] != "Community self-reported"
    ):
        raise ValueError("Requires a consented, nonsimulated trial receipt.")
    case = receipt["caseId"]
    boundary = receipt["boundary"]
    if (
        not isinstance(case, str)
        or (case not in PUBLIC_CASES and case != OPTIONS["caseFallback"])
        or boundary not in ("answer", "field", "state")
        or (case in PUBLIC_CASES) != (boundary == "answer")
    ):
        raise ValueError("Unknown case or boundary.")
    if (
        receipt["tool"] not in OPTIONS["tools"]
        or receipt["delivery"] not in OPTIONS["deliveries"]
        or not valid_int(receipt["run"], 1, 999)
        or not isinstance(receipt["appVersion"], str)
        or not re.fullmatch(r"[0-9]{1,4}\.[0-9]{1,4}\.[0-9]{1,4}", receipt["appVersion"])
    ):
        raise ValueError("Unsupported run metadata.")
    seconds = receipt["elapsedSeconds"]
    if seconds is not None and (type(seconds) not in (int, float)
                                or not 0 <= seconds <= 86400 or not math.isfinite(seconds)):
        raise ValueError("Elapsed seconds must be between 0 and 86400.")
    total = receipt["total"]
    correct = receipt["correct"]
    review = receipt["reviewCount"]
    if (
        not valid_int(total, 1, 1000)
        or not valid_int(correct, 0, total)
        or not valid_int(review, 0, total)
        or (boundary == "field" and total != 1)
        or (boundary == "answer" and total != len(PUBLIC_CASES[case]["fields"]))
    ):
        raise ValueError("Invalid field or task counts.")
    status = receipt["status"]
    if boundary == "field" and review != int(status == "REVIEW"):
        raise ValueError("Field review count must agree with the verdict.")
    if status == "REVIEW":
        if boundary != "field" or correct != 0 or review != 1:
            raise ValueError("Only the field check has a REVIEW verdict.")
    elif status != ("PASS" if correct == total else "FAIL"):
        raise ValueError("Verdict does not match the all-pass counts.")
    return dict(receipt)


def from_issue(issue: Any) -> dict[str, Any]:
    if not isinstance(issue, dict) or "pull_request" in issue:
        raise ValueError("Expected a GitHub issue export.")
    number = issue.get("number")
    url = issue.get("html_url", issue.get("url"))
    body = issue.get("body")
    if not valid_int(number, 1, 999999999) or url != ISSUE_URL + str(number):
        raise ValueError("Issue must belong to the MarkFlip repository.")
    if "html_url" in issue and "url" in issue:
        api_url = ISSUE_URL.replace("github.com/", "api.github.com/repos/") + str(number)
        if issue["url"] not in (url, api_url):
            raise ValueError("Issue URLs must identify the same MarkFlip issue.")
    if not isinstance(body, str):
        raise ValueError("Issue body is missing.")
    blocks = list(re.finditer(
        r"^ {0,3}(?P<fence>`{3,}|~{3,})json[ \t]*\n"
        r"(?P<body>[\s\S]*?)\n {0,3}(?P=fence)[ \t]*$",
        body.replace("\r\n", "\n"),
        re.MULTILINE | re.IGNORECASE,
    ))
    if len(blocks) != 1 or len(blocks[0]["body"]) > 4096:
        raise ValueError("Provide exactly one fenced JSON trial receipt.")
    receipt = validate_receipt(json.loads(blocks[0]["body"], object_pairs_hook=unique_fields))
    return {"issue": number, "provenance": "Community self-reported", "receipt": receipt}


def append_trial(ledger_path: Path, row: dict[str, Any]) -> None:
    lock = ledger_path.with_suffix(".lock")
    with lock.open("x", encoding="utf-8"):
        try:
            ledger = read_json(ledger_path)
            if (
                not isinstance(ledger, dict) or set(ledger) != {"schema", "runs"}
                or ledger["schema"] != LEDGER_SCHEMA or not isinstance(ledger["runs"], list)
            ):
                raise ValueError("Unsupported trial ledger schema.")
            for stored in ledger["runs"]:
                if not isinstance(stored, dict) or set(stored) != {"issue", "provenance", "receipt"}:
                    raise ValueError("Invalid existing ledger row.")
                if stored["provenance"] != "Community self-reported":
                    raise ValueError("Invalid existing provenance.")
                if not valid_int(stored["issue"], 1, 999999999):
                    raise ValueError("Invalid existing issue number.")
                validate_receipt(stored["receipt"])
                if stored["issue"] == row["issue"]:
                    raise ValueError("This issue has already been ingested.")
            ledger["runs"].append(row)
            ledger["runs"].sort(key=lambda entry: entry["issue"])
            with tempfile.NamedTemporaryFile(
                mode="w", encoding="utf-8", dir=ledger_path.parent, delete=False
            ) as file:
                pending = Path(file.name)
                try:
                    json.dump(ledger, file, indent=2, ensure_ascii=True, allow_nan=False)
                    file.write("\n")
                    file.flush()
                    os.replace(pending, ledger_path)
                finally:
                    pending.unlink(missing_ok=True)
        finally:
            lock.unlink()


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("issue", type=Path, help="GitHub issue JSON export")
    parser.add_argument("--ledger", type=Path, default=TRIALS / "ledger.json")
    parser.add_argument("--confirmed-external", action="store_true",
                        help="Maintainer verified the report came from a real outside tester")
    args = parser.parse_args()
    if not args.confirmed_external:
        parser.error("confirm the report came from a real external tester before ingesting")
    try:
        row = from_issue(read_json(args.issue))
        append_trial(args.ledger, row)
    except (OSError, ValueError) as err:
        if isinstance(err, json.JSONDecodeError):
            parser.exit(2, "Invalid issue or ledger JSON.\n")
        parser.exit(2, f"{err}\n")
    print(f"Recorded external trial issue #{row['issue']}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
