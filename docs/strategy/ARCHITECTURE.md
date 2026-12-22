# Proposed architecture · PDF field regression tests

Design only · [Product rationale](PRODUCT_BET.md) · [Research](EVIDENCE.md) · [Execution order](BUILD_PLAN.md)

## A1 · Boundary and first release

One user opens a public amendment in Chrome, sees the rendered row and the named reader’s output, confirms the superseded and current dates, and downloads a small assertion. A developer runs that assertion against a **fresh, independently produced field excerpt** from their own pipeline. No server, credentials, model or task store is needed to evaluate it.

The first supported assertion is deliberately narrow. A field contains exactly one active numeric calendar date and at most one struck date. Use day-month-year with a four-digit year and a consistent dot or hyphen separator. The policy checks whether the old value can still be mistaken for active text. It does not interpret legal deadlines, infer times, determine the latest notice, parse arbitrary prose or schedule actions. Unhandled cases stay visible for review.

**Preserve the shipped product.** The [Python evaluator](../../packages/core/README.md), its [v1 report](../../contracts/README.md), the [local API](../../apps/api/README.md), [offline viewer](../../apps/web/README.md) and [task evaluation protocol](../EVALUATION.md) remain unchanged. The new assertion tests source-to-text preservation. It cannot produce task results. Cross-link a task replay by shared source revision and human-confirmed field mapping only. A date here must never silently become a timestamp in the task contract.

Record a new architectural decision when implementation is authorized. The proposed exception to the current Python-first design is one **separate** pure TypeScript library for the new check, shared by Node 24 and the browser. This buys a zero-install trial without sending a PDF to a server or duplicating scoring rules. If worker feasibility fails, keep the static page as a reviewer for local capture files and run extraction locally outside it.

```mermaid
flowchart LR
    S[Original PDF] --> W[Browser worker]
    W --> V[Rendered page and text preview]
    V --> H[Human review]
    H --> K[Frozen assertion]
    S --> P[Independent parser or pipeline]
    P --> O[Observed field excerpt]
    S --> D[Source digest]
    K --> E[Pure field check]
    D --> E
    O --> E
    E --> R[Result and reason]
    R --> B[Chrome review]
    R --> C[CLI and CI]
```

The assertion is an expected value. The pipeline never reads it. The reviewer can see an observation while authoring a local test, so distinguish an author-created regression from independent evaluation. For reported accuracy, another reviewer freezes the expected label before looking at any output. Observed payloads, settings and optional model responses stay separate.

## A2 · One page, two user journeys

**First visit.** Put “Try an example” and “Open a PDF on this device” above the fold. Offer a short locally owned fictional challenge, labelled as such. Show the exact same plain string for two documents, ask which option is marked, then reveal both rendered pages and labels. Include a cosmetic control. Explain why the strings cannot distinguish the answers. Keep the challenge separate from the date rules.

**Own document.**

1. Select a PDF and page. Show progress, cancellation and the page count. Display source and extracted text side by side on desktop, with a toggle on mobile. Identify the actual reader, method and version. The default label is “PDF.js plain text preview”. Never label that view as the user’s model input.
2. Flag a populated page with no text. If numeric dates exist, offer keyboard-selectable candidates in reading order with “show on page”. Highlight the source when focused. A probable stroke is a suggestion. Underlines, rotated text or uncertain geometry require review. Without reliable automatic location, use click-to-select or manual region selection from day one.
3. Let a person confirm the field label, superseded date and active date against the page and legend. Allow an explicitly unchanged field as a control. Show the crop and exact values before saving. Provide separate “cannot determine” and “cancel” actions. No assertion is generated for an unresolved pair. The app must be useful for inspection without authoring anything.
4. Choose a named preview or load an observed excerpt captured after parsing, cleaning or retrieval. Keep original strings and the exact selection visible. If manually selected, mark it as such. Explain the result in plain language, for example “13 October still appears without a deletion mark in this output.” Show the source clause and what to try next.
5. Download the assertion and a CLI command. Optionally export the observed excerpt separately with a privacy warning. Rerun the same assertion against a different capture. Display both results and any changed stage, tool, source or policy. A changed PDF requires a fresh review.

**Developer revisit.** Point a build job at its source file, reviewed assertion and capture. It reruns only the check. A test saved on a Monday should still detect Monday's old value if Friday's Markdown cleaner strips the deletion markup. Rendering the original PDF in CI is unnecessary for an already reviewed assertion.

## A3 · Modules and build boundaries

Proposed paths are future work. Keep one web lockfile, one owner per rule and a clean path for extracting a package later.

