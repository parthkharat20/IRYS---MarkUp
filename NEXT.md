# Current handoff

**MF-02 started · blocked before capture.** The [independent evidence milestone](docs/ROADMAP.md) is waiting for access to a consented document-to-task workflow and its sandbox register. MF-01 offline replay remains complete.

## MF-02 access check

The workspace contains the two public simulation cases and no local run captures. The available task connector search did not identify a connected sandbox for this pilot. A consenting workflow owner, permission to run in a disposable workspace with notifications disabled, and a separate read or export of that task store are still unconfirmed. No unseen source pair and independently reviewed key were available for freezing. Installing a task connector alone would leave those requirements open.

**Capture totals.** Zero workflow runs attempted, zero unseen cases scored, zero tasks observed and zero independent exports. Fresh, sequential and repeated delivery remain untested. There are no invalid captures or confirmed unsupported conditions. Scoring metrics are not applicable. The demo remains limited to explicitly labelled simulations.

**Resume when access is available.** Confirm the workflow owner and capture how they verify revisions today. Freeze one unseen, non-sensitive source pair, with a changed task and a fixed task, and its independently reviewed key. Follow the [evaluation protocol](docs/EVALUATION.md) for comparable fresh, sequential and repeated delivery. Save the answer and separately exported task store, with capture time and revision, under an ignored local run directory using the [run log](benchmarks/run-log.template.csv). Keep the key out of the workflow's inputs. Publish only approved, redacted results.

## MF-01 simulated controls

Both public CLI runs matched their complete golden JSON reports.

| Replay | Origin | Exit | Answers correct | Fully correct | Findings |
|---|---|---:|---:|---:|---|
| ESIC | Simulated | 1 | 3/3 | 2/3 | Only `physical_deposit` is stale. Both fixed tasks pass. |
| MHI | Simulated | 0 | 3/3 | 3/3 | No findings. |
| ESIC with only the deposit corrected in a temporary register copy | Simulated | 0 | 3/3 | 3/3 | The deposit finding clears. |

The MF-02 access check reran the two public CLI replays and the foundation check. Both CLI reports still matched their goldens, and the foundation check passed. These checks verify the local replay and repository files.

The initial ESIC test failed before implementation because the executable did not exist. The final suite passed **79 tests** on Python 3.12.13 with uv 0.12.3 and pytest 9.2.0. It covers malformed and missing evidence, exact exit statuses, abstentions, ordered findings, schema and semantic checks, and a generated case under different paths, host timezones and file encodings. It also exercises read-only inputs and a process that denies socket operations. Ruff lint and formatting checks, strict mypy, and the separate foundation check passed locally.

## Reproduce

```sh
uv sync --locked --python 3.12
uv run --locked pytest
uv run --locked ruff check packages/core/src tests
uv run --locked ruff format --check packages/core/src tests
uv run --locked mypy packages/core/src
make check PYTHON=python3.12
```

The [quick start](README.md) has the exact CLI invocation. The [v1 contract](contracts/README.md) defines supported inputs and exit statuses.
