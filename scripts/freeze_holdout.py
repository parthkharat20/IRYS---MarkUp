"""Freeze a completed privately held second-reviewer key."""

import argparse
import csv
import hashlib
import io
import json
import re
from datetime import UTC, datetime
from pathlib import Path

FIELDS = ["case_id", "field_id", "source_sha256", "page", "expected", "reviewer_alias"]


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("key", type=Path)
    parser.add_argument("receipt", type=Path)
    args = parser.parse_args()
    raw = args.key.read_bytes()
    table = csv.DictReader(io.StringIO(raw.decode("utf-8")))
    rows = list(table)
    if table.fieldnames != FIELDS or not rows:
        parser.error("use the holdout template with completed rows")
    ids: set[tuple[str, str]] = set()
    for row in rows:
        if None in row or any(not (row.get(name) or "").strip() for name in FIELDS):
            parser.error("every row requires all six values")
        if not re.fullmatch("[0-9a-f]{64}", row["source_sha256"]):
            parser.error("invalid source SHA-256")
        if not re.fullmatch("[1-9][0-9]*", row["page"]):
            parser.error("invalid source page")
        pair = (row["case_id"], row["field_id"])
        if pair in ids:
            parser.error("duplicate case and field")
        ids.add(pair)
    with args.receipt.open("x", encoding="utf-8") as receipt:
        json.dump({
            "version": 1,
            "key_sha256": hashlib.sha256(raw).hexdigest(),
            "frozen_utc": datetime.now(UTC).isoformat(),
            "fields": len(rows),
            "documents": len({row["source_sha256"] for row in rows}),
        }, receipt, indent=2)
        receipt.write("\n")


if __name__ == "__main__":
    main()
