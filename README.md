# MarkFlip

**Verify revised deadlines across source PDFs, AI answers, and saved tasks.**

[Reproduce the live case](https://parthkharat20.github.io/IRYS---MarkUp/#hosted) · [Watch the 92-second walkthrough](https://youtu.be/PGDrySKGW6E) · [Download the replay kit](https://parthkharat20.github.io/IRYS---MarkUp/markflip-replay.zip) · [See verified PDF tests](https://parthkharat20.github.io/IRYS---MarkUp/#pdf-tests) · [Read the submission](docs/SUBMISSION.md)

[![Foundation and product checks](https://github.com/parthkharat20/IRYS---MarkUp/actions/workflows/foundation.yml/badge.svg)](https://github.com/parthkharat20/IRYS---MarkUp/actions/workflows/foundation.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

### The bid closed on November 10. The assistant said November 11.

A Ministry of Heavy Industries addendum put the submission deadline on **10 November 2026 at 16:00 IST** and the technical opening on November 11. Irys Workbench Quick got the original schedule right (**3/3**). After the addendum was attached in the same chat, the answer used the opening date for submission and scored **0/3**. The same question returned the same values. Judges can inspect the issuer’s rows, copy the exact prompt, and grade a new answer in their browser. [Source and recorded runs](docs/HOSTED-IRYS.md) · [Reproduction guide](docs/HOSTED-DEMO.md)

[![MarkFlip shows the reviewed bid deadline alongside the recorded Irys Workbench answer.](assets/readme/hosted-result.png)](https://parthkharat20.github.io/IRYS---MarkUp/#hosted)

**Submitted to IRYS Prove & Build, Challenge 02.** [Submission materials](docs/SUBMISSION.md)

[Quick start](#quick-start) · [Workflow](#workflow) · [Architecture](#architecture) · [Evaluation](#evaluation) · [Installation](#installation-and-integration) · [Development](#development)

## What MarkFlip checks

Bid coordinators and document automation teams use MarkFlip to check where a revised date ended up. An old date can survive PDF extraction, appear in an assistant’s answer, or stay active in a task list even after the assistant replies correctly. MarkFlip grades each observation against a reviewed reference, field by field.

| Check | What the operator supplies | What the report can establish |
| --- | --- | --- |
| **PDF extraction** | The source PDF, a human-reviewed field and the pipeline’s captured cell or region | Whether the conversion preserved the active value and marked the old value as cancelled |
| **Assistant answer** | The reviewed case and the assistant’s answer values | Whether every required answer matches, including when `REVIEW` is the expected outcome |
| **Saved state** | A separate register or Blackboard snapshot, plus the prior snapshot for a repeat check | Whether the supplied state contains stale, missing or conflicting active entries, or recreated entries on repeat |

## Quick start

1. **Explore the recorded result.** Open **Hosted result**, switch between **Original**, **Amendment** and **Repeat question**, then expand **Show exact prompt**. [Open hosted result](https://parthkharat20.github.io/IRYS---MarkUp/#hosted)
2. **Inspect a public PDF.** Download the issuer’s addendum from Hosted result, choose **Open PDF** in the inspector and inspect page 1, rows 5 and 6. Use **Try sample** and **Use the sample’s reviewed test** to compare the built-in plain and strike-preserving captures. [Open inspector](https://parthkharat20.github.io/IRYS---MarkUp/#inspector)
3. **See why read-back matters.** In **Evidence**, choose **Amendment → Scripted append control**. All three answers are correct while six entries remain active. **Repeat** shows nine. The scripted fault is separate from the recorded local agent run. [Open evidence replay](https://parthkharat20.github.io/IRYS---MarkUp/#evidence)

To grade your own run, choose one of the eight public cases, verify the issuer PDF locally, copy the exact prompt, then paste the answer JSON. Pin a grade to compare another run on the same case. An opt-in receipt carries selected categories and counts to a GitHub issue draft. [Test protocol](benchmarks/hosted-suite/README.md) · [External trial ledger](docs/TRIALS.md)

The public browser app requires JavaScript and workers. It needs no account, and selected files are processed on the device.

## Workflow

1. **Pin the source.** Record the issuer, revision, SHA-256, page and relevant field or row. Keep the reviewed key out of the system under test.
2. **Review the field.** Record the current and cancelled values, or mark the field unchanged. Escalate ambiguity for human review. Save the reviewed test and keep it separate from the captured extraction.
3. **Observe the pipeline.** Capture the isolated field and its stage before grading. Ask the assistant to answer the case, then save its reply with the delivery condition, model or mode, and source hashes.
4. **Read back the destination.** Export task state separately. Compare stable IDs and active values. For repeated delivery, capture the before and after snapshots so recreating a correct entry can be detected.
5. **Regrade and share.** Review the per-field findings and export JSON. Use the CLI in CI for repeatable grading. Share public or approved redacted evidence and keep private inputs local.

### Inspect the revision

![Live MarkFlip PDF inspector showing page 1 of the Ministry’s actual addendum beside extracted dates and a possible lost-strikethrough warning.](assets/readme/pdf-inspector.png)

The warning is a heuristic. Confirm it on the source page before saving the test. [Inspector and field capture guide](docs/PROBE.md) · [Field input contract](contracts/field/README.md)

### See the hosted answer

![Cropped response from the recorded Irys Workbench Quick run, showing the bid due date, technical opening review and internal check.](assets/readme/irys-answer.jpg)

The cropped response comes from the sequential attachment run. The narrated walkthrough also shows the real Workbench dashboard and the Thorough mode selector. [Hosted findings](docs/HOSTED-IRYS.md) · [Dashboard capture and video](docs/HOSTED-VIDEO.md)

### Check what stayed active

![Live MarkFlip Evidence view for the deliberate append fault. Three answers match while six active entries include the obsolete dates.](assets/readme/state-audit.png)

This controlled example uses the public amendment and an intentionally faulty append script against a local Blackboard. The recorded agent and scripted control can both be replayed from the Evidence tab. [Trace and methods](docs/COMPARISON.md)

## Architecture

```mermaid
flowchart LR
    PDF["Pinned PDF revision"] --> H["Human-reviewed key"]
    PDF --> X["Field capture"]
    PDF --> W["Workflow under test"]
    W --> A["Captured answer"]
    W --> D["Sandbox destination"]
    D --> S["Independent state export"]
    H --> F["TypeScript field and answer checks"]
    X --> F
    A --> F
    H --> T["Python task evaluator"]
    A --> T
    S --> T
    F --> V["Browser findings and JSON"]
    T --> R["Versioned report and CLI status"]
```

| Component | Responsibility |
| --- | --- |
| [Browser inspector and local TypeScript checks](apps/web/probe/) | Vite app with an isolated PDF.js worker, reviewed field authoring, shared answer grading for browser and Node, and evidence replay |
| [Python core and CLI](packages/core/) | Standard-library evaluator for structured task snapshots. Scores by stable task ID and produces a versioned JSON report |
| [Task API and reviewer](apps/api/) | Optional FastAPI loopback transport for local task replay. The reviewer reads reports and can also run as a standalone HTML viewer |
| [Blackboard replay and reader comparisons](examples/blackboard/) | Recorded tool calls and on-disk read-backs for reproducible local experiments. [Comparison harness](examples/comparison/) |
| [Chrome extension](apps/extension/) | Unpacked package of the local PDF inspector. No browser or host permissions |
| [GitHub Pages deployment](.github/workflows/pages.yml) | Builds and publishes the static app, demo, replay kit, Python wheel and extension. The loopback API is local |

[System design](docs/ARCHITECTURE.md) · [Task report schema](contracts/report.schema.json) · [Security and data handling](SECURITY.md)

## Evaluation

### Verified tests on public PDFs

**18 browser checks passed on the public deployment, including inspection of 10 issuer PDFs.** These two recent cases show when MarkFlip asks for review and how it handles a superseded date.

| Issuer PDF | Observed result in MarkFlip | Proof |
| --- | --- | --- |
| [Nagapattinam seed-processing corrigendum, p. 2](https://cdn.s3waas.gov.in/s3c203d8a151612acf12457e4d67635a95/uploads/2026/08/17864267124405.pdf#page=2) | The scanned page rendered. MarkFlip displayed **Review required · No text layer found** and offered no automatic approval. | [Live app screenshot](assets/readme/nagapattinam-review.png) |
| [AIC BARC compliance management extension, p. 3](https://www.barc.gov.in/technologies/advtcompliance_agency_sept2025.pdf#page=3) | The extracted sentence returned **REVIEW · UNSUPPORTED**. With manually prepared date-only inputs, retaining 9 September alongside 16 September returned **FAIL · OLD_UNMARKED**. The revised date alone returned **PASS · PRESERVED**. | [Screenshot](assets/readme/aic-barc-review.png) · [Review trace](benchmarks/browser-evidence/aic-barc-prose.json) · [Fail trace](benchmarks/browser-evidence/aic-barc-stale.json) · [Pass trace](benchmarks/browser-evidence/aic-barc-revised.json) |

[Full verification report and rerun commands](docs/TEST-EVIDENCE.md) · [Source SHA-256 hashes](benchmarks/browser-evidence/sources.json)

[![The live MarkFlip inspector shows the scanned Nagapattinam corrigendum and requests human review because it has no text layer.](assets/readme/nagapattinam-review.png)](docs/TEST-EVIDENCE.md#two-new-issuer-pdfs)

### Other measured results

| Evidence | Observed result | Scope |
| --- | --- | --- |
| [Hosted Workbench Quick PDF uploads](docs/HOSTED-IRYS.md) | Original **3/3**. Same-chat amendment, repeat question and two fresh-pair attempts **0/3 each**. | One Ministry tender and three chats. Attachment hashes were unverified. |
| [Matched fresh URL runs](docs/HOSTED-IRYS.md#matched-fresh-issuer-url-runs) | Irys Thorough, ChatGPT, Claude and Gemini **3/3 each**. | Same prompt and URLs. Provider-side bytes were unverified. Gemini displayed Neon at send and Helium High at completion. [Matched PDF run plan](docs/HOSTED-COMPARISON-PLAN.md) |
| [Issuer table and clock cases](docs/TENDER-AUDIT.md) | **10/11** reviewed timestamp values matched across BARC, BMC and West Bengal. One merged row required review. The 31-page IIT Dhanbad file is a separate unscored clock-ambiguity case. | Operator-reviewed public PDFs. Task registers used for comparisons are simulated. |
| [Real PDF extraction checks](docs/PROBE-RESULTS.md) | Two revised fields on the Ministry addendum failed plain extraction and passed with strike preservation. The unchanged field passed in both modes. A scan required review. | Field-level development checks. Extraction findings and hosted answer results were measured separately. |
| [Local Blackboard read-backs](docs/COMPARISON.md#2-a-real-amendment-persisted-across-processes) | The recorded agent retired the three original deadlines and skipped a repeated write. The deliberate append control left **6**, then **9**, active entries. | Local disposable boards with disk read-backs. |
| [State isolation across two matters](docs/COMPARISON.md#5-two-matters-on-one-board) | Both recorded model workflows passed all five stages and each ended with four active deadlines. | Indian tender and US filing on local boards. Covers updates, duplicate delivery and out-of-order delivery. |
| [Public hosted evaluation pack](benchmarks/hosted-suite/README.md) | **8 prepared cases from 9 issuer PDFs**, with source hashes, prompts, keys and a run log. | The pack is ready to run. Independent holdout labels and verified external trials remain open. |

The answer grader uses **strict all-pass** scoring. Every required field must match the frozen key. `REVIEW` earns a pass when the key expects it. The key, reply and observed state remain separate inputs. Every simulated register or deliberate fault is labelled in its report. [Evaluation protocol](docs/EVALUATION.md) · [Raw comparison artifacts](benchmarks/comparison/) · [Trial ledger](docs/TRIALS.md)

### Reproduce in a clean clone

With Python 3.12, Node.js 24, npm and Make, run from the repository root.

```bash
python3 scripts/score_hosted.py
make evidence
make blackboard
```

The first command reproduces the five attachment grades and four matched URL grades shown above using saved answers and no provider account. The same command is available under `MarkFlip/scripts/` in the [replay ZIP](https://parthkharat20.github.io/IRYS---MarkUp/markflip-replay.zip). `make evidence` regrades the recorded reader and state trials. `make blackboard` also installs the pinned MCP dependency and replays the calls into fresh local boards. [Replay details and limits](docs/COMPARISON.md#reproduce-in-a-clean-clone)

## Installation and integration

| Surface | Use it for | Get started |
| --- | --- | --- |
| **Web** | PDF inspection, answer grading and state evidence | [Public app](https://parthkharat20.github.io/IRYS---MarkUp/) |
| **Chrome** | Open the on-device inspector from the extensions menu | [Extension ZIP](https://parthkharat20.github.io/IRYS---MarkUp/markflip-extension.zip) · [Load unpacked](docs/INSTALL.md#chrome-extension) |
| **Python SDK and CLI** | Automate task snapshot comparisons in a script or CI | [Wheel](https://parthkharat20.github.io/IRYS---MarkUp/markflip-0.1.0-py3-none-any.whl) · [Install and SDK example](docs/INSTALL.md#python-sdk-and-cli) |
| **Node CLI and module** | Grade hosted answers or capture and check PDF fields | [Hosted answer command](benchmarks/hosted-suite/README.md) · [Field and TypeScript guide](docs/PROBE.md) |
| **Local task workspace** | Load a case and its snapshots through a loopback UI | [Local API](apps/api/README.md) · [Review workflow](docs/REVIEW.md) |

Try the bundled ESIC snapshot from the repository root with `uv` installed.

```bash
uv sync --locked --python 3.12
case_dir=benchmarks/public/esic
uv run --locked markflip evaluate --case "$case_dir" \
  --answers "$case_dir/answers.csv" --register "$case_dir/register.csv" \
  --origin simulated
```

Expected exit **1**. All **3/3** assistant answers match, while only **2/3** tasks are fully correct because the physical deposit deadline is stale in the simulated register. Replace `esic` with `mhi` for the simulated clean control, which exits **0** with **3/3** tasks correct. The task CLI reserves **2** for invalid evidence or options and **3** for internal errors. [CLI and input contract](contracts/README.md) · [Python integration example](examples/sdk_replay.py)

## Development

Use Python 3.12, uv, Node.js 24, npm and Make. Run these commands from the repository root.

| Goal | Command |
| --- | --- |
| Build and serve the public inspector on `127.0.0.1:4178` | `make probe` |
| Build and serve the local task workspace on `127.0.0.1:8765` | `make app` |
| Check repository documents and fixtures | `python3 scripts/check_foundation.py` |
| Run Python tests | `uv run --locked --group app pytest` |
| Provision the browser for the probe suite | `npm --prefix apps/web ci` then `npm --prefix apps/web exec -- playwright install chromium` |
| Build and test field grading and browser workflows | `make probe-check` |

[Development setup](docs/DEVELOPMENT.md) · [Test plan](tests/README.md) · [CI history](https://github.com/parthkharat20/IRYS---MarkUp/actions) · [Current handoff](NEXT.md)

## Scope and participation

- The inspector accepts public PDFs up to **8 MiB** and **200 pages**, with inspection and checks limited to pages **1–20**. Faint marks, scans and ambiguous regions require review. The supported field formats and capture limits are documented in the [field contract](contracts/field/README.md) and [inspector guide](docs/PROBE.md#verification-and-limits).
- MarkFlip reads snapshots. Use a separate register export to substantiate a state claim. Keep credentials, private documents and raw captures out of public reports. [Security policy](SECURITY.md)
- Bring a public PDF with a revised deadline and share one redacted result. If you run a document-to-task workflow, you can also volunteer to export a task list from a disposable sandbox. [Try your own PDF or volunteer a task export](docs/PILOT.md) · [Trial ledger](docs/TRIALS.md)

MarkFlip is an independent submission for **IRYS Prove & Build**. The project’s original material is released under the [MIT license](LICENSE). Linked issuer documents retain their own terms. [Submission details](docs/SUBMISSION.md) · [Original public site](https://markflip.suregiraffe512.chatgpt.site/)
