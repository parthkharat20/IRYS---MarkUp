"""Exercise the actual standalone script, including the extracted public ZIP."""

import io
import json
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = Path("scripts/score_hosted.py")
DATA = Path("benchmarks/comparison")


def replay(root: Path) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [sys.executable, "-I", str(root / SCRIPT)], cwd=root, capture_output=True, text=True
    )


def test_released_zip_replays_exact_outcomes(tmp_path: Path) -> None:
    archive = subprocess.check_output([sys.executable, "-I", str(ROOT / "scripts/judge_kit.py")])
    with zipfile.ZipFile(io.BytesIO(archive)) as kit:
        kit.extractall(tmp_path)
    result = replay(tmp_path / "MarkFlip")
    assert result.returncode == 0, result.stderr
    assert result.stdout == replay(ROOT).stdout
    assert [s for s in result.stdout.splitlines() if not s.startswith(" ")] == [
        "original 3/3 PASS", "amendment 0/3 FAIL", "repeat_question 0/3 FAIL",
        "fresh_pair 0/3 FAIL", "fresh_suite_pair 0/3 FAIL",
        "url_irys_thorough 3/3 PASS", "url_chatgpt 3/3 PASS",
        "url_claude 3/3 PASS", "url_gemini 3/3 PASS",
        "matter_mhi-amended_quick 0/3 FAIL", "matter_mhi-amended_thorough 3/3 PASS",
        "matter_barc_quick 3/3 PASS", "matter_barc_thorough 3/3 PASS",
        "matter_bmc_quick 4/4 PASS", "matter_bmc_thorough 4/4 PASS",
        "matter_wb_quick 3/4 FAIL", "matter_wb_thorough 3/4 FAIL",
        "matter_fcc_quick 6/6 PASS", "matter_fcc_thorough 6/6 PASS",
        "matter_embassy_quick 0/1 FAIL", "matter_embassy_thorough 0/1 FAIL",
    ]


@pytest.mark.parametrize("fault", ["duplicate", "duplicate_json", "reordered", "missing", "key"])
def test_corrupt_copy_fails_closed(tmp_path: Path, fault: str) -> None:
    (tmp_path / SCRIPT.parent).mkdir()
    shutil.copy(ROOT / SCRIPT, tmp_path / SCRIPT)
    shutil.copytree(ROOT / "benchmarks", tmp_path / "benchmarks")
    folder = tmp_path / DATA
    if fault == "key":
        key = tmp_path / "benchmarks/public/mhi/key.csv"
        key.write_text(key.read_text() + key.read_text().splitlines()[1] + "\n")
    elif fault == "duplicate":
        path = folder / "hosted-url-claude.json"
        item = json.loads(path.read_text())
        item["answer_rows"].append(item["answer_rows"][0])
        path.write_text(json.dumps(item))
    else:
        path = folder / "hosted-sequence-mhi.json"
        item = json.loads(path.read_text())
        if fault == "duplicate_json":
            path.write_text(path.read_text().replace('"bid_due":', '"bid_due":"x","bid_due":', 1))
        else:
            if fault == "reordered":
                item["stages"].reverse()
            else:
                item["stages"].pop()
            path.write_text(json.dumps(item))
    result = replay(tmp_path)
    assert result.returncode != 0
    assert result.stdout == ""


@pytest.mark.parametrize("fault", ["missing", "screenshot", "mode", "raw", "row", "grade", "prompt", "hash", "session"])
def test_matter_capture_must_remain_replayable(tmp_path: Path, fault: str) -> None:
    (tmp_path / SCRIPT.parent).mkdir()
    shutil.copy(ROOT / SCRIPT, tmp_path / SCRIPT)
    shutil.copytree(ROOT / "benchmarks", tmp_path / "benchmarks")
    path = tmp_path / DATA / "hosted-matter-barc-quick.json"
    if fault == "missing":
        path.rename(path.with_suffix(".missing"))
    elif fault == "grade":
        board = tmp_path / "benchmarks/hosted-suite/scoreboard.json"
        rows = json.loads(board.read_text())
        rows[-1]["correct"] = 1
        board.write_text(json.dumps(rows))
    elif fault == "screenshot":
        path.with_suffix(".jpg").write_bytes(b"corrupt")
    else:
        item = json.loads(path.read_text())
        if fault == "mode":
            item["mode_at_completion"] = "Thorough"
        elif fault == "prompt":
            item["prompt"] += " changed"
        elif fault == "hash":
            item["source_sha256"] = []
        elif fault == "session":
            item["session_alias"] = "MF29-A"
        elif fault == "raw":
            item["verbatim_visible_response"] += " "
        else:
            item["answer_rows"][0]["answer_ist"] = "REVIEW"
        path.write_text(json.dumps(item))
    result = replay(tmp_path)
    assert result.returncode != 0
    assert result.stdout == ""


def test_published_matter_scores_and_screenshot_links_match_the_ledger() -> None:
    board = ROOT / "benchmarks/hosted-suite/scoreboard.json"
    rows = [r for r in json.loads(board.read_text()) if r["provenance"] == "Browser capture"]
    readme = (ROOT / "README.md").read_text()
    report = (ROOT / "docs/HOSTED-IRYS.md").read_text()
    passes = sum(row["correct"] == row["total"] for row in rows)
    assert f"{passes} of {len(rows)} replies matched" in readme
    for row in rows:
        record = DATA / row["artifact"]
        screen = record.with_suffix(".jpg")
        status = "PASS" if row["correct"] == row["total"] else "FAIL"
        score = f"{row['correct']}/{row['total']} {status}"
        assert readme.count(f"[{score}]({screen})") == 1
        lines = [line for line in report.splitlines() if f"(../{record})" in line]
        assert len(lines) == 1
        assert f"**{score}**" in lines[0] and f"(../{screen})" in lines[0]
