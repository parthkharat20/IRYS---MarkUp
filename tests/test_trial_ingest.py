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
