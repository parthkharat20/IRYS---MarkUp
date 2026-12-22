# 0001 · Start with an independent local evaluator

**Status** — accepted as the planning baseline, 21 December 2026. Revisit when an integration exposes a requirement the file workflow cannot satisfy.

## Context

A model can report a successful action even when the destination has a different value. A test that asks the same model what it wrote cannot establish the destination state. The team's time is limited and the judge should be able to run a meaningful example without credentials.

## Decision

Use a typed Python 3.12 core with a small CLI. Read frozen CSV snapshots and emit versioned JSON. Capture expected values by human review. Keep actual task exports independent. Use a single Python package for the SDK and CLI, then a React, TypeScript and Tailwind viewer. Add a thin FastAPI adapter only when local integration needs a service.

| Technology considered | Trigger to introduce it |
|---|---|
| PostgreSQL | Several operators need shared history or approval transactions. |
| NetworkX | Explicit multi-step dependencies and cycle detection exceed simple declared rules. |
| LangGraph | The capture or review workflow genuinely needs checkpointing and resumption. |
| PDFium or an alternative PDF reader | A tested visual extraction experiment needs rendered pages. Check licence and packaging before selection. |
| IRYS or another provider | A real, permitted evaluation run has defined inputs, cost limits and an independent observation path. |

## Trade-offs

This makes examples inexpensive to reproduce and keeps provider dependencies outside CI. A file snapshot alone cannot authenticate its own origin or prove a write occurred. Independent evidence and a run log remain essential. The core starts with a single timezone and a fixed task set, so additions, cancellations and international scheduling need a future contract revision.

Record a new numbered decision for a changed contract, data boundary or major dependency. Include context, options, decision, failure modes and what would reverse it.
