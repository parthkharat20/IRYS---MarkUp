"""Separate two-page US control. No dates or outcome labels in the reader packet."""

import argparse
import hashlib
import json
from pathlib import Path

import pdfplumber
from prepare import retrieve

HASHES = [
    "bf146680d176d029138cb749da8095c306c48a152097be76c0bf4a910b8d775e",
    "d0c8f22801d3de7ff2ab1a9ba0881a9cc2f225d6d335eafa146ea91fc882b4ad",
]
QUERY = "dates comments reply filing deadline due extended"


def packet(root: Path) -> None:
    chunks = {}
    for i, digest in enumerate(HASHES, 1):
        file = root / f"{i}.pdf"
        if file.stat().st_size > 8388608 or hashlib.sha256(file.read_bytes()).hexdigest() != digest:
            raise ValueError("Unexpected US filing revision")
        with pdfplumber.open(file) as doc:
            page = doc.pages[0]
            page.to_image(resolution=145).original.save(root / f"{i}-1.png")
            chunks[str(i)] = retrieve(page.extract_text(), QUERY)
    (root / "text.json").write_text(json.dumps(chunks, ensure_ascii=False))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    packet(parser.parse_args().directory)