| Location | Responsibility | Forbidden coupling |
|---|---|---|
| `contracts/field/` | Versioned JSON Schemas and safe examples for assertion, observation and result. Generate TS and compile Ajv validation using the existing [codegen approach](../../apps/web/scripts/report-contract.mjs). | No extension of v1 report fields, implicit simulation defaults or case IDs driving logic. |
| `apps/web/probe/core/` | Pure validation, narrow date grammar, evidence checks, stable reasons and deterministic serialization. Expose `checkField` and types. | No PDF reader, DOM, node filesystem, network, model, clock or task dependencies. |
| `apps/web/probe/browser/` | React page, isolated PDF worker, preview, manual selection, labelled candidate hints and downloads. | No uploads, active PDF content, privileged browser APIs or independent scoring logic. |
| `apps/web/probe/cli/` | Node 24 wrapper. Read local files within limits, compute digests, call core, emit JSON on stdout and redacted diagnostics on stderr. | No execution of arbitrary parser commands, no inference from filenames, no secret access. |
| `examples/field/` | Independently callable extractor examples and scripted comparison. Python 3.12 with its own locked optional dependency group if needed. | No assertion, expected dates, report, previous output or shared detector call passed to a capture process. |
| `benchmarks/field/` | Original distributable controls, neutral IDs, separate keys, known provenance and small public metadata. | No private files, issuer PDF redistribution by default or tuning from holdouts. |
| `.local/runs/<run-id>/` | Immutable local inputs, provenance, redacted derivatives, timings and per-attempt run records. | No credentials or private observations in Git. |

Use a separate Vite root and config for the new static entry and PDF worker. Keep the current build and [single-file postbuild](../../apps/web/scripts/standalone.mjs) intact. Emit the probe under `apps/web/probe/dist/` and CLI under `apps/web/probe/build/`, with a strict dedicated TS config. Bundle worker, fonts and other assets locally. Serve the new page via a local static origin or an approved static deployment. Do not assume file URLs can start a web worker. Preserve offline support for the original viewer. The current loopback API accepts JSON task files only. No PDF endpoint is needed.

