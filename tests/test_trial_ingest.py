import json
import runpy
from pathlib import Path

import pytest

SCRIPT = runpy.run_path(str(Path(__file__).resolve().parents[1] / "scripts/ingest_trial.py"))


def issue(receipt: dict[str, object], number: int = 42) -> dict[str, object]:
    return {
        "url": SCRIPT["ISSUE_URL"] + str(number),
        "number": number,
        "body": "Outside the receipt, this is ignored.\n```json\n" + json.dumps(receipt) + "\n```",
        "author": {"login": "not-kept"},
    }


def receipt() -> dict[str, object]:
    return {
        "schema": "markflip-trial-receipt/v1", "publicationConsent": True,
        "origin": "Community self-reported", "caseId": "mhi-amended",
        "boundary": "answer", "status": "FAIL", "correct": 2, "total": 3,
        "reviewCount": 1, "tool": "Other", "delivery": "fresh", "run": 1,
        "elapsedSeconds": None, "appVersion": "0.1.0",
    }


def test_ingest_deduplicates_and_keeps_only_receipt(tmp_path: Path) -> None:
    path = tmp_path / "ledger.json"
    path.write_text('{"schema":"markflip-trial-ledger/v1","runs":[]}', encoding="utf-8")
    row = SCRIPT["from_issue"](issue(receipt()))
    SCRIPT["append_trial"](path, row)
    SCRIPT["append_trial"](path, SCRIPT["from_issue"](issue(receipt(), 41)))
    original = path.read_text(encoding="utf-8")
    assert [entry["issue"] for entry in json.loads(original)["runs"]] == [41, 42]
    assert "not-kept" not in original
    with pytest.raises(ValueError, match="already"):
        SCRIPT["append_trial"](path, row)
    assert path.read_text(encoding="utf-8") == original
    assert not path.with_suffix(".lock").exists()


@pytest.mark.parametrize("change", [
    {"private_url": "https://example.org/secret"},
    {"tool": "somebody@example.org"},
    {"publicationConsent": False},
    {"origin": "Simulated"},
    {"caseId": "../../private"},
    {"correct": 4},
    {"status": "PASS"},
    {"elapsedSeconds": float("nan")},
])
def test_reject_unsupported_or_unconsented_receipts(change: dict[str, object]) -> None:
    with pytest.raises(ValueError):
        SCRIPT["from_issue"](issue({**receipt(), **change}))


def test_crlf_with_surrounding_notes_and_repeat_receipts(tmp_path: Path) -> None:
    ledger = tmp_path / "ledger.json"
    ledger.write_text('{"schema":"markflip-trial-ledger/v1","runs":[]}', encoding="utf-8")
    first, repeat = receipt(), {**receipt(), "run": 2}
    for number, data in [(42, first), (43, repeat)]:
        export = issue(data, number)
        export["body"] = (
            "My notes before the receipt.\r\n\r\n  ~~~~JSON\r\n"
            + json.dumps(data, indent=2).replace("\n", "\r\n")
            + "\r\n  ~~~~\r\nMy notes after it."
        )
        SCRIPT["append_trial"](ledger, SCRIPT["from_issue"](export))
    assert [entry["receipt"] for entry in json.loads(ledger.read_bytes())["runs"]] == [first, repeat]
    assert "My notes" not in ledger.read_text(encoding="utf-8")


def test_reject_multiple_receipts_and_duplicate_json_keys() -> None:
    export = issue(receipt())
    with pytest.raises(ValueError, match="exactly one"):
        SCRIPT["from_issue"]({**export, "body": f'{export["body"]}\n{export["body"]}'})
    with pytest.raises(ValueError, match="Duplicate JSON field"):
        SCRIPT["from_issue"]({**export, "body": str(export["body"]).replace('"run": 1', '"run": 1, "run": 2')})


def test_rest_issue_requires_matching_repository_and_number() -> None:
    data = issue(receipt())
    api = "https://api.github.com/repos/parthkharat20/IRYS---MarkUp/issues/42"
    rest = {**data, "html_url": data["url"], "url": api}
    assert SCRIPT["from_issue"](rest) == SCRIPT["from_issue"](data)
    for bad in [{"url": api + "0"}, {"html_url": "https://example.org/42"},
                {"url": api.replace("parthkharat20", "other")}, {"pull_request": {}}]:
        with pytest.raises(ValueError):
            SCRIPT["from_issue"]({**rest, **bad})


@pytest.mark.parametrize(("status", "correct"), [("PASS", 1), ("FAIL", 0)])
def test_field_review_cannot_be_pass_or_fail(status: str, correct: int) -> None:
    field = {**receipt(), "boundary": "field", "caseId": "own-public-pdf", "total": 1,
             "status": status, "correct": correct}
    with pytest.raises(ValueError):
        SCRIPT["validate_receipt"](field)
    SCRIPT["validate_receipt"]({**field, "reviewCount": 0})
    SCRIPT["validate_receipt"]({**field, "status": "REVIEW", "correct": 0})
