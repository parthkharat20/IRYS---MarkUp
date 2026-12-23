"""Capture one structurally selected PDF table field, independently of its assertion."""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import logging
import os
import re
import resource
import signal
import stat
import subprocess
import sys
from importlib.metadata import version
from pathlib import Path
from typing import TYPE_CHECKING, Any, Literal

if TYPE_CHECKING:
    from pdfplumber.page import Page

MAX_PDF_BYTES = 8 * 1024 * 1024
MAX_PAGES = 200
MAX_SELECTED_PAGE = 20
MAX_PAGE_POINTS = 3000
MAX_CHARACTERS = 20_000
MAX_EDGES = 2_000
MAX_CELLS = 2_000
MAX_FIELD_CHARACTERS = 16_384
MAX_RAW_BYTES = 512 * 1024
MAX_MEMORY_BYTES = 384 * 1024 * 1024
TIMEOUT_SECONDS = 10
SELECTOR_VERSION = "exact-cell-label/v1"
FIELD_ID = re.compile(r"[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}")
TABLE_SETTINGS = {"vertical_strategy": "lines", "horizontal_strategy": "lines"}
STRIKE_THRESHOLDS = {
    "minCenter": 0.30,
    "maxCenter": 0.70,
    "maxThickness": 0.20,
    "maxUncoveredEnd": 0.05,
    "maxOverhang": 0.15,
}
Mapping = Literal["unique", "ambiguous", "missing", "no-text"]


class CaptureError(Exception):
    """An input or resource error suitable for a path-free CLI diagnostic."""


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def json_bytes(data: object) -> bytes:
    return json.dumps(data, sort_keys=True, ensure_ascii=False, separators=(",", ":")).encode()


def file_bytes(path: Path) -> bytes:
    # O_NONBLOCK avoids hanging on a FIFO before we can check the file type.
    flags = os.O_RDONLY | os.O_NONBLOCK | os.O_NOFOLLOW
    try:
        with os.fdopen(os.open(path, flags), "rb") as handle:
            info = os.fstat(handle.fileno())
            if not stat.S_ISREG(info.st_mode):
                raise CaptureError("PDF input must be a regular local file")
            if info.st_size > MAX_PDF_BYTES:
                raise CaptureError("PDF exceeds the 8 MiB input limit")
            source = handle.read(MAX_PDF_BYTES + 1)
    except OSError:
        raise CaptureError("could not open a regular local PDF file") from None
    if len(source) > MAX_PDF_BYTES:
        raise CaptureError("PDF exceeds the 8 MiB input limit")
    if not source.startswith(b"%PDF-"):
        raise CaptureError("input has no PDF header")
    return source


def memory_check(_signum: int, _frame: object) -> None:
    peak = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    if sys.platform != "darwin":
        peak *= 1024
    if peak > MAX_MEMORY_BYTES:
        raise CaptureError("PDF parser exceeded its memory budget")


def worker_limits() -> None:
    if sys.platform == "linux":
        _, hard = resource.getrlimit(resource.RLIMIT_AS)
        cap = min(MAX_MEMORY_BYTES, hard) if hard != resource.RLIM_INFINITY else MAX_MEMORY_BYTES
        resource.setrlimit(resource.RLIMIT_AS, (cap, cap))
    # macOS lacks a usable hard address-space limit in some environments.
    signal.signal(signal.SIGALRM, memory_check)
    signal.setitimer(signal.ITIMER_REAL, 0.05, 0.05)


def crosses_word(mark: dict[str, Any], word: dict[str, Any]) -> bool:
    width, height = word["width"], word["height"]
    if width <= 0 or height <= 0:
        return False
    thickness = max(mark["bottom"] - mark["top"], mark.get("linewidth") or 0)
    center = ((mark["top"] + mark["bottom"]) / 2 - word["top"]) / height
    left = (word["x0"] - mark["x0"]) / width
    right = (mark["x1"] - word["x1"]) / width
    return bool(
        thickness <= STRIKE_THRESHOLDS["maxThickness"] * height
        and STRIKE_THRESHOLDS["minCenter"] <= center <= STRIKE_THRESHOLDS["maxCenter"]
        and all(
            -STRIKE_THRESHOLDS["maxUncoveredEnd"] <= end <= STRIKE_THRESHOLDS["maxOverhang"]
            for end in (left, right)
        )
    )


