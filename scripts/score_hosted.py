"""Regrade the saved hosted Workbench answers using the frozen Ministry key."""

import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
COMPARISON = ROOT / "benchmarks/comparison"


def main() -> None:
    with (ROOT / "benchmarks/public/mhi/key.csv").open(encoding="utf-8", newline="") as handle:
        key = list(csv.DictReader(handle))
    sequence = json.loads((COMPARISON / "hosted-sequence-mhi.json").read_text(encoding="utf-8"))
    fresh = json.loads((COMPARISON / "hosted-attachments-mhi.json").read_text(encoding="utf-8"))
    stages = [
        (stage["stage"], stage["answers_ist"], "before_ist" if index == 0 else "expected_ist")
        for index, stage in enumerate(sequence["stages"])
    ]
    stages.append(
        ("fresh_pair", {row["task"]: row["answer_ist"] for row in fresh["answer_rows"]}, "expected_ist")
    )
    for label, artifact in [
        ("fresh_suite_pair", "hosted-same-prompt-quick.json"),
        ("url_irys_thorough", "hosted-url-irys-thorough.json"),
        ("url_chatgpt", "hosted-url-chatgpt.json"),
        ("url_claude", "hosted-url-claude.json"),
        ("url_gemini", "hosted-url-gemini.json"),
    ]:
        capture = json.loads((COMPARISON / artifact).read_text(encoding="utf-8"))
        answers = {row["task"]: row["answer_ist"] for row in capture["answer_rows"]}
        stages.append((label, answers, "expected_ist"))
    for name, answers, column in stages:
        expected = {row["task"]: row[column] for row in key}
        if set(answers) != set(expected):
            raise ValueError(f"{name}: task IDs differ from the key")
        differences = [task for task in expected if answers[task] != expected[task]]
        correct = len(expected) - len(differences)
        print(f"{name} {correct}/{len(expected)} {'FAIL' if differences else 'PASS'}")
        for task in differences:
            print(f"  {task}: expected {expected[task]}, answered {answers[task]}")


if __name__ == "__main__":
    main()
