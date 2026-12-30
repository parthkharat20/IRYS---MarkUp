"""Run a controlled extraction comparison on one hash-pinned Ministry addendum."""

import argparse
import io
import json
import re
import subprocess
from importlib.metadata import version
from pathlib import Path
from typing import Any

import pdfplumber
from PIL import ImageChops
from pypdf import PdfReader, PdfWriter
from pypdf.generic import ContentStream

from .source import ROOT, ROWS, capture, digest, sources

ARMS = ("issuer", "reexport", "without-lines", "without-old")
ASSERTIONS = {"bid-due": "mhi-bid", "opening": "mhi-opening", "release": "mhi-fixed"}
# The two original date baselines on this revision only. Coordinates are points from top left.
REGIONS = [(447, 518, 506, 531), (447, 546, 506, 559)]


def derivative(data: bytes, arm: str) -> bytes:
    if arm not in ARMS[1:]:
        raise ValueError("Unknown experimental arm")
    writer = PdfWriter(clone_from=PdfReader(io.BytesIO(data)))
    page = writer.pages[0]
    content = page.get_contents()
    if content is None:
        raise ValueError("Missing page stream")
    stream = content.get_data()
    if arm != "reexport":
        stream, lines = re.subn(
            rb"448\.3 (?:315\.89|287\.81) 56\.04 0\.59998 re\r\nf\*\r\n", b"", stream
        )
        if lines != 2:
            raise ValueError("Unexpected strike geometry")
    if arm == "without-old":
        # Remove the actual glyph drawing commands. No white overlays or coordinate shifts.
        stream, tokens = re.subn(
            rb"((?:313\.37|285\.29) Tm\r\n0 G\r\n)\[<[0-9A-F]+>\] TJ", rb"\g<1>[] TJ", stream
        )
        if tokens != 11:
            raise ValueError("Unexpected text geometry")
    edited = ContentStream(None, writer)
    edited.set_data(stream)
    page.replace_contents(edited)
    output = io.BytesIO()
    writer.write(output)
    return output.getvalue()


def compare_pages(original: bytes, data: bytes, arm: str) -> list[list[int]]:
    with pdfplumber.open(io.BytesIO(original)) as left, pdfplumber.open(io.BytesIO(data)) as right:
        [before], [after] = left.pages, right.pages
        if before.bbox != after.bbox or before.rotation != after.rotation:
            raise ValueError("Page geometry changed")

        def positions(page: Any, exclude: bool) -> list[tuple[str, float, float]]:
            return [
                (c["text"], c["x0"], c["top"])
                for c in page.chars
                if c["text"].strip()
                and not (
                    exclude
                    and any(
                        x <= c["x0"] < end and y <= c["top"] < bottom
                        for x, y, end, bottom in REGIONS
                    )
                )
            ]

        if positions(before, arm == "without-old") != positions(after, False):
            raise ValueError("Unexpected change to text or glyph positions")
        diff = ImageChops.difference(
            before.to_image(resolution=144).original, after.to_image(resolution=144).original
        )
        changes = []
        if arm in ("without-old", "without-lines"):
            for x, y, end, bottom in REGIONS:
                box = (x * 2, y * 2, end * 2, bottom * 2)
                bounds = diff.crop(box).getbbox()
                if not bounds:
                    raise ValueError("Missing rendered change")
                changes.append([v + box[i % 2] for i, v in enumerate(bounds)])
                diff.paste(0, box)
        if diff.getbbox():
            raise ValueError("Unexpected visual change outside target")
        return changes


def measure(path: Path, field: str, marks: bool) -> dict[str, Any]:
    key = json.loads((ROOT / f"benchmarks/field/{ASSERTIONS[field]}.json").read_text())
    # Bind a private copy to the derivative. All reviewed values and policies stay fixed.
    key["sourceSha256"] = digest(path.read_bytes())
    observation = capture(path, field, marks)
    test = path.parent / f"{field}.json"
    test.write_text(json.dumps(key, indent=2) + "\n")
    obs = path.parent / f"{field}-{'strike' if marks else 'plain'}.json"
    obs.write_bytes(observation)
    run = subprocess.run(
        [
            "node",
            str(ROOT / "apps/web/probe/build/cli/main.js"),
            "check",
            "--pdf",
            str(path),
            "--observation",
            str(obs),
            "--assertion",
            str(test),
        ],
        check=False,
        stdout=subprocess.PIPE,
        timeout=10,
    )
    if run.returncode not in (0, 1, 3):
        raise ValueError("Invalid field comparison")
    result = json.loads(run.stdout)
    return {
        "field": field,
        "marks": marks,
        "cell": json.loads(observation)["text"],
        **{k: result[k] for k in ("status", "reason", "observationSha256", "assertionSha256")},
    }


def run(folder: Path, out: Path) -> None:
    inputs = sources(folder)
    data = inputs["addendum"]
    out.mkdir(mode=0o700, parents=True, exist_ok=False)
    arms = {}
    for arm in ARMS:
        pdf = data if arm == "issuer" else derivative(data, arm)
        path = out / arm / "addendum.pdf"
        path.parent.mkdir()
        path.write_bytes(pdf)
        changes = compare_pages(data, pdf, arm)
        arms[arm] = {
            "sha256": digest(pdf),
            "changed_bounds_144dpi": changes,
            "checks": [measure(path, field, marks) for field in ROWS for marks in (False, True)],
        }
    report = {
        "tools": {k: version(k) for k in ("pdfplumber", "pypdf", "pypdfium2")},
        "notice_sha256": digest(inputs["notice"]),
        "arms": arms,
    }
    (out / "pdf.json").write_text(json.dumps(report, indent=2) + "\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("issuer", type=Path)
    parser.add_argument("new_folder", type=Path)
    args = parser.parse_args()
    run(args.issuer, args.new_folder)