def preserve_strikes(page: Page, box: tuple[float, float, float, float], text: str) -> str | None:
    from pdfplumber.utils.text import extract_words

    if "~~" in text:
        return None  # Literal delimiters would be indistinguishable from generated markup.
    left, top, right, bottom = box
    # Use the same center-point inclusion rule as the table's text extraction.
    chars = [
        char
        for char in page.chars
        if left <= (char["x0"] + char["x1"]) / 2 < right
        and top <= (char["top"] + char["bottom"]) / 2 < bottom
    ]
    words = extract_words(chars)
    tokens = list(re.finditer(r"\S+", text))
    if [word["text"] for word in words] != [token.group() for token in tokens]:
        return None
    if any(not word["upright"] for word in words):
        return None

    marks = [line for line in page.lines if line["top"] == line["bottom"]]
    marks.extend(rect for rect in page.rects if rect.get("fill"))
    marks = [mark for mark in marks if left <= mark["x0"] < mark["x1"] <= right]
    for word, token in reversed(list(zip(words, tokens, strict=True))):
        if any(crosses_word(mark, word) for mark in marks):
            start, end = token.span()
            text = text[:start] + "~~" + text[start:end] + "~~" + text[end:]
    return text


def extract(source: bytes, config: dict[str, Any]) -> dict[str, Any]:
    import pdfplumber

    page_number, label, column = (config[key] for key in ("page", "row", "column"))
    strikes = config["preserveStrikes"]
    fold = config.get("foldWhitespace", False)
    selector = "whitespace-cell-label/v1" if fold else SELECTOR_VERSION
    if fold:
        label = " ".join(label.split())
    raw = None
    text = ""
    mapping: Mapping = "no-text"
    with pdfplumber.open(io.BytesIO(source)) as pdf:
        if pdf.doc.encryption is not None:
            raise CaptureError("encrypted PDFs are unsupported")
        if len(pdf.pages) > MAX_PAGES:
            raise CaptureError("PDF exceeds the 200 page limit")
        if page_number > len(pdf.pages):
            raise CaptureError("requested page is outside the PDF")
        page = pdf.pages[page_number - 1]
        if not all(0 < size <= MAX_PAGE_POINTS for size in (page.width, page.height)):
            raise CaptureError("PDF page dimensions exceed the capture bounds")
        if len(page.chars) > MAX_CHARACTERS:
            raise CaptureError("PDF page exceeds the character limit")

        tables = []
        matches = []
        if any(char["text"].strip() for char in page.chars):
            mapping = "missing"
            if len(page.edges) > MAX_EDGES:
                raise CaptureError("PDF page exceeds the drawing limit")
            detected = page.find_tables(TABLE_SETTINGS)
            if sum(len(table.cells) for table in detected) > MAX_CELLS:
                raise CaptureError("PDF page exceeds the table cell limit")
            for table_index, table in enumerate(detected):
                rows = table.extract()
                tables.append(rows)
                for row_index, (row, geometry) in enumerate(zip(rows, table.rows, strict=True)):
                    cells = [" ".join((cell or "").split()) for cell in row] if fold else row
                    if label in cells:
                        box = geometry.cells[column - 1] if column <= len(row) else None
                        value = row[column - 1] if column <= len(row) else None
                        matches.append((table_index, row_index, box, value))
            if len(matches) > 1:
                mapping = "ambiguous"
            elif matches:
                _, _, box, value = matches[0]
                if box is not None and value is not None:
                    mapping, text = "unique", value
                    if strikes:
                        marked = preserve_strikes(page, box, text)
                        if marked is None:
                            mapping = "ambiguous"
                        else:
                            text = marked

        if config["keepRaw"]:
            raw = {
                "selectorVersion": selector,
                "pageText": page.extract_text(),
                "tables": tables,
                "matches": matches,
            }
            if len(json_bytes(raw)) > MAX_RAW_BYTES:
                raise CaptureError("raw capture exceeds the 512 KiB limit")

    if len(text) > MAX_FIELD_CHARACTERS or len(text.encode()) > 64 * 1024:
        raise CaptureError("selected field exceeds the observation text limit")
    parser_version = version("pdfplumber")
    settings = {
        "selectorVersion": selector,
        "engine": {"pdfplumber": parser_version, "pdfminer.six": version("pdfminer.six")},
        "page": page_number,
        "row": label,
        "column": column,
        "tableSettings": TABLE_SETTINGS,
        "format": "strike" if strikes else "plain",
        "markupSettings": {"version": "single-token-vector/v1", **STRIKE_THRESHOLDS}
        if strikes
        else None,
    }
    observation = {
        "version": "field-observation/v1",
        "sourceSha256": digest(source),
        "page": page_number,
        "fieldId": config["fieldId"],
        "stage": "extraction",
        "extractor": "pdfplumber-table-strikes" if strikes else "pdfplumber-table",
        "extractorVersion": parser_version,
        "configSha256": digest(json_bytes(settings)),
        "origin": "local-reader",
        "selection": "automatic",
        "format": settings["format"],
        "text": text,
        "textSha256": digest(text.encode()),
        "mapping": mapping,
    }
    if raw is not None:
        raw["settings"] = settings
    return {"observation": observation, "raw": raw}


