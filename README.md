# MarkFlip

**A tender closes on 10 November. Your AI says 11 November. Which date made it into the task list?**

MarkFlip helps bid teams catch a missed revision before a deadline becomes a missed bid. Compare a reviewed PDF field with the assistant’s reply and, if available, an independent export of the saved tasks. Each check stands on its own.

[**Replay the Ministry deadline →**](https://parthkharat20.github.io/IRYS---MarkUp/#hosted) · [Watch the 92-second demo](https://youtu.be/PGDrySKGW6E) · [Download the offline replay](https://parthkharat20.github.io/IRYS---MarkUp/markflip-replay.zip)

[![Foundation and product checks](https://github.com/parthkharat20/IRYS---MarkUp/actions/workflows/foundation.yml/badge.svg)](https://github.com/parthkharat20/IRYS---MarkUp/actions/workflows/foundation.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[Quick start](#quick-start) · [Workflow](#workflow) · [Architecture](#architecture) · [Evaluation](#evaluation) · [Installation](#installation-and-integration) · [Development](#development)

**Have a public notice with a changed deadline?** [Check one date in your browser](https://parthkharat20.github.io/IRYS---MarkUp/#inspector) and [share a redacted result](docs/PILOT.md). If your workflow creates tasks, [volunteer a private test workspace](https://github.com/parthkharat20/IRYS---MarkUp/issues/new?template=task-export.md). Keep the export private.

## Same PDFs, same prompt, two Irys modes

Irys Quick gave the technical opening date as the bid deadline. Thorough returned the correct date. Both got every field right on three other cases. Two more cases raised questions about **our own grading labels**.

On 29 December 2026 we sent the same files and prompt within each pair, once per mode in separate private Matters on one owner account. **Each fraction counts fields in one reply.** Open any score for the original Workbench view.

| Case | Quick | Thorough | What to inspect |
|---|---|---|---|
| Ministry of Heavy Industries | [0/3 FAIL](benchmarks/comparison/hosted-matter-mhi-amended-quick.jpg) | [3/3 PASS](benchmarks/comparison/hosted-matter-mhi-amended-thorough.jpg) | Submission and opening swapped in Quick. The internal check followed the wrong date. |
| BARC | [3/3 PASS](benchmarks/comparison/hosted-matter-barc-quick.jpg) | [3/3 PASS](benchmarks/comparison/hosted-matter-barc-thorough.jpg) | Both matched all three deadlines. |
| BMC Mumbai | [4/4 PASS](benchmarks/comparison/hosted-matter-bmc-quick.jpg) | [4/4 PASS](benchmarks/comparison/hosted-matter-bmc-thorough.jpg) | Both matched the sale, bid and two opening times. |
| West Bengal | [3/4 FAIL](benchmarks/comparison/hosted-matter-wb-quick.jpg) | [3/4 FAIL](benchmarks/comparison/hosted-matter-wb-thorough.jpg) | **Key conflict** · Both kept the unchanged cutoff. |
| FCC | [6/6 PASS](benchmarks/comparison/hosted-matter-fcc-quick.jpg) | [6/6 PASS](benchmarks/comparison/hosted-matter-fcc-thorough.jpg) | Both returned four dates and correctly declined to invent two times. |
| IIT Dhanbad | [0/1 FAIL](benchmarks/comparison/hosted-matter-embassy-quick.jpg) | [0/1 FAIL](benchmarks/comparison/hosted-matter-embassy-thorough.jpg) | **Disputed** · Both carried the 1 pm clock forward. |
| Rajasthan roads | NOT RUN | NOT RUN | The issuer timed out before upload. Neither slot has a grade. |

**7 of 12 replies matched every frozen field.** Four of the five misses involve contested labels. Only the Ministry Quick reply has an undisputed mismatch in this paired study. The field errors are related, the cases were known in advance and no hosted task export was available. These observations cannot establish a vendor ranking or an internal cause.

[Read all 12 responses](docs/HOSTED-IRYS.md#matched-pdf-runs) · [Inspect the disputed source rows](docs/HOSTED-IRYS.md#label-review) · [Repeat with the same inputs](docs/HOSTED-COMPARISON-PLAN.md) · [Regrade offline](#reproduce-in-a-clean-clone)

### Earlier same-chat test · how a bid deadline slipped by one day

On page 1 of the [Ministry of Heavy Industries addendum](https://www.heavyindustries.gov.in/sites/default/files/2026-10/addendum_1_extension_of_bid_submission_date.pdf#page=1), row 5 gives the submission date. Row 6 gives the technical opening date. The [original notice](https://www.heavyindustries.gov.in/sites/default/files/2026-07/nit.pdf#page=1) supplies the clocks.

| Field | Reviewed value · IST | Quick after the addendum · IST |
|---|---|---|
| Bid submission | **10 Nov 2026, 16:00** | **11 Nov 2026, 16:00** |
| Technical opening | 11 Nov 2026, 16:30 | `REVIEW` |
| Internal check | 3 Nov 2026, 16:00 | 4 Nov 2026, 16:00 |

The original reply matched all three fields. After the operator attached the addendum in the same chat, **zero of three fields matched in one reply**. Repeating the question returned the same values. The exercise places the internal check seven days before submission, so one date error affected two fields.

**Comparison limit.** The earlier same-chat test covered only the Ministry tender. In separate fresh chats using links, Irys Thorough, ChatGPT, Claude and Gemini each matched every field. The delivery methods differ. These results cannot rank the tools or establish why Quick returned the wrong date.

[![MarkFlip shows the reviewed bid deadline alongside the recorded Irys Workbench answer.](assets/readme/hosted-result.png)](https://parthkharat20.github.io/IRYS---MarkUp/#hosted)

*Earlier MarkFlip layout showing the same-chat amendment. The full scoreboard includes additional runs.*

**IRYS Prove & Build · Challenge 02** · [See public PDF tests](https://parthkharat20.github.io/IRYS---MarkUp/#pdf-tests) · [Submission materials](docs/SUBMISSION.md)

## What MarkFlip checks

![The Ministry addendum moves submission to 10 November. Local extraction, the hosted Quick answer and a separate scripted task control are checked independently.](assets/readme/deadline-checks.svg)

[Excalidraw source](assets/readme/deadline-checks.excalidraw) · [Inspect the recorded replies](docs/HOSTED-IRYS.md) · [Run a matched comparison](docs/HOSTED-COMPARISON-PLAN.md)

MarkFlip checks revised deadlines across source PDFs, AI answers and saved tasks. An old date can survive PDF extraction, appear in an assistant’s answer, or stay active in a task list even after the assistant replies correctly. MarkFlip grades each observation against a reviewed reference, field by field.

| Check | What the operator supplies | What the report can establish |
| --- | --- | --- |
| **PDF extraction** | The source PDF, a human-reviewed field and the pipeline’s captured cell or region | Whether the conversion preserved the active value and marked the old value as cancelled |
| **Assistant answer** | The reviewed case and the assistant’s answer values | Whether every required answer matches, including when `REVIEW` is the expected outcome |
| **Saved state** | A separate register or Blackboard snapshot, plus the prior snapshot for a repeat check | Whether the supplied state contains stale, missing or conflicting active entries, or recreated entries on repeat |

## Quick start

1. **Explore the recorded result.** Open **Hosted result**, switch between **Original**, **Amendment** and **Repeat question**, then expand **Show exact prompt**. [Open hosted result](https://parthkharat20.github.io/IRYS---MarkUp/#hosted)
2. **Inspect a public PDF.** Download the issuer’s addendum from Hosted result, choose **Open PDF** in the inspector and inspect page 1, rows 5 and 6. Use **Try sample** and **Use the sample’s reviewed test** to compare the built-in plain and strike-preserving captures. [Open inspector](https://parthkharat20.github.io/IRYS---MarkUp/#inspector)
3. **See why read-back matters.** In **Evidence**, choose **Amendment → Scripted append control**. All three answers are correct while six entries remain active. **Repeat** shows nine. The scripted fault is separate from the recorded local agent run. [Open evidence replay](https://parthkharat20.github.io/IRYS---MarkUp/#evidence)

For a new attempt, start with the [eight prompts and source hashes](docs/HOSTED-PROMPTS.md). Verify the PDFs locally, use the unchanged case prompt and paste the reply into the grader. The historical citation prompt and the suite JSON prompt are different. Pin a grade to compare another run on the same case. An opt-in receipt carries selected categories and counts to a GitHub issue draft. [Test protocol](benchmarks/hosted-suite/README.md) · [External trial ledger](docs/TRIALS.md)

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

The crop shows the [sequential Quick attachment result](benchmarks/comparison/hosted-sequence-mhi.json). The amendment and repeat returned the same values. The crop alone cannot distinguish the turns or verify uploaded bytes. The narrated walkthrough also shows the real Workbench dashboard and the Thorough mode selector. [Hosted findings](docs/HOSTED-IRYS.md) · [Dashboard capture and video](docs/HOSTED-VIDEO.md)

### Check what stayed active

![Live MarkFlip Evidence view for the deliberate append fault. Three answers match while six active entries include the obsolete dates.](assets/readme/state-audit.png)

This controlled example uses the public amendment and an intentionally faulty append script against a local Blackboard. The recorded agent and scripted control can both be replayed from the Evidence tab. [Trace and methods](docs/COMPARISON.md)

## Architecture

The checker reads three inputs separately. The reference stays outside the assistant’s prompt. An answer can pass while a task remains stale. Without an export, saved state stays unverified.

<details>
<summary>Trace the inputs through the TypeScript and Python evaluators</summary>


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

</details>

| Component | Responsibility |
| --- | --- |
| [Browser inspector and local TypeScript checks](apps/web/probe/) | Vite app with an isolated PDF.js worker, reviewed field authoring, shared answer grading for browser and Node, and evidence replay |
| [Python core and CLI](packages/core/) | Standard-library evaluator for structured task snapshots. Scores by stable task ID and produces a versioned JSON report |
| [Task API and reviewer](apps/api/) | Optional FastAPI loopback transport for local task replay. The reviewer reads reports and can also run as a standalone HTML viewer |
| [Blackboard replay and reader comparisons](examples/blackboard/) | Recorded tool calls and on-disk read-backs for reproducible local experiments. [Comparison harness](examples/comparison/) |
| [Chrome extension](apps/extension/) | Unpacked package of the local PDF inspector. No browser or host permissions |
| [GitHub Pages deployment](.github/workflows/pages.yml) | Publishes the tested static app, demo, replay kit, Python wheel and extension after [all three checks](.github/workflows/foundation.yml) pass. The loopback API stays local |

[System design](docs/ARCHITECTURE.md) · [Task report schema](contracts/report.schema.json) · [Security and data handling](SECURITY.md)

## Prior art

[pdf-strikethrough-detect](https://github.com/niles-liu/pdf-strikethrough-detect) finds cancelled text in digital PDFs and scans. A team could use it to capture deletions. [Zhao and colleagues](https://arxiv.org/abs/2610.30026) measured how document conversion loses visual cues. Strikethrough had little aggregate effect in their policy task. The next question is whether a later conversion, answer or task list still treats a cancelled deadline as current.

[TIDE](https://arxiv.org/abs/2608.08512) tests which version of an evolving document applies at a given time. [Stale-Document Poisoning](https://arxiv.org/abs/2609.31342) studies how outdated retrieved evidence can overturn correct answers. MarkFlip focuses on a narrower workflow. A reviewer can compare a named field with an extraction, an answer and a separately exported task, then replay those checks after a change. The hosted example covers answers only. We have no head-to-head result against these projects.

## Evaluation

**Read scores as fields matched in a single reply** unless the table specifies a different unit. A repeat in the same chat is another observation of that chat. A prepared case is a test anyone can run. [Claim-by-claim evidence audit](docs/EVIDENCE-AUDIT.md)

### Verified tests on public PDFs

**29 December · [18 signed-out browser checks passed on GitHub Pages](docs/verification/2026-12-29.json)**, including desktop and mobile grading, local receipt privacy checks and inspection of eight hash-verified issuer PDFs. The local build passed 22 browser checks. The Rajasthan issuer timed out, so the optional Ministry and Rajasthan browser group was excluded. These checks exercise MarkFlip. They do not measure provider accuracy or count as external users.

The [26 December test report](docs/TEST-EVIDENCE.md) describes an earlier public browser run. The two examples below have saved screenshots. The AIC BARC example also has replayable field traces.

| Issuer PDF | Observed result in MarkFlip | Proof |
| --- | --- | --- |
| [Nagapattinam seed-processing corrigendum, p. 2](https://cdn.s3waas.gov.in/s3c203d8a151612acf12457e4d67635a95/uploads/2026/08/17864267124405.pdf#page=2) | The scanned page rendered. MarkFlip displayed **Review required · No text layer found** and offered no automatic approval. | [Live app screenshot](assets/readme/nagapattinam-review.png) |
| [AIC BARC compliance management extension, p. 3](https://www.barc.gov.in/technologies/advtcompliance_agency_sept2025.pdf#page=3) | The extracted sentence returned **REVIEW · UNSUPPORTED**. With manually prepared date-only inputs, retaining 9 September alongside 16 September returned **FAIL · OLD_UNMARKED**. The revised date alone returned **PASS · PRESERVED**. | [Screenshot](assets/readme/aic-barc-review.png) · [Review trace](benchmarks/browser-evidence/aic-barc-prose.json) · [Fail trace](benchmarks/browser-evidence/aic-barc-stale.json) · [Pass trace](benchmarks/browser-evidence/aic-barc-revised.json) |

[Full verification report and rerun commands](docs/TEST-EVIDENCE.md) · [Source SHA-256 hashes](benchmarks/browser-evidence/sources.json)

[![The live MarkFlip inspector shows the scanned Nagapattinam corrigendum and requests human review because it has no text layer.](assets/readme/nagapattinam-review.png)](docs/TEST-EVIDENCE.md#two-new-issuer-pdfs)

### Other measured results

| Evidence | Observed result | Scope |
| --- | --- | --- |
| [Matched Workbench PDF runs](docs/HOSTED-IRYS.md#matched-pdf-runs) | MHI Quick **0/3**, Thorough **3/3**. BARC **3/3** in both modes. | 12 replies across six development cases. [Two disputed labels](docs/HOSTED-IRYS.md#label-review). Single account, no task export. |
| [Earlier Workbench Quick PDF chats](docs/HOSTED-IRYS.md) | Original **3/3 fields**. Same-chat amendment, repeat question and two fresh-pair attempts **0/3 fields per reply**. | One Ministry tender and three chats. Upload hashes unverified. The two fresh chats used different prompts. |
| [Matched fresh URL runs](docs/HOSTED-IRYS.md#matched-fresh-issuer-url-runs) | Irys Thorough, ChatGPT, Claude and Gemini **3/3 each**. | Same prompt and URLs. Provider-side bytes were unverified. Gemini displayed Neon at send and Helium High at completion. [Matched PDF run plan](docs/HOSTED-COMPARISON-PLAN.md) |
| [Issuer table and clock cases](docs/TENDER-AUDIT.md) | The [operator’s extraction replay](docs/EVIDENCE-AUDIT.md#readme-number-check) matched **10/11** reviewed timestamps across BARC, BMC and West Bengal. One merged row required review. The IIT Dhanbad clock was ambiguous and excluded from this timestamp score. | Operator-reviewed public PDFs. Task registers used for comparisons are simulated. |
| [Real PDF extraction checks](docs/PROBE-RESULTS.md) | Two revised fields on the Ministry addendum failed plain extraction and passed with strike preservation. The unchanged field passed in both modes. A scan required review. | Field-level development checks. Extraction findings and hosted answer results were measured separately. |
| [Local Blackboard read-backs](docs/COMPARISON.md#2-a-real-amendment-persisted-across-processes) | The recorded agent retired the three original deadlines and skipped a repeated write. The deliberate append control left **6**, then **9**, active entries. | Local disposable boards with disk read-backs. |
| [State isolation across two matters](docs/COMPARISON.md#5-two-matters-on-one-board) | Both recorded model workflows passed all five stages and each ended with four active deadlines. | Indian tender and US filing on local boards. Covers updates, duplicate delivery and out-of-order delivery. |
| [Public hosted evaluation pack](benchmarks/hosted-suite/README.md) | **8 prepared cases from 9 distinct issuer PDF hashes**, with prompts, keys and a blank run log. | Hosted coverage is **7/8 IDs**, including the earlier original-only Ministry chat. Rajasthan remains **NOT RUN**. [Answer keys](benchmarks/hosted-suite/keys.json) are development labels. Independent review is **UNVERIFIED**. [External receipts](benchmarks/trials/ledger.json) remain empty. |

The hosted answer grader uses **strict all-pass** scoring. Every required field must match the frozen key. `REVIEW` earns a pass when the key expects it. The task evaluator requires a concrete timestamp. It flags a review request even when the hosted suite would accept it. The key, reply and observed state remain separate inputs. Every simulated register or deliberate fault is labelled in its report. [Evaluation protocol](docs/EVALUATION.md) · [Raw comparison artifacts](benchmarks/comparison/) · [Trial ledger](docs/TRIALS.md)

### Reproduce in a clean clone

With Python 3.12, Node.js 24, npm and Make, run from the repository root.

```bash
python3 scripts/score_hosted.py
make evidence
make blackboard
```

A successful replay can print expected FAIL findings. The first command regrades the 12 fresh Matter replies, five earlier attachment replies and four matched URL replies shown above using saved answers and no provider account. The same command is available under `MarkFlip/scripts/` in the [replay ZIP](https://parthkharat20.github.io/IRYS---MarkUp/markflip-replay.zip). `make evidence` regrades the recorded reader and state trials. `make blackboard` also installs the pinned MCP dependency and replays the calls into fresh local boards. [Replay details and limits](docs/COMPARISON.md#reproduce-in-a-clean-clone)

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

[GitHub Actions](https://github.com/parthkharat20/IRYS---MarkUp/actions/workflows/foundation.yml) verifies the Python evaluator, browser, SDK, extension and exported replay ZIP. The **markflip-checks** artifact contains a per-test browser report, the historical answer replay and ZIP checksum. Optional issuer tests require local copies of the [pinned public files](docs/TEST-EVIDENCE.md#reproduce-the-two-new-cases). A green build does not imply new provider runs.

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
