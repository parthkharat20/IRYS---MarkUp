# Local replay transport

`make app` builds and starts the review app on `127.0.0.1:8765`. Use `make serve` if dependencies and the browser build are already present. The optional `app` dependency group leaves the SDK and CLI dependency-free at runtime.

`POST /api/v1/evaluate` accepts one JSON object with five string fields. `metadata`, `key`, `answers` and `register` contain the UTF-8 text of the corresponding [case files](../../contracts/README.md). `origin` is `simulated` or `independent`. Requests are limited to 1 MiB. A valid comparison returns HTTP 200 and a v1 report even when a task fails. Invalid shape returns 400, invalid evidence 422, oversized requests 413 and unsupported content type 415.

The server accepts loopback hostnames and rejects cross-origin browser requests. It processes files in memory, serves the built review UI, and sends no provider requests. There is no public service or write endpoint. Run its contract tests with `uv run --locked --group app pytest tests/test_local_app.py`. See the [browser app guide](../web/README.md).
