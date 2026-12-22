"""Read separate snapshots and use the same evaluator as the installed CLI."""

import argparse
from pathlib import Path

from markflip import ValidationError, evaluate, load_answers, load_case, load_register


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("case", type=Path)
    parser.add_argument("--answers", type=Path, required=True)
    parser.add_argument("--register", type=Path, required=True)
    parser.add_argument("--origin", choices=["simulated", "independent"], required=True)
    args = parser.parse_args()
    try:
        report = evaluate(
            load_case(args.case),
            load_answers(args.answers),
            load_register(args.register),
            origin=args.origin,
        )
    except ValidationError as exc:
        parser.error(str(exc))
    print(f"{report.origin}: {report.summary.fully_correct}/{report.summary.total} fully correct")
    raise SystemExit(int(report.summary.fully_correct != report.summary.total))


if __name__ == "__main__":
    main()
