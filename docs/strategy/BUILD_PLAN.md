# Proposed build plan · MarkFlip for document pipelines

Planning only · [Why this direction](PRODUCT_BET.md) · [Measurements](EVIDENCE.md) · [Architecture by section](ARCHITECTURE.md)

**Ship one loop.** A developer opens a PDF in Chrome, sees a lost deletion mark, saves a reviewed test, and runs it on their own conversion before and after a change. Start with the real MHI date cell. Put the existing simulated task replay behind a secondary link. Keep MF-02 open under its own evidence rules.

All work below is proposed. The short IDs let a smaller model work on one ticket without loading the entire research discussion. They do not renumber or complete the [existing roadmap](../ROADMAP.md).

## First five hours

These timeboxes define when to reassess the scope. Actual engineering time will vary.

| Time | Work | What must exist at the checkpoint |
|---|---|---|
| 0–30 min | Establish the correct project checkout, run the foundation check, reproduce the MHI cell, save the original digest. Identify a second reviewer and outside users early. | One actual ambiguous output with provenance. Outreach is owner-authorized only. |
| 30–90 min | T1. Write a red test for the two unmarked dates. Freeze the narrow policy and a minimal versioned contract. | Test fails for the intended reason. A real example and a deliberately marked control have separate origins. |
| 90–150 min | T2. Pure checker and table-driven negatives. | Same answer after repeated evaluation, clear outcomes for all four states. |
| 150–205 min | T3. CLI consumes exact bytes and observed capture. | Machine-readable fail and control pass, plus a digest mismatch and a review. |
| 205–260 min | T4. Prove local browser render, text inspection and empty-page handling. | Inspect MHI p. 1 and RSHA p. 4 without a PDF upload. |
| 260–300 min | Review evidence, protect the old build, document which steps are still manual. | Decide whether to continue browser authoring, use local captures, or narrow to the CLI. |

If five hours is the *total* remaining budget, finish the reproducible CLI with a small independent capture adapter first. Cut browser automation, alternate extractors and extension work. A labelled manual pass demonstrates the rule only. Do not promise a verified fix until an independent output passes.

## Execution order and model budget

| Work block | Suggested effort after the first checkpoint | Dependency | Exit condition |
|---|---:|---|---|
| T5 and T6 · author and capture | 5–7 hours | T1–T4 | A user can create a test from a fresh page and a developer can replay a real field. |
| T7 · actual comparison | 3–5 hours | T6 | Same frozen assertion, two independently captured outputs and a preserved control. Report a null result if necessary. |
| T8 · reliability and challenge | 3–5 hours | T5–T7 | Fresh install, launch path, safe error behavior, public reproducibility and existing app intact. |
| T9 and T10 · evidence and distribution | Start recruitment immediately. Reserve two calendar days for responses. | Freeze protocol early, run after T8 | Independent attempts and accurate claims. Publish only with permission. |

Reserve the final day for retesting, recording and the signed-in submission. [The repository targets 31 December](../SUBMISSION.md). Recheck the actual dashboard cutoff before scheduling. Never consume time just to hit a quota.

**Spend stronger reasoning on three reviews** — the contract and claim boundary after T1, whether the comparison is independent after T7, and a skeptical review of results before recording. Narrow implementation and tests can go to smaller models. One ticket per session. Use the mandatory repository instructions and startup checks, plus only the specified design sections and owning files. Use `rg -n '^## ' docs/strategy/ARCHITECTURE.md` to find section ranges. Do not paste full transcripts, PDFs, generated output or the research report into each session.

### Copyable task instruction

```text
Implement only ticket T__ from docs/strategy/BUILD_PLAN.md in the approved checkout.
Read AGENTS.md, NEXT.md, the relevant roadmap and security/test instructions,
then the architecture sections listed in this ticket. Preserve existing work.
Run the foundation check first. State the observable acceptance condition.
Start with the named failing test and record the failure. Limit changes to the
ticket's owning files. Keep expected labels out of captures and parser inputs.
No publication, external messages, remote pushes or other tickets.
Run focused tests, existing affected checks and the foundation check.
Return changed files, red then green evidence, commands, actual outcomes,
unresolved limitations and the smallest handoff for the next ticket.
If a contract gap changes the meaning of a pass, stop that dependent part
and report the exact conflicting inputs. Do not silently relax a rule.
```

