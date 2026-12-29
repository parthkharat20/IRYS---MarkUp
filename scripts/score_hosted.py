"""Regrade the saved hosted Workbench answers against the frozen case keys."""

import csv
import hashlib
import json
from collections.abc import Iterable
from pathlib import Path
from typing import Any, TypeVar

ROOT = Path(__file__).resolve().parents[1]
COMPARISON = ROOT / "benchmarks/comparison"


T = TypeVar("T")
STAGES = {
    "original": "before_ist",
    "amendment": "expected_ist",
    "repeat_question": "expected_ist",
}


# Keep the standalone replay readable by system Python before 3.12.
def unique(pairs: Iterable[tuple[str, T]]) -> dict[str, T]:  # noqa: UP047
    result: dict[str, T] = {}
    for name, value in pairs:
        if not name or name in result:
            raise ValueError("Empty or duplicate field or task ID")
        result[name] = value
    return result


def load(filename: str) -> dict[str, Any]:
    raw = (COMPARISON / filename).read_text(encoding="utf-8")
    data = json.loads(raw, object_pairs_hook=unique)
    if not isinstance(data, dict):
        raise ValueError(f"{filename}: expected an object")
    return data


def answers_from(filename: str) -> dict[str, str]:
    return unique((row["task"], row["answer_ist"]) for row in load(filename)["answer_rows"])


def main() -> None:
    with (ROOT / "benchmarks/public/mhi/key.csv").open(encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        if reader.fieldnames != ["task", "before_ist", "expected_ist", "source_id"]:
            raise ValueError("Unexpected key header")
        key = unique((row["task"], row) for row in reader)
    if not key:
        raise ValueError("Empty key")
    sequence = load("hosted-sequence-mhi.json")["stages"]
    if [stage["stage"] for stage in sequence] != list(STAGES):
        raise ValueError("Expected original, amendment, repeat_question in order")
    stages = [
        (item["stage"], item["answers_ist"], STAGES[item["stage"]]) for item in sequence
    ]
    stages.append(("fresh_pair", answers_from("hosted-attachments-mhi.json"), "expected_ist"))
    for label, artifact in [
        ("fresh_suite_pair", "hosted-same-prompt-quick.json"),
        ("url_irys_thorough", "hosted-url-irys-thorough.json"),
        ("url_chatgpt", "hosted-url-chatgpt.json"),
        ("url_claude", "hosted-url-claude.json"),
        ("url_gemini", "hosted-url-gemini.json"),
    ]:
        stages.append((label, answers_from(artifact), "expected_ist"))
    checks = [
        (name, answers, {task: row[column] for task, row in key.items()})
        for name, answers, column in stages
    ]
    suite = ROOT / "benchmarks/hosted-suite/keys.json"
    keys = json.loads(suite.read_text(encoding="utf-8"), object_pairs_hook=unique)
    scoreboard = suite.with_name("scoreboard.json")
    rows = json.loads(scoreboard.read_text(encoding="utf-8"), object_pairs_hook=unique)
    cases = json.loads(suite.with_name("cases.json").read_text(), object_pairs_hook=unique)
    matched = [row for row in rows if row["provenance"] == "Browser capture"]
    registered = [row["artifact"] for row in matched]
    if sorted(registered) != sorted(p.name for p in COMPARISON.glob("hosted-matter-*.json")):
        raise ValueError("Missing or duplicate Matter capture")
    sessions: set[str] = set()
    paired: dict[str, tuple[str, list[str]]] = {}
    for row in matched:
        path = COMPARISON / row["artifact"]
        record = load(path.name)
        case = record["case_id"]
        mode = record["mode"].lower()
        if path.stem != f"hosted-matter-{case}-{mode}" or record["mode_at_completion"] != record["mode"]:
            raise ValueError("Matter or mode mismatch")
        prompt = hashlib.sha256(record["prompt"].encode()).hexdigest()
        inputs = (prompt, record["file_names_shown"])
        hashes = [source["sha256"] for source in cases[case]["sources"]]
        if (
            prompt != record["prompt_sha256"]
            or paired.setdefault(case, inputs) != inputs
            or record["source_sha256"] != hashes
            or record["source_hashes_verified_before_upload"] is not True
            or record["session_alias"] in sessions
            or record["screenshot"] != path.with_suffix(".jpg").name
            or record["condition"] != "fresh_private_matter_pdf_attachments"
            or record["mode"] not in ("Quick", "Thorough")
        ):
            raise ValueError("Matter capture metadata mismatch")
        sessions.add(record["session_alias"])
        raw = record["verbatim_visible_response"]
        if hashlib.sha256(raw.encode()).hexdigest() != record["response_sha256"]:
            raise ValueError("Matter response checksum mismatch")
        if hashlib.sha256(path.with_suffix(".jpg").read_bytes()).hexdigest() != record["screenshot_sha256"]:
            raise ValueError("Matter screenshot checksum mismatch")
        # These captures used curly delimiters and no other formatting changes.
        parsed = json.loads(raw.replace("“", '"').replace("”", '"'), object_pairs_hook=unique)
        if parsed != answers_from(path.name):
            raise ValueError("Matter reply and answer rows disagree")
        expected = keys[case]
        if (
            row["case"] != case
            or row["tool"] != "Irys " + record["mode"]
            or row["delivery"] != "fresh"
            or row["total"] != len(expected)
            or row["correct"] != sum(parsed.get(k) == v for k, v in expected.items())
        ):
            raise ValueError("Matter scoreboard does not match the saved reply")
        checks.append((f"matter_{case}_{mode}", parsed, keys[case]))

    # Validate the complete capture before printing even a partial report.
    for name, answers, expected in checks:
        if not isinstance(answers, dict) or not expected or set(answers) != set(expected):
            raise ValueError(f"{name}: task IDs differ from the key")
        for value in [*answers.values(), *expected.values()]:
            if not isinstance(value, str) or not value.strip():
                raise ValueError(f"{name}: invalid evidence value")
    for name, answers, expected in checks:
        differences = [task for task in expected if answers[task] != expected[task]]
        correct = len(expected) - len(differences)
        print(f"{name} {correct}/{len(expected)} {'FAIL' if differences else 'PASS'}")
        for task in differences:
            print(f"  {task}: expected {expected[task]}, answered {answers[task]}")


if __name__ == "__main__":
    main()
