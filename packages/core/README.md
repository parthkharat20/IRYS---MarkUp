# Offline Python core

Install the root project with `uv sync --locked --python 3.12`. The `markflip evaluate` command and the typed Python API use the same comparison. File adapters validate the reviewed case, answers and register separately. The evaluator joins by task ID and returns an immutable report with ordered findings. It has no runtime dependencies outside the standard library.

See the [CLI quick start](../../README.md), [v1 contract](../../contracts/README.md) and [test matrix](../../tests/README.md). Run the product checks from the repository root.

```sh
uv run --locked pytest
uv run --locked ruff check packages/core/src tests
uv run --locked mypy packages/core/src
```
