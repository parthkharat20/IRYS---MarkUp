# MF-01 execution plan · Offline replay

**Acceptance decision.** From the project root, a developer can install one locked Python 3.12 environment, run the same offline CLI on either public case and get the expected report and process status. A new case works without a code edit. Invalid inputs produce an actionable error with no score. This is a plan for the roadmap's 22–23 December IST working window. All commands and outcomes below are future acceptance targets. [Ticket](ROADMAP.md) · [Readiness audit](IMPLEMENTATION_READINESS.md) · [Contract v1](../contracts/README.md)

## Work in dependency order

| Order and target | Work and owning files | Evidence required to move on |
|---|---|---|
| 1 · 22 Dec, establish the regression | Run the foundation check, record baseline and verify the project root. Write the first test in `tests/` for ESIC's correct deposit answer with the old active time. Add the MHI clean control. Load the supplied goldens as test expectations only. | Record the initial failing test and why. Fix test discovery or environment problems separately. Eventually require equality of each entire parsed report, including source IDs, timestamps and task order. |
| 2 · 22 Dec, make one installable package | Extend root `pyproject.toml` with package metadata, build backend, discovery under `packages/core/src`, and the `markflip` console script. Keep existing Ruff, strict mypy and pytest settings. Declare pytest, Ruff, mypy and a Draft 2020-12 schema validator with date-time checking in the development group. Generate root `uv.lock` and use `uv sync --locked`. | The test environment imports the installed package and can invoke the console entry point. Schema checks use local files. The replay requires ordinary files and Python at runtime. Lock generation and initial dependency installation are setup steps. |
| 3 · 22 Dec, implement input adapters behind tests | In `packages/core/src/markflip/`, validate case metadata and the reviewed key from the case directory. Read answers and register only from their explicit paths. Build typed representations of case, key and distinct observations. Reject bad records and validate identical task sets before evaluation. Propagate a typed validation error with file role, row or field and safe reason. | The valid encoding and malformed-input tests below pass. Reordering, relocating an observation, or giving two tasks the same time preserves identity. A missing row yields no partial report. |
| 4 · 22–23 Dec, implement the pure comparison | Expose `evaluate(case, answers, register, *, origin) -> Report` over validated inputs. For each task compare the answer to expected, then active to expected and before. Keep both findings in contract order. Derive summary counts from rows and sort by ASCII task ID. Serialise time with seconds and the specified IST offset. Keep clock, paths, operator details and run IDs outside the result. | Both full goldens match. The finding matrix, independent count assertions, schema checks and unfamiliar case pass. Only tests read golden files. The scorer has no case-name branches, provider dependencies, clock reads or file I/O. |
| 5 · 23 Dec, wire the CLI | `markflip evaluate` requires case directory, answers path, register path and explicit origin. Have the adapter call the same evaluator used by the Python API. Buffer the completed report before printing. Map known validation and read failures to exit 2. Reserve exit 3 for internal failures. | Subprocess tests capture stdout, stderr and exit independently. Valid runs yield one JSON document. Invalid evidence and injected internal failures yield empty stdout and a safe, distinct diagnostic. |
| 6 · 23 Dec, exercise portability and record results | Run the matrix below and both CLI commands. Add a Python 3.12 product-test job alongside the dependency-free foundation job in `.github/workflows/foundation.yml` using locked dev dependencies, pinned actions and read-only permissions. Document verified installation and replay commands in the root README or core guide. Update `NEXT.md` only after recording actual outcomes. | Run foundation, pytest, lint and strict types locally. CI tests assert the stale run's exact exit. Record tool versions, commands, results, skipped checks and limits. A hosted result requires an actual hosted run. Distribution testing from an external consumer remains MF-03. |

The SDK and CLI share one evaluator. Keep parser, domain comparison, report serialisation and command-level error handling independently testable. Keep MF-02 evidence collection separately gated by consent and destination access. The offline ticket can finish even if provider access is unavailable. Defer PDF parsing, model calls, task writes, databases, API and viewer work to their owning tickets. [Core design](../packages/core/README.md) · [Development workflow](DEVELOPMENT.md) · [Milestone dependencies](ROADMAP.md)

## Test design and expected observations

