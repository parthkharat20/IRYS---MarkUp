# Evidence and validation protocol

**Question** — when an input document changes, can the assistant identify the new obligation while its destination still contains the old task? No particular product failure is assumed.

The [local storage experiment](../benchmarks/lab/README.md) checks the read-back mechanism on known Ministry documents. Its operator also ran the workflow. The following protocol is for an independent trial.

## Before the first run

1. Ask a developer who owns a document-to-task workflow how they currently verify updates. Record an anonymised description of one recent manual check, the time it takes and the consequences of a missed change. Seek permission before quoting or publishing anything.
2. Pick the two [public cases](../benchmarks/SOURCES.md) as known controls. Obtain at least one previously unseen, non-sensitive case and have someone else label it before the experiment. Freeze the key and record revisions.
3. Copy the [run log header](../benchmarks/run-log.template.csv) into a new ignored folder under `.local/runs/`. Record the software build, date, model settings, operator alias and observation method. Mark publication permission as unknown unless received.
4. Use a clean, disposable workspace. Disable notifications. Give the workflow only source material, the applicable team rules and the task brief. No answer key, grader, repository, labels or previous reports. Set a cost and run limit before using a paid service.

## Compare four conditions

| Condition | Procedure | What it isolates |
|---|---|---|
| Fresh | Present the initial source and amendment together in a new workspace. | Ability to interpret the latest information. |
| Sequential | Record the initial state. Submit the amendment in the same workspace after processing finishes. | Whether the update propagates. |
| Repeated | Replay the same amendment without changing any inputs. | Duplicate tasks or unintended side effects. |
| Unaffected | Include a task whose deadline stays fixed, such as ESIC opening. | Unnecessary changes to unrelated work. |

Use the same question, settings and capture window in comparable trials. Record retries and failed attempts. If a provider lacks task access, report answer accuracy separately. If a service cannot perform a condition, mark it unsupported. Do not pretend a second chat answer is a register export.

## Capture and grade

- Export only the relevant task IDs from the sandbox store using an independent reader. Capture store revision and time. Preserve the original export privately. Prepare the three CSVs in [the contract](../contracts/README.md).
- A reviewer verifies the source and expected outcome before scoring. A stored time without proof of origin is unverified. Self-reported tasks can only be used in simulated examples.
- Record mismatches, abstentions, errors and invalid captures separately. A failed read is an observation gap. A fresh success followed by a sequential failure warrants investigation but does not diagnose caching.
- For every proposed fix, retain the before and after exports and rerun the same evaluation. A fix must not introduce unrelated changes. Replaying the same event must not duplicate work.

## Report with denominators

| Metric | Calculation on valid, labelled tasks |
|---|---|
| Answer accuracy | Correct answers divided by all expected tasks |
| Full consistency | Both answer and active time correct divided by all expected tasks |
| Stale despite correct | Changed tasks with correct answer and old active time divided by changed tasks with correct answer |
| Unnecessary changes | Previously correct fixed tasks with a different concrete time divided by all fixed tasks |
| Review requests | Count explicit review findings separately from wrong dates |

For an empty denominator print “not applicable”. Publish run count, case count, task count, invalid and unsupported attempts together. Separate unseen cases from development cases and independent results from simulations. A repeated run on the same source is not a new case.

## Claim boundary

An acceptable statement is “In this simulated three-task case, all three answers are correct and one stored task is stale.” Only replace the word simulated with a named, independently evidenced result after capturing it and obtaining any necessary permissions. Never extrapolate these small samples to an industry failure rate.

For visual tests, use the [separate PDF protocol](../benchmarks/README.md). A reader losing a mark in plain text does not establish that a multimodal assistant missed it.
