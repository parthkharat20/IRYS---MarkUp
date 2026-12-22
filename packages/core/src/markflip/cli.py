"""Command-line adapter for the v1 replay contract."""

import argparse
import json
import sys
from collections.abc import Sequence
from dataclasses import asdict
from pathlib import Path
from typing import Never

from . import ValidationError, evaluate, load_answers, load_case, load_register


class Parser(argparse.ArgumentParser):
    def error(self, message: str) -> Never:
        # argparse's default message can echo an observation path or arbitrary argument.
        self.print_usage(sys.stderr)
        self.exit(2, "Invalid arguments. See markflip evaluate --help for required options.\n")


def main(argv: Sequence[str] | None = None) -> int:
    parser = Parser(prog="markflip", allow_abbrev=False)
    commands = parser.add_subparsers(required=True)
    replay = commands.add_parser("evaluate", allow_abbrev=False)
    replay.add_argument("--case", type=Path, required=True)
    replay.add_argument("--answers", type=Path, required=True)
    replay.add_argument("--register", type=Path, required=True)
    replay.add_argument("--origin", choices=["simulated", "independent"], required=True)
    args = parser.parse_args(argv)
    try:
        report = evaluate(
            load_case(args.case),
            load_answers(args.answers),
            load_register(args.register),
            origin=args.origin,
        )
        output = json.dumps(asdict(report), indent=2)
    except ValidationError as exc:
        print(exc, file=sys.stderr)
        return 2
    except Exception:
        print("Internal replay error.", file=sys.stderr)
        return 3
    print(output)
    return int(report.summary.fully_correct != report.summary.total)