Hand back at most 12 lines plus failing diagnostics. The next model receives the commit or file list, test command, one example and open decisions. Keep changes to package scripts, generated types and lockfiles sequential. Do not ask separate models to redesign the formats.

## Implementation tickets

### T1 · Freeze what “passed” means

**Owner** — experienced reviewer for the decision, smaller model for schemas. **Read** A1, A4–A5, [current contracts](../../contracts/README.md), [test plan](../../tests/README.md) and [decision 0001](../decisions/0001-local-core.md). **Own** new `contracts/field/`, a new decision record, `apps/web/probe/` test scaffolding, scoped codegen and npm scripts.

- Write the first behavior test with a new neutral field ID. The observed cell is `10-11-2026`, newline, `13-10-2026`. It must fail with `OLD_UNMARKED` even though the active date is present. Record an actual assertion failure against a deliberately incomplete implementation. A missing import is insufficient.
- Define schemas, strict decoding including duplicate keys, generated types, version checks and the distinction between policy result and CI eligibility. Create original valid and invalid example files. No changes to the existing task schema.
- Add strict Node 24 compilation and test scripts `probe:build` and `probe:test` under the existing npm boundary. Use existing AJV and code generation where possible. Pin justified additions and lock them. Preserve web build and test commands.
- **Handoff** — passing schema tests and one clearly identified red behavior test for T2. Keep T1 and T2 on the same development branch until the test is green.

### T2 · Pure field checker

**Read** A4–A5 and T1’s schemas. **Own** `apps/web/probe/core/` and rule tests. No DOM or filesystem.

- Parse only the specified date cell language and represent dates without local timezone conversion. Return deterministic reason, offsets and digests supplied through verified input. Never choose the larger or later date.
- Red then green on T1. Add reversed order, only old, only new, correctly struck old, struck current, empty complete field, invalid leap day, mixed separators, duplicate tokens, arbitrary HTML, extra dates, unsupported times, incomplete mapping, changed revision, cross-field substitution and equal old/new key.
- Test two new field IDs and unrelated dates. Include a fixed neighboring field without an old date, then introduce a spurious second date. Preserve the declared origin and assert complete result equality on repeat.
- **Check** — `npm --prefix apps/web run probe:test`. Supply at least one positive, one negative, one review and one invalid vector for reuse by CLI and browser.

### T3 · Local CLI and CI gate

**Read** A3–A5. **Own** `apps/web/probe/cli/`, CLI integration tests, local consumer example and new script entries if needed.

- Start with a subprocess test where source bytes change but the filename stays fixed. Expect exit 2. Validate size, type and exact source and observation digests. Reject invalid or mismatched inputs before scoring.
- Give `check` a documented interactive result and `--ci` a stricter provenance gate. Both call the same rule. A real pipeline failure stays a failure. A would-be pass on manual, synthetic or preview evidence is review in CI. Expose no arbitrary shell command flag.
- **Check** — build, run the four vectors as processes and assert stdout JSON, stderr redaction and actual exit codes 0, 1, 2 and 3. Feed a changed observation with the same assertion. Show the result without altering the original files.

### T4 · Render and inspect locally

**Read** A2–A3 and A7, [security](../../SECURITY.md), [viewer build](../../apps/web/scripts/standalone.mjs). **Own** separate probe Vite entry, worker, preview component and browser smoke tests.

- First test a visible page with no text layer. It must stop at review. Test malformed, oversized, encrypted and cancelled documents. Use repository-owned substitutes in CI.
- Pin the reader and package its worker and fonts locally. Compute the digest before transferring buffers. Show selectable text with an accurate reader/version label, one rendered page, page navigation, clear and cancel. No PDF uploads or model calls.
- **Check** — add `probe:browser` for Chromium. Block outbound calls after loading static resources. Verify both cited public pages locally by digest. Ensure the original standalone viewer still builds and opens offline. If the worker cannot be safely served, keep local capture import and record the limitation.

### T5 · Author one test in Chrome

**Read** A2, A4–A5. **Own** probe review components, downloads and browser interaction tests.

- Start with a keyboard-only test from selecting the field to downloading a validated assertion, reloading it and viewing the identical result as the CLI. Provide manual text and box selection, a page locator, old and active values, “unclear” and confirmation. Clearing the source clears all associated state.
- Never require JSON editing for the first inspection. Keep the source, observed excerpt, ambiguity and suggested next step visible. Let users export the assertion separately from observations. Redact output by default.
- **Check** — keyboard focus, 375-pixel width, changed page invalidation, mismatched PDF, untrusted markup rendered literally, identical reason codes and no sustained storage. Target first visible source/text comparison within one minute of opening a supported file. Measure instead of promising it.

