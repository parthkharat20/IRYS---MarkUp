# Contributing to MarkFlip

Start with [local setup](docs/DEVELOPMENT.md), [current status](NEXT.md) and the [test plan](tests/README.md). For sensitive reports, follow [SECURITY.md](SECURITY.md).

1. Pick a specific user outcome. Describe the failing case, verified expectation and smallest acceptance test. Discuss a contract change before implementing it.
2. Work in a focused branch when using Git. Example names are `feat/mf-01-replay` and `test/esic-snapshot`. Preserve unrelated edits.
3. Prefer a failing regression test followed by the narrowest useful fix. Keep business rules in the core and validate external data at its boundary.
4. Run the foundation check and relevant product tests. Include exact commands and outcomes. A documentation-only contribution should verify local links, naming, instructions and examples.
5. Submit a focused diff. Explain changes to dependencies, public formats, security boundaries or evidence. Request review for label changes and any operation that writes to a sandbox.

## Data contributions

Describe where you obtained the example and what can be shared. Submit fictional or approved redacted content only. Provide a source location, a stable task ID, before and expected values, and a case where no time should change. Label simulated data explicitly. Do not attach credentials or personal records.

## Review criteria

The reviewer can reproduce the result without private access, or the restricted portion is explicitly identified. New behaviour has tests, public examples agree with the implementation, and documentation states what is actually working. Keep failures visible in the record. Changes to the benchmark key require a new case revision and evidence.