| Test group | Required assertions |
|---|---|
| Supplied controls | ESIC exits 1 with 3/3 answers, 2/3 fully correct and exactly one `STALE_TASK` on `physical_deposit`. Both fixed tasks pass. MHI exits 0 with 3/3 answers, 3/3 fully correct, including the team-defined review. Both origins are `simulated`. |
| Paired demonstration | Use a temporary copy of ESIC's register. Change only the deposit to the reviewed time. Keep key, answers, case revision and simulated origin fixed. Expected exit 0, 3/3 and 3/3. Compare parsed reports to verify only the deposit observation, its findings and the full-match count changed. Preserve the original fixtures. |
| Per-side decisions | Wrong answer and correct active time → `WRONG_ANSWER` only. Active time equal to old on a moved task → `STALE_TASK`. A third concrete time on a moved task → `WRONG_TASK`. Move a fixed task → `UNRELATED_CHANGE`. Wrong answer plus stale active time → both findings, answer first. |
| Uncertainty and counters | Test `REVIEW` on either side and both sides. Each abstention produces null and its corresponding finding. Keep any concrete error on the other side. Assert exit 1 and the exact answer and full-match counts including unresolved rows in the denominator. |
| File syntax | Accept UTF-8, optional BOM, LF/CRLF, standard quoted fields and one terminal line ending. Reject wrong, repeated or reordered headers, extra or missing cells, trailing delimiter, malformed quotes, invalid encoding, internal or extra trailing blank records, and empty key/data. |
| Identity and metadata | Reject duplicate JSON keys, unknown fields, invalid ID syntax or length, whitespace, missing or duplicate tasks, unknown or duplicate source IDs, disallowed timezone, invalid revision type/range and unknown origin. Test missing and additional IDs in each observation independently. Test matching IDs with different CSV row orders. |
| Times | Reject non-ASCII or unpadded components, impossible calendar dates, invalid hours/minutes, suffixes, empty cells, lowercase sentinels and `REVIEW` in the key. Check valid leap-day and month or year rollover examples. Compare report text to the required `YYYY-MM-DDTHH:MM:00+05:30` form. |
| Generality and invariance | Generate an unfamiliar case with different IDs, a fixed task and a date boundary. Permute each CSV separately and rerun under different host timezones and paths. Assert parsed-report equality, stable status and sorted IDs. Run with read-only inputs, network unavailable and no credentials. Verify original file bytes after replay. |
| Report and process contract | Validate goldens and emitted reports against the versioned schema. Independently assert unique task IDs, source IDs from the key, total equals row count, and both counters equal their row-level definitions. Include a schema-shaped impossible count as a semantic negative control. Assert exit 2 and empty stdout for bad options, unreadable files and invalid evidence. Exercise exit 3 with a controlled injected internal error. Check diagnostics omit raw sensitive values. |

These tests cover P1 repeatability, P2 answer versus active task, P3 source and unaffected tasks, P4 uncertainty and P5 case portability. For P6 they verify propagation of the declared origin. Independent provenance and a published claim's link to an actual run require the capture protocol. [Product requirements](PRODUCT.md) · [Existing test matrix](../tests/README.md) · [Evidence protocol](EVALUATION.md)

## Completion commands

After implementation and lock generation, run from the MarkFlip root.

```sh
uv sync --locked --python 3.12
uv run --locked pytest
uv run --locked ruff check packages/core/src tests
uv run --locked mypy packages/core/src
python3 scripts/check_foundation.py
```

Run each public case with the installed entry point. The following shell check works with fail-fast mode enabled, preserves the JSON on stdout and rejects an unexpected status for either case.

```sh
set -e
for case_id in esic mhi; do
  case_dir="benchmarks/public/$case_id"
  actual=0
  uv run --locked markflip evaluate --case "$case_dir" \
    --answers "$case_dir/answers.csv" --register "$case_dir/register.csv" \
    --origin simulated || actual=$?
  expected=0
  if [ "$case_id" = esic ]; then expected=1; fi
  test "$actual" -eq "$expected"
done
```

Close MF-01 when a reviewer can run those commands, inspect both reports, reproduce the paired simulated correction and see each error class exercised by tests. Record the actual ESIC and MHI results and any remaining evidence gap in the handoff. The MF-02 decision is whether an independent reader can reproduce a result for one unseen case. [Handoff](../NEXT.md) · [Evaluation protocol](EVALUATION.md)