### T6 · Real capture independent of the key

**Read** A4, A6, [research inputs](EVIDENCE.md) and [development conventions](../DEVELOPMENT.md). **Own** `examples/field/`, optional Python dependencies with matching lock, tests and capture instructions.

- First test a table where the neighboring row has the same date and a second copy of the requested row appears elsewhere. Require unique structural mapping or review. No lookup by expected value.
- Provide a local Python 3.12 sample accepting a PDF and neutral page/column/row selector. Use extracted table structure. For MHI, match a cell whose complete label is the selected row label, then the designated date column in that row. Keep both dates and line breaks. If the label is embedded in a parent table’s prose, do not select it as a row. Reject duplicate exact rows.
- Record parser version, input digest, page, stage, mapping method, exact output digest and run identity separately. A second command may reproduce the recommended repository’s concatenation as a distinct, clearly labelled comparison. Repeated values in that stream must never be silently deduplicated.
- **Check** — capture in an environment with no key or reports. Run T3 separately. Reversing the expected values cannot change captured bytes. Use a second unfamiliar label, a missing row and an empty scanned page. Do not record a hosted IRYS result.

### T7 · Prove or disprove the improvement

**Read** A6 and the evaluation protocol below. **Own** a separate alternative reader or adapter, comparison script, fixture controls and run notes. Strong review required before claiming a fix.

- Begin with a struck date, an underlined date and an unchanged adjacent row. Test that an underline or border cannot delete the active date. Prefer a pre-existing reader that preserves deletion formatting when available and permitted. Otherwise try a general geometry-to-markup transformation without access to expected dates.
- Compare the same artifact at the same stage before and after the change. Freeze the key and neutral selector first. Keep the adapter independent of the field checker. Record clean controls and all attempts. Show raw pre- and post-cleaner excerpts when inspecting a real text pipeline.
- **Check** — the desired demonstration has a genuinely unmarked baseline, a separately produced passing representation and an unchanged adjacent field. Keep manual corrections in a different group. If this fails or only works on MHI, publish that limitation and keep the diagnostic useful without automating repair.

### T8 · Make the release reproducible

**Read** A7, [existing CI](../../.github/workflows/foundation.yml) and [submission gates](../SUBMISSION.md). **Own** challenge page, original fixtures, Playwright coverage, CI additions, release documentation and integration only.

- Give visitors an optional 15-second blind challenge using a fictional pair, show its provenance and include a cosmetic control. Hide labels and revealing paths until the visitor chooses. Keep this separate from real field results.
- Add an original redistributable two-date document and controls so a fresh clone can run a live conversion without issuer availability. Preserve all existing benchmark bytes. Supply a new `make probe` entry for the local page and `make probe-check` for deterministic CI. Document every prerequisite.
- **Check** — fresh checkout, locked installs, no provider credentials, no test-time network for documents, unchanged v1 tests, new data parity, resource limits, failed reads and safe cancellation. Avoid private inputs in test artifacts. Publish only a static build and approved original examples after permission.

### T9 · Independent evidence

**Owner** — human reviewer for labels and decisions. Smaller model may prepare templates or analyze redacted logs. **Read** the protocol below and [task evidence boundaries](../EVALUATION.md). **Own** evaluation instructions and approved aggregate results only.

- Recruit an independent reviewer for unseen documents. Lock a version and record the exact test list before scoring. Invite unaided outside attempts with permission. Keep participants, labels and raw captures private.
- **Check** — every reported figure maps to a run, version, source class and denominator. Report exclusions, abstentions, failures and negative feedback. A blocked attempt is a record of access, never a successful trial. Do not change MF-02 on the strength of this separate work.

### T10 · Launch package

**Read** [product and GTM rationale](PRODUCT_BET.md), [submission checklist](../SUBMISSION.md). **Own** README entry point, short demo script and approved evidence summary. Update [NEXT.md](../../NEXT.md) only for actual milestone changes.

- Record the walkthrough below on a clean machine. Ask an outside developer to reproduce it from the README. Test links and downloads signed out. Prepare an upstream reproducer with a narrowly scoped technical question.
- **Check** — one accurate pitch, one clear main action, runnable test, labelled limitations, current release commit and actual engagement figures. Prepare publication drafts only. Owner approval is required for external posts, outreach, upstream contributions and filing.

