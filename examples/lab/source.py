"""Inputs and table selectors for the Ministry experiment. No access to answer keys."""

import hashlib
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ROWS = {
    "bid-due": "Bid Due Date",
    "opening": "Opening of Technical Bid",
    "release": "Release of RFP",
}


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sources(folder: Path) -> dict[str, bytes]:
    manifest = json.loads((ROOT / "benchmarks/hosted-suite/cases.json").read_text())
    inputs = {}
    for name, spec in zip(("notice", "addendum"), manifest["mhi-amended"]["sources"], strict=True):
        path = folder / f"{name}.pdf"
        if not path.is_file() or path.is_symlink() or path.stat().st_size > 8 * 1024**2:
            raise ValueError(f"Expected regular local file {path.name} under 8 MiB")
        data = path.read_bytes()
        if digest(data) != spec["sha256"]:
            raise ValueError(f"Wrong issuer revision for {path.name}")
        inputs[name] = data
    return inputs


def capture(pdf: Path, field: str, marks: bool) -> bytes:
    command = [
        sys.executable,
        str(ROOT / "examples/field/capture.py"),
        "--pdf",
        str(pdf),
        "--page",
        "1",
        "--row",
        ROWS[field],
        "--column",
        "7",
        "--field-id",
        field,
    ]
    if marks:
        command.append("--preserve-strikes")
    return subprocess.check_output(command, timeout=15)