Use [PDF.js](https://mozilla.github.io/pdf.js/getting_started/) for render and text preview. Verify the chosen pinned version on Node 24 and Chromium before committing a dependency. See the [Node example](https://github.com/mozilla/pdf.js/blob/master/examples/node/getinfo.mjs) for optional parity experiments. Add a published SDK package only after a second consumer uses the local library. Keep the existing Python SDK install lightweight.

## A4 · Proposed contracts

Reject unknown versions, fields, duplicate JSON keys and invalid UTF-8 before scoring. Bound every length and array. Dates in the assertion use valid ISO calendar dates, without timezones. References use one-based pages and normalized coordinates in the displayed, rotation-adjusted page. Record page rotation and define a top-left origin. Bounds must have positive area inside the page. Record the original date strings as well as the parsed values.

| File | Required information |
|---|---|
| `field-assertion/v1` | Stable test ID and revision, source byte SHA-256, page, rotation, field ID, locator, mode, active value, old value, review provenance, policy `one-active-dmy/v1`. Every value has a source lexeme and box. Mode `revised` requires a distinct old value. Mode `fixed` requires a null old value. |
| `field-observation/v1` | Source SHA-256, page, field ID, stage, extractor name/version, configuration digest, capture origin, selection method, format, exact bounded field text, SHA-256 of its UTF-8 bytes, and mapping status. Never copy the expected dates into observation metadata. |
| `field-result/v1` | Assertion and observation byte digests, source digest, field ID, stage, capture origin, tool identity, rule version, status, reason, CI eligibility and matched offsets in the observed text. Define offsets as zero-based UTF-16 code units with exclusive end. Omit raw PDF, private text, wall time and user paths. For invalid input return a separate error variant with only a stable code and safe field path. |

Stages are `preview`, `extraction` and `model-context`. Reserve the last for a direct capture of the text actually passed onward. A manually pasted excerpt is `manual` origin even if someone says it is from production. Distinguish `local-reader`, `pipeline-capture` and `synthetic`. Preserve manual vs automated mapping independently. Source and capture digests protect against accidental mismatches. They cannot authenticate a claim about where bytes came from.

**Observation boundary.** The adapter receives only the PDF and a neutral locator such as page, printed row label and column identifier. A label-based selector must find one row without filtering on expected dates. Preserve every value and markup token in that field. Do not concatenate unrelated rows, filter to the newest date, or discard duplicates. Record ambiguous mapping if an extractor repeats rows or loses structure. A missing expected field from a provably complete capture is different from an adapter unable to locate the row. Preserve the full raw output privately and record selector version and source offsets in the capture log. Only one unambiguous automatic mapping is eligible for an unattended passing check.

**CLI shape, proposed only**

```sh
node apps/web/probe/build/cli/main.js check \
  --pdf source.pdf --assertion reviewed.json --observation observed.json
```

The wrapper reads the exact original file for hashing. It never loads a case-specific plug-in. A consumer supplies new observations with its own adapter. The Node API and browser call the same function with verified inputs. Avoid adding package publishing, a second evaluator or a hosted API to the critical path.

## A5 · Rule table and safe failure

A field is an isolated date cell. Accept exactly one or two date tokens with whitespace between them. For the explicit strike format only, `~~DD-MM-YYYY~~` or its dot equivalent marks one deleted token. Plain text has no deletion syntax. Validate real calendar dates and allow line breaks between tokens. Send unsupported decoration, date words, times and complex tables to review. Never strip arbitrary punctuation or interpret HTML. This policy tests only the declared format.

Apply top to bottom, with first matching outcome decisive.

| Condition | Decision | Exit |
|---|---|---:|
| Invalid inputs, digest mismatch, file or page mismatch, different field, unknown version, impossible key or limit error | `INVALID` with precise diagnostic | 2 |
| Incomplete or nonunique mapping, uncertain scope or unsupported representation | `REVIEW` with reason | 3 |
| Confirmed empty field in complete capture | `FAIL / EMPTY_FIELD` | 1 |
| Incompatible date grammar or duplicate tokens | `REVIEW` with reason | 3 |
| In revised mode the old value appears unmarked, even alongside current value | `FAIL / OLD_UNMARKED` | 1 |
| Expected current date absent or struck | `FAIL / CURRENT_MISSING_OR_DELETED` | 1 |
| Unexpected other date or strike target | `REVIEW / UNEXPECTED_VALUE` | 3 |
| Only the current value survives, or current and explicitly deleted old survive, in either order | `PASS` for this field policy | 0 |

In fixed mode only the exact active date can pass. For the interactive page, manual and preview results always carry their source next to the decision. The CLI’s `--ci` mode converts a would-be success on manual, preview or synthetic evidence to exit 3, preserving the field result and recording the eligibility reason. Other nonzero codes remain unchanged. The control suite explicitly asserts its fixture origins and outcomes in a separate command. No option may relabel evidence. A pass can mean the old value was omitted. Do not call that full preservation of revision history. A pipeline that needs both values requires a separate policy.

If an image-only page has no text, report `REVIEW / NO_TEXT_LAYER` before trying to map fields. If no candidate is found, say “No supported date identified on this page.” Never use a reassuring whole-document score. A test only covers frozen fields.

## A6 · Detection and independent remediation

**Hints are optional.** Use the PDF.js viewport transform and text-item coordinates to group candidate numeric dates. If an item spans several columns, reject approximate boxes or let the user draw the region. For confidently positioned text, sample horizontal ink continuity across a normalized crop. Separate strokes through glyph bodies from underlines and long table borders. Confirm on inverted order, broken lines, separators, adjacent rows, zoom and rotation. Avoid PDF.js private drawing codes. If noisy, ship manual selection and show the exact text.

**Produce a genuine before/after.** Freeze the source, assertion and neutral selector. Run a baseline text adapter. Independently run a formatting-aware reader or a general adapter that aligns PDF geometry to text and preserves deletion marks before serialization. It sees no key, review boxes, expected dates or assertion IDs. It may use a public input format agreed in advance. Keep outputs unchanged. For example a field with two ordinary dates can fail and a fresh extraction preserving the deletion can pass. Record unsuccessful attempts. Editing the output by hand is a teaching example, never an observed fix.

A particularly useful control is a real Markdown-to-text cleanup run on a verified marked field. Capture both sides of the cleanup independently. If the marker disappears, the evidence localizes loss to that transformation. If no real pipeline is available, label an intentionally configured cleanup as a controlled experiment. Never feed a reviewed answer back as the measured parser improvement.

**IRYS contribution option.** Reproduce the pinned [reader](https://github.com/dl1683/irys-stateful-swarms/blob/df4904836f9132288ecc110192798d59ab00f943/src/ingestion/pdf.py#L8-L25) in an isolated development checkout with the dependency version recorded. Start with an original, redistributable two-date PDF and a populated page with no text layer. Propose a focused upstream test for page-level coverage or preserving deleted spans, with current behavior, desired semantics and compatibility notes for the existing return tuple. Confirm downstream expectations before changing ingestion. A local reproduction, proposed patch, submitted PR and merged change are four different statuses. External publication needs approval.

## A7 · Untrusted inputs and verification

Follow [repository security](../../SECURITY.md). Proposed starting limits for a short public demo are 8 MiB per PDF, 20 pages, one page rendered at a time, 4 million canvas pixels, 64 KiB per observation, 10 seconds per page and one active job. Check dimensions before allocation, limit extracted items and cancel stale work. Reject encrypted or malformed input without password prompts. Release buffers, canvases, workers and blob URLs on replacement. A worker protects responsiveness and is not a hard memory boundary. Restrict the preview to public demonstration material until isolation and resource behavior are verified.

Use file bytes only, no user-supplied URLs or document-triggered resource loads. Allow only bundled, same-origin assets, disable PDF actions, scripting, automatic links, form interaction, embedded attachments, telemetry, HTML insertion and remote fonts. Treat extracted content as untrusted text. Enforce restrictive response headers on the static origin. Make no storage writes by default. Clear resets the session. Test outbound request denial after asset load, including a malicious link and a fake instruction inside a PDF. Store no input in query strings, logs or service workers.

The release suite must include deterministic rule vectors, schema rejection, CLI and browser parity on the same input, pixel and text controls, oversized and malformed inputs, inaccessible pages, changed revisions, cross-field confusion, keyboard-only review, narrow screens and clear failure recovery. Run the existing repository gates unchanged. Keep measured runtime, hardware, memory, false alerts and abstentions in the run log, outside deterministic results.
