# Replay contract v1

**Status** — implemented by the MF-01 offline evaluator. See the [setup and replay commands](../README.md).

## Evidence exports

The [trace schema](trace.schema.json) adds an optional envelope for the browser and board CLI. Existing raw formats remain unchanged. The discriminator is `version: markflip-trace/v1` plus one of the following kinds.

| Kind | Inputs and checks |
|---|---|
| `field` | A reviewed assertion, observation and field result. Uses the [field contracts](field/README.md). Rechecks identity, page, decision and match spans. The original source is required to verify byte digests. |
| `memory` | Key, separate answer, MCP read-back and/or saved entries. Recomputes the verdict from every supplied observation. A transition carries previous entries and the IDs allowed to change. External action is always unobserved. Separate parser checks are diagnostic, outside the memory verdict. |
| `register` | The original v1 report including its origin. Checks the schema, unique IDs and summary counts. Use the Python evaluator with the original three inputs to reproduce findings. |

In memory exports `model` identifies the writer and `answerModel` identifies the answer source. A script has a null writer. An unverified import has both null and retains file hashes plus the four evaluated entry properties. A date without a clock is distinct from an IST timestamp. This precision rule applies to memory only. Internal reasoning is unobserved. Structural consistency cannot establish authenticity. See [replay instructions and example inputs](../docs/COMPARISON.md#check-your-own-board) and [positive and negative tests](../apps/web/probe/tests/trace.test.mjs).

## Inputs

Each evaluation concerns one case revision and one complete, fixed set of active tasks. [The ESIC case](../benchmarks/public/esic/case.json) is the reference. A case directory contains the following files.

| File | Exact fields | Role |
|---|---|---|
| `case.json` | `case_id`, `revision`, `timezone`, `source_ids` | Reviewed metadata. Only `Asia/Kolkata` in v1. |
| `key.csv` | `task,before_ist,expected_ist,source_id` | Reviewed key. Never pass to the workflow under test. |
| `answers.csv` | `task,answer_ist` | Assistant's interpreted values. |
| `register.csv` | `task,active_task_ist` | Independent observation, or clearly labelled simulation. |

Answers and register are explicit inputs. Their location is arbitrary. Bundled pairs are simulated. A combined three-column response from an assistant is suitable only for simulation. Split it into two files and keep the original. It cannot establish an independent write.

### Parsing and integrity

- Read UTF-8 with optional BOM, comma-delimited, standard CSV quoting and LF or CRLF. Require exact headers, field count, at least one task and no empty records. A single trailing line ending is fine.
- Case, source and task IDs match `^[a-z][a-z0-9_-]{0,63}$`. Revision is a positive integer. Reject duplicates, surrounding whitespace, unknown fields, duplicate JSON keys, source IDs outside the case and any difference between the three task sets. Reject missing tasks as invalid evidence. Future task creation or cancellation needs explicit semantics.
- Times strictly match `YYYY-MM-DD HH:MM` in Asia/Kolkata. Reject invalid dates, missing zero padding, timezone suffixes in CSV, empty cells and guessed formats. Only the two observation columns accept the exact sentinel `REVIEW`. The reviewed key is always concrete in v1.
- The caller supplies `simulated` or `independent` explicitly. Independent means the register came from a separate, observed sandbox store. The caller must retain a run log. A label alone cannot establish provenance.

## Evaluation rules

For each task, compare against the key. Emit findings in the following order, at most one from each group. Keep both errors if both sides are wrong.

| Observation | Condition | Finding |
|---|---|---|
| Answer | Explicit abstention | `ANSWER_REVIEW` |
| Answer | Wrong concrete answer | `WRONG_ANSWER` |
| Register | Explicitly uncertain value | `REGISTER_REVIEW` |
| Register | Wrong time and expected equals previous | `UNRELATED_CHANGE` |
| Register | Expected moved, active equals previous | `STALE_TASK` |
| Register | Any remaining wrong time | `WRONG_TASK` |

No finding is emitted for a correct side. A row passes only with an empty findings list. A correct answer paired with a stale task is the key demonstration. Review counts as unresolved in this contract. The separate visual collection has its own ambiguous-case key.

Count all rows in `total`. Count correct concrete answers in `answers_correct` and rows with no findings in `fully_correct`. Sort output by task ID in ascending ASCII order. Emit ISO 8601 times with seconds `00` and offset `+05:30`. Represent abstentions as JSON null paired with the corresponding review finding. Time of execution, storage paths and operator identifiers belong outside the report.

## Interface

The intended Python interface is `evaluate(case, answers, register, *, origin) -> Report`, with a typed validation error for invalid inputs. The CLI maps errors to the following statuses.

| Exit | Meaning | Output |
|---|---|---|
| 0 | Every row passed | One JSON document on stdout |
| 1 | Valid run, at least one mismatch or unresolved row | One JSON document on stdout |
| 2 | Bad options, unreadable or invalid evidence | Empty stdout and actionable error on stderr, with no raw sensitive values |

Programming errors must remain distinguishable from scored mismatches. Do not catch all exceptions and convert them to exit 1. Use a separate non-scoring status for internal errors, such as 3. Never modify input files.

Invocation from the repository root, after installation

```sh
C=benchmarks/public/esic
markflip evaluate --case "$C" --answers "$C/answers.csv" --register "$C/register.csv" --origin simulated
```

Expected exit 1. Substituting `benchmarks/public/mhi` should exit 0. Compare parsed JSON to [ESIC](examples/esic-stale.json) and [MHI](examples/mhi-clean.json). [The report schema](report.schema.json) constrains shape. Counts, chronological validity, unique tasks and consistency of findings also require semantic tests.

## Evolution

Version the persisted output separately from case revisions. Consumers reject unknown versions. Change a reviewed key only with a new revision, evidence and peer review. A breaking interface needs a new schema, example, migration note and consumer compatibility test.
