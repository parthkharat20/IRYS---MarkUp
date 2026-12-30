# Developing MarkFlip

Use Python 3.12, uv, Node 24, npm and Make. Run commands from the root of a clone. If you unpacked an archive into another project, keep its files separate and check the Git root before committing.

## Start with the recorded runs

```sh
python3 scripts/check_foundation.py
make replay
```

The first command checks project files, links and fixtures. The second replays the stored evidence. Neither needs a model account. A recorded mismatch such as the Ministry Quick reply should still fail its grade when the replay succeeds.

## Run the apps

| Command | What opens |
|---|---|
| `make probe` | The [public app running locally](http://127.0.0.1:4178/), with the PDF inspector and hosted results |
| `make app` | The [local task workspace](http://127.0.0.1:8765/) with the read-only Python evaluator |
| `make serve` | The previously built task workspace without reinstalling anything |

The two web builds share the lockfile in `apps/web`. The browser inspector uses a PDF.js worker. The task workspace uses a separate loopback API. Only the static inspector and downloads go to GitHub Pages.

## Test a change

These commands mirror the [build workflow](../.github/workflows/foundation.yml). Run them after stopping the preview servers. The optional `lab` group installs the disposable task manager and PDF editing tools outside the published SDK.

```sh
uv sync --locked --group app --group field --group lab --python 3.12
.venv/bin/python -m pytest tests examples/field examples/comparison examples/lab
.venv/bin/ruff check packages/core/src apps/api tests examples scripts/score_hosted.py scripts/ingest_trial.py
.venv/bin/mypy packages/core/src apps/api examples scripts/score_hosted.py scripts/ingest_trial.py
npm --prefix apps/web ci
npm --prefix apps/web exec -- playwright install chromium
npm --prefix apps/web run build
npm --prefix apps/web test
npm --prefix apps/web run probe:build
node --test apps/web/probe/tests/*.test.mjs
node examples/field/reproduce.mjs
npm --prefix apps/web run probe:browser
```

The normal browser suite uses bundled fixtures. [Public issuer checks](TEST-EVIDENCE.md) need copies matching their pinned hashes. [Repeat the controlled PDF edits or task writes](../benchmarks/lab/README.md) only in new local folders. `make blackboard` installs the locked Irys MCP package and replays calls in disposable boards.

## Where changes belong

- [Python task evaluator](../packages/core/src/markflip/) owns task identity, timestamp validation and grading. The [API](../apps/api/) adapts requests.
- [TypeScript checks](../apps/web/probe/core/) serve the browser and Node CLI. Keep presentation in [browser components](../apps/web/probe/browser/).
- [Contracts](../contracts/README.md) describe accepted inputs and report versions. Keep tests and examples in step with changes.
- [Benchmarks](../benchmarks/README.md) distinguish authored controls, recorded answers and separate destination captures. A changed source or label needs a new revision. Do not refresh checksums to hide a mismatch.

Keep raw runs and private files under ignored `.local/` directories. Never stage credentials, personal files or unredacted task identifiers. See [security](../SECURITY.md) and [download packaging](INSTALL.md).
