# System design

**Status** — the Python evaluator, CLI, local browser app and loopback transport implement stage 1 replay. Capture integrations and stage 2 remain planned. See [decision 0001](decisions/0001-local-core.md).

## Stage 1 · read-only replay

A reviewer labels the expected outcome from a dated source. The operator exports the assistant's answers and independently snapshots active tasks at a defined revision. These inputs meet only inside the evaluator.

```mermaid
flowchart TD
  S["Official amendment"] --> H["Human review"]
  H --> K["Private answer key"]
  S --> W["Workflow under test"]
  W --> A["Assistant answers"]
  W --> T["Sandbox task store"]
  T --> R["Independent export"]
  K --> E["Offline evaluator"]
  A --> E
  R --> E
  E --> J["Versioned JSON report"]
  J --> C["CI check"]
  J --> V["Reviewer view"]
```

| Boundary | Owns | Must stay out |
|---|---|---|
| [Core](../packages/core/README.md) | Validated domain objects, comparisons, report types and CLI | Web frameworks, provider SDKs, database calls |
| Case authoring | Official references, revision, task IDs, private expected outcomes | Vendor-specific scoring and secret data |
| Capture adapter | Normalising provider output, storing run metadata, exporting the task register | Expected results or permission to change them |
| [API](../apps/api/README.md) | Optional loopback transport, upload limits, error translation | Independent scoring rules |
| [Web](../apps/web/README.md) | Read-only report viewer, filtering and explanation | Credentials, recomputation of outcomes |

Dependencies point toward the Python core. The CLI and FastAPI adapter both call the same evaluator. The web client reads the [versioned contract](../contracts/README.md). The report viewer consumes only the report. The replay form passes an explicitly selected key to the loopback evaluator for that request.

## Run boundary

- Assign a case revision before the run. Capture the starting task set, provider or build ID, input order, timestamp, run ID and final store revision alongside the result. These belong in the evidence log, outside deterministic report content.
- Match by stable task ID within one case. Only use active tasks from the scoped register. Missing or additional rows invalidate that comparison and remain visible to the operator.
- Keep original evidence read-only. Store redacted derivatives and their provenance separately. A new observation creates a new run, including after an approved fix.
- For the first demo, use CSV, local files and JSON. One process is sufficient. No database or model is needed to replay the result.

## Stage 2 · isolated correction, if justified

Model a dependency only with an explicit rule. For example, the MHI internal review occurs seven calendar days before bid submission. Carry the source revision, changed task ID, old value, proposed value, reason, approver and expected register revision in a proposal. Do not infer a task update merely because two dates agree.

1. Preview affected tasks. Refuse ambiguous dates, conflicting revisions or cycles.
2. A person approves the exact proposal. A changed document or register invalidates the approval.
3. Apply only to a disposable sandbox with an idempotency key and a conditional write. Repeating the request must not create another task.
4. Re-read the register independently and rerun the evaluator. After a timeout, check stored state before retrying. A partial update stays unverified until reconciled.

When shared runs need persistence, introduce PostgreSQL with migrations, scope every record by workspace and deny cross-workspace access. Model runs, source revisions, task observations and approval events separately. Keep provider responses and credentials out of the report. Use [security controls](../SECURITY.md) before receiving untrusted uploads.