def worker() -> int:
    # The parent holds the input path; the parser receives only bytes and options.
    logging.disable(logging.CRITICAL)
    try:
        worker_limits()
        config = json.loads(sys.stdin.buffer.readline(16_384))
        source = sys.stdin.buffer.read(MAX_PDF_BYTES + 1)
        if len(source) > MAX_PDF_BYTES:
            raise CaptureError("PDF exceeds the 8 MiB input limit")
        response = extract(source, config)
    except CaptureError as error:
        response = {"error": str(error)}
    except ImportError:
        response = {"error": "capture requires the locked Python field dependency group"}
    except MemoryError:
        response = {"error": "PDF parser exceeded its memory budget"}
    except Exception:
        response = {"error": "PDF could not be read by the field extractor"}
    finally:
        signal.setitimer(signal.ITIMER_REAL, 0)
    sys.stdout.buffer.write(json_bytes(response))
    return 0


def save_private(path: Path, data: object) -> None:
    try:
        fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, "wb") as handle:
            handle.write(json_bytes(data) + b"\n")
    except OSError:
        raise CaptureError("could not create a new private raw capture file") from None


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pdf", type=Path, required=True, help="local source PDF")
    parser.add_argument("--page", type=int, required=True, help="1-based page number")
    parser.add_argument("--row", required=True, help="exact printed label in one cell of the row")
    parser.add_argument("--column", type=int, required=True, help="1-based structural table column")
    parser.add_argument("--field-id", required=True)
    parser.add_argument("--preserve-strikes", action="store_true")
    parser.add_argument("--fold-whitespace", action="store_true", help="fold row label spacing")
    parser.add_argument("--raw-output", type=Path, help="create a private capture at a new path")
    args = parser.parse_args()

    try:
        if not FIELD_ID.fullmatch(args.field_id):
            raise CaptureError(
                "field ID must be 1–64 ASCII letters, digits, underscores or hyphens"
                " and begin with a letter or digit"
            )
        if not 1 <= args.page <= MAX_SELECTED_PAGE:
            raise CaptureError("page must be between 1 and 20")
        if not 1 <= args.column <= MAX_CELLS:
            raise CaptureError("column must be between 1 and 2000")
        if not args.row.strip() or len(args.row) > 256:
            raise CaptureError("row must be a nonblank label of up to 256 characters")
        source = file_bytes(args.pdf)
        config = {
            "page": args.page,
            "row": args.row,
            "column": args.column,
            "fieldId": args.field_id,
            "preserveStrikes": args.preserve_strikes,
            "foldWhitespace": args.fold_whitespace,
            "keepRaw": args.raw_output is not None,
        }
        completed = subprocess.run(
            [sys.executable, "-I", str(Path(__file__).resolve()), "--worker"],
            input=json_bytes(config) + b"\n" + source,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            timeout=TIMEOUT_SECONDS,
            check=False,
        )
        if completed.returncode:
            raise CaptureError("PDF parser stopped before producing an observation")
        response = json.loads(completed.stdout)
        if "error" in response:
            raise CaptureError(response["error"])
        if args.raw_output is not None:
            save_private(args.raw_output, response)
        sys.stdout.buffer.write(json_bytes(response["observation"]) + b"\n")
    except subprocess.TimeoutExpired:
        print("capture: PDF parser reached the 10 second time limit", file=sys.stderr)
        return 2
    except (CaptureError, OSError, ValueError) as error:
        reason = str(error) if isinstance(error, CaptureError) else "could not complete PDF capture"
        print(f"capture: {reason}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(worker() if sys.argv[1:] == ["--worker"] else main())
