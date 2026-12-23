import hashlib
import json
import subprocess
import sys
from pathlib import Path
from typing import Any

import pytest

ROOT = Path(__file__).resolve().parents[2]
CAPTURE = ROOT / "examples/field/capture.py"


def invoke(pdf: Path, row: str, *options: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [
            sys.executable,
            str(CAPTURE),
            "--pdf",
            str(pdf),
            "--page",
            "1",
            "--row",
            row,
            "--column",
            "2",
            "--field-id",
            "neutral-field",
            *options,
        ],
        capture_output=True,
        text=True,
        check=False,
    )


def observe(pdf: Path, row: str, *options: str) -> dict[str, Any]:
    result = invoke(pdf, row, *options)
    assert result.stderr == ""
    assert result.returncode == 0
    data: dict[str, Any] = json.loads(result.stdout)
    assert data["sourceSha256"] == hashlib.sha256(pdf.read_bytes()).hexdigest()
    assert data["textSha256"] == hashlib.sha256(data["text"].encode()).hexdigest()
    return data


def write_pdf(path: Path, drawing: str, *, pages: int = 1) -> None:
    stream = drawing.encode("ascii")
    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        f"<< /Type /Pages /Kids [{' '.join(f'{n} 0 R' for n in range(5, 5 + pages))}] "
        f"/Count {pages} >>".encode(),
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
        f"<< /Length {len(stream)} >>\nstream\n".encode() + stream + b"\nendstream",
        *[
            b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 420 420] "
            b"/Resources << /Font << /F1 3 0 R >> >> /Contents 4 0 R >>"
        ]
        * pages,
    ]
    pdf = b"%PDF-1.4\n"
    offsets = [0]
    for number, obj in enumerate(objects, 1):
        offsets.append(len(pdf))
        pdf += f"{number} 0 obj\n".encode() + obj + b"\nendobj\n"
    xref = f"xref\n0 {len(offsets)}\n0000000000 65535 f \n"
    xref += "".join(f"{offset:010d} 00000 n \n" for offset in offsets[1:])
    trailer = f"trailer << /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{len(pdf)}\n%%EOF\n"
    path.write_bytes(pdf + (xref + trailer).encode())


@pytest.fixture
def schedule(tmp_path: Path) -> Path:
    pdf = tmp_path / "schedule.pdf"
    drawing = "\n".join(
        [f"{x} 250 m {x} 380 l S" for x in (30, 200, 390)]
        + [f"30 {y} m 390 {y} l S" for y in (250, 270, 293, 317, 380)]
        + [
            "BT /F1 12 Tf 40 350 Td (Permit Deadline) Tj ET",
            "BT /F1 12 Tf 210 355 Td (21-04-2027) Tj ET",
            "210 359 m 274 359 l S",
            "BT /F1 12 Tf 210 332 Td (14-04-2027) Tj ET",
            "210 330 m 274 330 l S",
            "BT /F1 12 Tf 40 304 Td (Facility Tour) Tj ET",
            "BT /F1 12 Tf 210 304 Td (14-04-2027) Tj ET",
            "205 308 m 385 308 l S",  # Long rule across the adjacent cell's text.
            "BT /F1 12 Tf 40 281 Td (Repeated Label) Tj ET",
            "BT /F1 12 Tf 210 281 Td (14-04-2027) Tj ET",
            "BT /F1 12 Tf 40 258 Td (See Permit Deadline for details) Tj ET",
            *[f"{x} 195 m {x} 225 l S" for x in (30, 200, 390)],
            *[f"30 {y} m 390 {y} l S" for y in (195, 225)],
            "BT /F1 12 Tf 40 209 Td (Repeated Label) Tj ET",
            "BT /F1 12 Tf 210 209 Td (18-07-2027) Tj ET",
        ]
    )
    write_pdf(pdf, drawing)
    return pdf