## Prospective evaluation protocol

**Freeze three separate sets.** Development includes MHI, RSHA and the 30 fictional pairs. The challenge uses fictional options and numbers, which cannot measure the date checker. Author a separate control set for date assertions. For external validity, aim for at least ten fresh public documents from three issuers including superseded dates, ordinary dates, underlines, ambiguous or scanned pages. Include at least three clean and three genuinely changed fields. Count documents, pages and fields separately. Keep failed searches and unsupported formats visible.

1. Before opening observations, a second person records source digest, page, field, printed lexemes, meaning and confidence. Resolve disagreements or mark unresolved. Freeze date grammar, checks, versions and exclusion rules. If tuning resumes, move those documents to development and collect new holdouts.
2. Keep the naturally occurring source mix separate from designed stress cases. In a stress set include a date moving earlier, reversed layout, old value repeated elsewhere, two identical values in neighboring fields, a table border, underline, missing page and a clean control. Do not choose only files that fail.
3. Capture a named plain-text conversion, a formatting-aware alternative and, when available, the actual final context. Include a simple “current string present” baseline, a document nonempty baseline and the closest practical audit tool on identical inputs. Document unsupported comparisons. No claim that another tool misses something without running it.
4. Have a human independently classify each captured field as preserved, hazardous or indeterminate using the declared policy. Compare the checker’s decision to that observation label. Separately report whether the parser preserved the source meaning. A correctly detected hazardous example is a checker success and a parser failure.
5. For a genuine repair, compare the same source, assertion, selector and field across both versions. Keep the control field and list new regressions. Any change to the source bytes or reviewed assertion starts a new comparison. Do not silently remove failures on retry.
6. Optional AI experiment only with permission and a defined spend limit. In fresh sessions compare raw extracted text with the same field in a formatting-preserving representation or rendered image. Use identical neutral questions, no labels or filenames, fixed model/settings, randomized order and no write tools. Ask for a date or explicit abstention. Use deterministic exact date grading against the frozen key. Report correct, incorrect, review and failed requests separately by arm. A correct answer in both arms is a valid result. A model arm tests answers only.

| Metric | Calculation and interpretation |
|---|---|
| Dangerous misses | Hazardous fields marked pass / independently labelled hazardous fields. Show the individual misses. |
| False alarms | Preserved fields marked fail / preserved fields. Report reviews separately so abstention cannot hide poor coverage. |
| Coverage | Automated pass or fail / attempted fields, with review, invalid, unsupported and missing counts. Split manual from automatic mapping. |
| Improvement | On matched fields count hazardous → preserved, preserved → hazardous, unchanged and unresolved. Include data from controls. |
| Effort | Clock time to first correct diagnosis, test saved and successful rerun. Compare with a manual check on similar files. Include people who could not finish. |
| Adoption | Distinct consented outside participants who attempted, imported real output, exported a test, reran it or retained it in CI. Keep these stages separate. |

Report counts before percentages and “not applicable” for empty denominators. A handful of documents can demonstrate behavior. It cannot support a general accuracy claim. If even one hazardous case passes, show it and narrow the supported subset before describing this as a release gate. If review dominates, present an assisted diagnostic. No external attempts means no traction claim.

## Recording plan · 150 seconds

| Time | Show |
|---|---|
| 0–15 s | Two dates survive in plain text. Ask which one was cancelled. Reveal the public source and its legend. |
| 15–40 s | Open the PDF locally, name the parser and show the actual cell. Point out why searching for the right date passes. |
| 40–70 s | Confirm the field and save a test. Run it against a separately captured baseline. Show the reason, page and failing exit. |
| 70–100 s | Swap in a real alternative extraction, rerun unchanged checks and show the neighbor. If no real improvement exists, demonstrate an accurate review on the second document instead. |
| 100–125 s | Show a fresh outside attempt or the self-reproducible open-source example. State exactly what is measured, down to the denominator. |
| 125–150 s | Show the unsupported scan or another honest limitation, then the public trial and one command. Invite users to bring a document that breaks the test. |

**Cut order** — remove extension packaging, extra providers, model experiments, automatic suggestions, animated polish and public SDK packaging first. Protect the real capture, frozen test, clean control, independent comparison, outside trial, reproducibility and accurate claims.
