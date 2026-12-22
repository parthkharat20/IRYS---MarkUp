# Current handoff

**MF-01 complete · offline replay.** The Python 3.12 evaluator, installed CLI, locked test environment and CI test job are in place. The next roadmap ticket is [MF-02, independent evidence](docs/ROADMAP.md).

## Observed results

Both public CLI runs matched their complete golden JSON reports.

| Replay | Origin | Exit | Answers correct | Fully correct | Findings |
|---|---|---:|---:|---:|---|
| ESIC | Simulated | 1 | 3/3 | 2/3 | Only `physical_deposit` is stale. Both fixed tasks pass. |
| MHI | Simulated | 0 | 3/3 | 3/3 | No findings. |
| ESIC with only the deposit corrected in a temporary register copy | Simulated | 0 | 3/3 | 3/3 | The deposit finding clears. |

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

## Next gate

No independent workflow capture has been evaluated. The simulated controls establish how the scorer behaves on those inputs. A caller's origin label still needs an independent destination export and a run log. Follow the [MF-02 protocol](docs/EVALUATION.md) to freeze an unseen reviewed case and capture fresh, sequential and repeated deliveries in a consented sandbox. The external wheel-consumer gate belongs to MF-03.
