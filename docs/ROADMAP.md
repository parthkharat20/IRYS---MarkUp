# Implementation tickets

Read [NEXT.md](../NEXT.md) for the active ticket. The order below protects the first reproducible result. Dates are working targets in IST. Each ticket needs its own verification. A planning file is never proof of completed functionality.

## PDF inspector · Public release live, outside trial open

The [public inspector](https://parthkharat20.github.io/IRYS---MarkUp/#inspector) covers browser inspection, test authoring and replay. The [developer build](PROBE.md) includes the CLI, SDK, two extraction modes and automated controls. See [field results](PROBE-RESULTS.md) and [recorded model and local Irys trials](COMPARISON.md). T9 still needs independent labels and external use. T10 has a [captioned walkthrough](walkthrough.mp4). The YouTube walkthrough is public and the entrant confirmed the Hack2skill submission. Independent trials remain open. These field tests do not complete MF-02.

## MF-01 · Offline replay | 22–23 December | Implemented

Build only the Python evaluator, CLI and tests in [core](../packages/core/README.md). The [contract](../contracts/README.md) and [test matrix](../tests/README.md) define acceptance. Start with a failing test for the case where the answer is correct but the old task remains.

- Create installable metadata, typed source, a development lockfile and the CLI entry point. Keep the runtime offline.
- Validate headers, exact IDs, timestamps and ambiguous observations. Match by ID, never row order. Use a correct error code for each class of outcome.
- Compare parsed reports for both cases against the two golden examples, validate the JSON schema and run the negative tests. Include a generated third case with unfamiliar IDs.
- Document working commands. Record actual results in the handoff and add the Python tests to CI. No web code, model calls, task writes or databases.

## MF-02 · Evidence from one real workflow | 22–25 December | Local storage tested, independent trial open

The [Todoman experiment](../benchmarks/lab/README.md) recorded real local exports on a known case. An independent operator and an unseen, independently labelled pair are still required for MF-02.

Follow [the protocol](EVALUATION.md). Recruit one willing developer who can export a sandbox task list. Freeze an unseen source pair and its reviewed key before the run. Record both success and failure. Compare a fresh run with a sequential update and repeat delivery. If an integration cannot export a register, classify it as answer-only.

Done when a reviewer can follow the source, input order, assistant answer and stored task on at least one independently observed run, or when access limitations are documented and the demo is explicitly restricted to simulation. An access limitation does not count as an independent run.

## MF-03 · Reusable SDK and automation | 24–26 December | Implemented

Package the public Python interface, provide a minimal consumer example, build an installable distribution and validate it in a clean environment. The example CI job should fail the intentionally stale fixture and pass the corrected one using explicit exit assertions. Record the tested versions and show that a new case needs no code edit.

## MF-04 · Review screen | 26–27 December | Implemented

Follow [the review design](REVIEW.md). Import the report locally. Show provenance and each time, keep the selected task visible and distinguish invalid files from valid reports with failures. Test keyboard navigation, narrow screens and offline loading. Defer the API if an offline viewer is enough.

## MF-05 · Demonstrate a safe fix | 27–28 December | Simulated walkthrough ready

Begin with a human making the change in a sandbox and re-export the register. Retain the failing and corrected reports. Only if needed, implement the proposal workflow in [architecture](ARCHITECTURE.md) including changed-revision rejection, duplicate delivery, read-back and failure recovery. No real schedules are changed.

## MF-06 · External trial and submission | 28–31 December | Submitted, external trials open

Track consented independent trials and fresh-install feedback. The [Challenge 02 submission](SUBMISSION.md) links the public walkthrough and reproducible evidence.

## Cut order

Drop automated repair, hosted storage, additional providers, extra visuals and the live API before cutting the replay test, independent evidence, reproducible setup or demo. A missed research target changes the claim, never the answer key.
