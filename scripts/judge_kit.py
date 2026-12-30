"""Build the portable public replay from an explicit allowlist, without Git history."""

import hashlib
import io
import re
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

FILES = [
    "LICENSE",
    "packages/core/src/markflip/__init__.py",
    "packages/core/src/markflip/core.py",
    "packages/core/src/markflip/files.py",
    "examples/lab/__init__.py",
    "examples/lab/source.py",
    "examples/lab/replay.py",
    "benchmarks/public/mhi/case.json",
    "benchmarks/lab/always-edit.json",
    "benchmarks/lab/skip-unchanged.json",
    "benchmarks/lab/pdf.json",
    "apps/web/probe/core/blackboard.ts",
    "contracts/trace.schema.json",
    "contracts/report.schema.json",
    "contracts/field/assertion.schema.json",
    "contracts/field/observation.schema.json",
    "contracts/field/result.schema.json",
    "benchmarks/public/mhi/key.csv",
    "benchmarks/visual/SHA256SUMS",
    "examples/comparison/score.py",
    "examples/comparison/prepare.py",
    "examples/comparison/filing.py",
    "examples/blackboard/board.mjs",
    "examples/blackboard/check.mjs",
    "examples/blackboard/replay.mjs",
    "examples/blackboard/package.json",
    "examples/blackboard/package-lock.json",
    "docs/COMPARISON.md",
    "docs/HOSTED-PROMPTS.md",
    "scripts/score_hosted.py",
    "benchmarks/hosted-suite/README.md",
    "benchmarks/hosted-suite/cases.json",
    "benchmarks/hosted-suite/scoreboard.json",
    "benchmarks/hosted-suite/keys.json",
    "benchmarks/hosted-suite/run-log.template.json",
]
EVIDENCE = """addendum-audit.json brief.txt control-events.json fcc-key.json fcc-pages.json
fcc-text.json fields.json fresh-events.json fresh.json hosted-attachments-mhi.json
hosted-sequence-mhi.json hosted-same-prompt-quick.json hosted-url-irys-thorough.json
hosted-url-chatgpt.json hosted-url-claude.json hosted-url-gemini.json manifest.json observations.json
pages.json results.json roads-key.json rsha-audit.json sequence-events.json sequence.json
stream-brief.txt stream-images.json stream-plan.json stream-keys.json stream-sol-events.json stream-sol.json
stream-terra-events.json stream-terra.json text.json""".split()


EVIDENCE.extend(
    f"hosted-matter-{case}-{mode}.{extension}"
    for case in ("mhi-amended", "barc", "bmc", "wb", "fcc", "embassy")
    for mode in ("quick", "thorough")
    for extension in ("json", "jpg")
)


def read(name: str) -> bytes:
    path = ROOT / name
    if path.resolve() != path or not path.is_file():
        raise ValueError("Only regular files inside the release are allowed")
    return path.read_bytes()


def bundle() -> bytes:
    sources = {name: read(name) for name in FILES}
    for name in EVIDENCE:
        path = "benchmarks/comparison/" + name
        sources[path] = read(path)
    checks = sources["benchmarks/visual/SHA256SUMS"].decode().splitlines()
    if len(checks) != 43:
        raise ValueError("Expected 42 controls and one pair manifest")
    for line in checks:
        digest, name = line.split()
        if not re.fullmatch(r"pairs\.csv|cases/[0-9]{2}/[a-f0-9]{8}\.pdf", name):
            raise ValueError("Unexpected visual fixture name")
        path = "benchmarks/visual/" + name
        data = read(path)
        if hashlib.sha256(data).hexdigest() != digest or path in sources:
            raise ValueError("Invalid visual fixture")
        sources[path] = data
    recipes = read("Makefile").decode().split("\nevidence:\n", 1)[1].split("\nprobe-build:", 1)[0]
    sources["Makefile"] = ("PYTHON ?= python3\n.PHONY: evidence blackboard replay\nevidence:\n" + recipes).encode()
    sources["README.txt"] = (
        b"MarkFlip | Verified deadline replay\n\n"
        b"Extract the entire archive. Open a terminal in the MarkFlip folder.\n"
        b"Use Node 24, npm, Make and Python 3.12. No model account is needed.\n\n"
        b"make replay      Run all three offline checks below.\n"
        b"make evidence    Regrade the stored answers and memory offline.\n"
        b"make blackboard  Also install locked npm packages and run local Irys MCP.\n\n"
        b"Expect two FAIL lines for the deliberately faulty append client.\n"
        b"Fresh and sequential agent runs should pass. No live reminders are sent.\n"
        b"python3 scripts/score_hosted.py  Regrade the recorded hosted answer comparison.\n"
        b"Scores compare against frozen labels. WB cutoff and IIT clock are disputed.\n"
        b"See https://github.com/parthkharat20/IRYS---MarkUp/blob/main/docs/HOSTED-IRYS.md\n"
        b"PYTHONPATH=packages/core/src python3 -m examples.lab.replay\n"
        b"Reconcile two local Todoman exports. Repeat changes 3 files then 0.\n"
        b"Hosted task state was unobserved.\n\n"
        b"See docs/COMPARISON.md for methods and benchmarks/comparison for outputs.\n"
        b"The optional PDF recapture instructions refer to the full project.\n"
        b"No private documents, issuer PDFs, model weights or Git history are bundled.\n"
        b"Final submission video https://youtu.be/PGDrySKGW6E\n"
    )
    output = io.BytesIO()
    with zipfile.ZipFile(output, "w") as archive:
        for name, data in sorted(sources.items()):
            info = zipfile.ZipInfo("MarkFlip/" + name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data)
    return output.getvalue()


if __name__ == "__main__":
    sys.stdout.buffer.write(bundle())
