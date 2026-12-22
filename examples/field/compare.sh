#!/bin/sh
set -eu

if [ "$#" -ne 6 ]; then
    printf '%s\n' 'Usage: sh compare.sh PDF PAGE ROW COLUMN FIELD_ID NEW_OUTPUT_DIR' >&2
    exit 2
fi

example_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
python="$example_dir/../../.venv/bin/python"
pdf=$1
page=$2
row=$3
column=$4
field_id=$5
output=$6
umask 077
mkdir -- "$output"

capture() {
    format=$1
    shift
    "$python" "$example_dir/capture.py" \
        --pdf "$pdf" --page "$page" --row "$row" --column "$column" --field-id "$field_id" \
        --raw-output "$output/$format.raw.json" "$@"
}

capture plain > "$output/plain.json"
capture strike --preserve-strikes > "$output/strike.json"

"$python" - "$output" <<'PY'
import json
import sys
from pathlib import Path

directory = Path(sys.argv[1])
plain, strike = [json.loads((directory / f"{mode}.json").read_bytes()) for mode in ("plain", "strike")]
shared = ("sourceSha256", "stage", "page", "fieldId", "origin", "selection")
if any(plain[field] != strike[field] for field in shared):
    raise SystemExit("Capture identities differ. Keep this run separate from before/after comparisons.")
PY