def test_neutral_mapping_preserves_both_values_and_declines_duplicates(schedule: Path) -> None:
    revision = observe(schedule, "Permit Deadline")
    assert (revision["mapping"], revision["text"]) == ("unique", "21-04-2027\n14-04-2027")
    assert revision == observe(schedule, "Permit Deadline")
    repeated = observe(schedule, "Repeated Label")
    assert (repeated["mapping"], repeated["text"]) == ("ambiguous", "")
    missing = observe(schedule, "Permit")
    assert (missing["mapping"], missing["text"]) == ("missing", "")
    outside_column = observe(schedule, "Permit Deadline", "--column", "3")
    assert outside_column["mapping"] == "missing"


def test_wrapped_labels_are_opt_in_and_require_unique_matches(schedule: Path) -> None:
    assert observe(schedule, "Permit\n Deadline")["mapping"] == "missing"
    folded = observe(schedule, "Permit\n Deadline", "--fold-whitespace")
    exact = observe(schedule, "Permit Deadline")
    assert folded["mapping"] == "unique" and folded["text"] == exact["text"]
    assert folded["configSha256"] != exact["configSha256"]
    assert observe(schedule, "Repeated\nLabel", "--fold-whitespace")["mapping"] == "ambiguous"
    assert observe(schedule, "Permit", "--fold-whitespace")["mapping"] == "missing"


def test_only_short_stroke_crossing_text_marks_deletion(schedule: Path) -> None:
    changed = observe(schedule, "Permit Deadline", "--preserve-strikes")
    assert (changed["mapping"], changed["text"]) == ("unique", "~~21-04-2027~~\n14-04-2027")
    assert changed["format"] == "strike"
    adjacent = observe(schedule, "Facility Tour", "--preserve-strikes")
    assert (adjacent["mapping"], adjacent["text"]) == ("unique", "14-04-2027")
    baseline = observe(schedule, "Permit Deadline")
    assert baseline["format"] == "plain"
    assert changed["configSha256"] != baseline["configSha256"]


def test_raw_capture_is_private_and_leaves_observation_unchanged(
    schedule: Path, tmp_path: Path
) -> None:
    raw_path = tmp_path / "capture.json"
    observed = observe(schedule, "Permit Deadline", "--raw-output", str(raw_path))
    assert observed == observe(schedule, "Permit Deadline")
    raw_bytes = raw_path.read_bytes()
    raw = json.loads(raw_bytes)
    assert raw["observation"] == observed
    assert "Facility Tour" in raw["raw"]["pageText"]
    assert raw["raw"]["matches"][0][3] == observed["text"]
    assert raw_path.stat().st_mode & 0o077 == 0
    collision = invoke(schedule, "Permit Deadline", "--raw-output", str(raw_path))
    assert collision.returncode == 2 and collision.stdout == ""
    assert raw_path.read_bytes() == raw_bytes


def test_page_and_resource_errors_emit_no_observation(tmp_path: Path, schedule: Path) -> None:
    blank = tmp_path / "blank.pdf"
    write_pdf(blank, "0 0 420 420 re f")
    assert observe(blank, "Unfamiliar Label")["mapping"] == "no-text"
    oversized = tmp_path / "oversized.pdf"
    with oversized.open("wb") as handle:
        handle.truncate(8 * 1024 * 1024 + 1)
    many_pages = tmp_path / "long.pdf"
    write_pdf(many_pages, "", pages=200)
    assert observe(many_pages, "Deposit", "--page", "20")["mapping"] == "no-text"
    assert invoke(many_pages, "Deposit", "--page", "21").returncode == 2
    write_pdf(many_pages, "", pages=201)
    corrupt = tmp_path / "broken.pdf"
    corrupt.write_bytes(b"%PDF-1.4\nprivate-looking data")
    for pdf, options in [
        (schedule, ("--page", "2")),
        (schedule, ("--field-id", "not an id")),
        (corrupt, ()),
        (oversized, ()),
        (many_pages, ()),
        (tmp_path, ()),
    ]:
        result = invoke(pdf, "Unfamiliar Label", *options)
        assert result.returncode == 2
        assert result.stdout == ""
        assert str(pdf) not in result.stderr
        assert "private-looking data" not in result.stderr
