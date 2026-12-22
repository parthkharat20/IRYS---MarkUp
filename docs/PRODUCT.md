# Product requirements

**Primary user** — a developer maintaining an assistant that reads revised documents and creates or updates tasks. Their reviewer needs to understand which commitment changed, what the assistant said, and what is still scheduled.

**Decision** — before releasing an assistant update, can the team demonstrate that affected tasks moved to the correct dates while unaffected tasks were preserved?

## First use

A developer supplies a reviewed scenario, an assistant answer export and a separate task snapshot. MarkFlip joins these by stable ID. The report distinguishes incorrect answers, unchanged old dates, unexpected edits, missing observations and correct work. The developer can rerun the same case against the next build and keep the report with the build.

Start with the [ESIC example](../contracts/examples/esic-stale.json). Two tasks have the same correct time for different reasons. A system that groups by date will accidentally lose a commitment. The [MHI example](../contracts/examples/mhi-clean.json) adds a dependent review task defined by an explicit team rule.

## Required outcomes

| ID | Requirement | Observable acceptance |
|---|---|---|
| P1 | Repeatable offline evaluation | Identical inputs yield the same report content and exit code, even with rows reordered. |
| P2 | Distinguish a correct answer from a correct action | The simulated ESIC example scores 3/3 answers, 2/3 combined matches and identifies the exact stale task. |
| P3 | Preserve unaffected tasks and explain dates | Every result carries a source reference. A change to a fixed task is flagged independently. |
| P4 | Handle uncertainty without guessing | Incomplete or malformed inputs, explicit abstentions and confirmed mismatches are distinguishable. |
| P5 | Support another team's integration | A new developer can supply another case in the same format with no changes to scoring code. |
| P6 | Make the evidence auditable | Every shown result states simulation or independent capture. Each published claim is linked to a reproducible run. |

## Scope for a useful first release

1. Ship the offline Python package and CLI with a stable report contract, fixtures and a repeatable CI example.
2. Record one end-to-end sandbox run from an actual workflow. Compare its response with an independently exported register and verify the source interpretation manually.
3. Show the report in a small browser viewer and demonstrate the same test after a fix. If time is short, keep the CLI and the evidence.

Postpone autonomous repairs, cross-tenant service hosting, general document comprehension, multi-agent orchestration and production calendar integrations. The visual PDF experiments are a second line of testing for where information could be lost. The main product judges the result of a workflow.

## What would change the plan

If independent runs do not reproduce the hypothesised stale-task error, report that finding. Ask developers which observed failures they would keep as release tests. Narrow the demo to verified behaviour and keep deliberately broken examples clearly labelled. Do not manufacture a vendor failure.

See [evaluation](EVALUATION.md), [architecture](ARCHITECTURE.md) and [milestones](ROADMAP.md).
