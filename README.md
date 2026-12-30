# MarkFlip

**Check a revised deadline before it goes on the calendar.**

The Ministry of Heavy Industries moved a bid deadline to **10 November**. The next row in the same table said **11 November**. That was the day the Ministry would open the bids. When asked for the submission deadline, Irys Quick picked the second date. Irys Thorough picked the first.

[**See the document and both answers**](https://parthkharat20.github.io/IRYS---MarkUp/#hosted) · [Watch the demo](https://youtu.be/PGDrySKGW6E) · [Download the offline replay](https://parthkharat20.github.io/IRYS---MarkUp/markflip-replay.zip)

[![Foundation and product checks](https://github.com/parthkharat20/IRYS---MarkUp/actions/workflows/foundation.yml/badge.svg)](https://github.com/parthkharat20/IRYS---MarkUp/actions/workflows/foundation.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[![Rows 5 and 6 of the Ministry addendum. Submission moved to 10 November and opening to 11 November.](benchmarks/lab/issuer.png)](https://www.heavyindustries.gov.in/sites/default/files/2026-10/addendum_1_extension_of_bid_submission_date.pdf#page=1)

[Original notice with times](https://www.heavyindustries.gov.in/sites/default/files/2026-07/nit.pdf#page=1) · [Addendum, page 1](https://www.heavyindustries.gov.in/sites/default/files/2026-10/addendum_1_extension_of_bid_submission_date.pdf#page=1)

## What you can do

MarkFlip is an open-source test kit for teams building document assistants. A bid reviewer can flag the exact row that went wrong. A developer can turn that row into a regression test and run it again after changing a parser, prompt or task integration.

| Question | What to do | What you get |
|---|---|---|
| Did the old date survive extraction? | Select **Check my PDF** in the [browser](https://parthkharat20.github.io/IRYS---MarkUp/). Confirm the current and cancelled dates. Paste the extracted date cell. | A field result and a reusable test tied to that PDF revision. |
| Did the assistant pick the right date? | [Choose a case](https://parthkharat20.github.io/IRYS---MarkUp/#hosted-runner), attach the listed files in your assistant, copy the prompt and paste its reply back. | A decision for every field. Pin a result to compare a second reply. |
| Did the saved task move? | Give the [Python evaluator](#installation-and-integration) the reviewed key, the answer and a separate export of the task list. | A report by task ID. It can flag an old deadline even when the answer was right. |

The browser needs no account. Files are processed in the tab. Use public documents. The inspector checks numeric day-month-year fields on pages 1–20, up to 8 MiB and 200 pages per file. Scans, prose and uncertain markings can require human review. MarkFlip never updates a live task list.

<details>
<summary>See the PDF inspector</summary>

![PDF inspector showing the Ministry page beside the extracted dates](assets/readme/pdf-inspector.png)

[How to select a field](docs/PROBE.md) · [Two more public PDF tests with screenshots](docs/TEST-EVIDENCE.md)

</details>

## What happened in Irys

On 29 December 2026 we tested six cases on one account. For each case we opened two fresh private Matters, used the same ordered PDFs and sent the same prompt once per mode. We checked local file hashes before upload. Each score below counts **fields in one reply**. Click a score to inspect the Workbench screenshot.

| Case | Quick | Thorough | What to inspect |
|---|---|---|---|
| Ministry of Heavy Industries | [0/3 FAIL](benchmarks/comparison/hosted-matter-mhi-amended-quick.jpg) | [3/3 PASS](benchmarks/comparison/hosted-matter-mhi-amended-thorough.jpg) | Submission and opening swapped in Quick. The internal check followed the wrong date. |
| BARC | [3/3 PASS](benchmarks/comparison/hosted-matter-barc-quick.jpg) | [3/3 PASS](benchmarks/comparison/hosted-matter-barc-thorough.jpg) | Both matched all three deadlines. |
| BMC Mumbai | [4/4 PASS](benchmarks/comparison/hosted-matter-bmc-quick.jpg) | [4/4 PASS](benchmarks/comparison/hosted-matter-bmc-thorough.jpg) | Both matched the sale, bid and two opening times. |
| West Bengal | [3/4 FAIL](benchmarks/comparison/hosted-matter-wb-quick.jpg) | [3/4 FAIL](benchmarks/comparison/hosted-matter-wb-thorough.jpg) | **Key conflict** · Both kept the unchanged cutoff. |
| FCC | [6/6 PASS](benchmarks/comparison/hosted-matter-fcc-quick.jpg) | [6/6 PASS](benchmarks/comparison/hosted-matter-fcc-thorough.jpg) | Both returned four dates and correctly declined to invent two times. |
| IIT Dhanbad | [0/1 FAIL](benchmarks/comparison/hosted-matter-embassy-quick.jpg) | [0/1 FAIL](benchmarks/comparison/hosted-matter-embassy-thorough.jpg) | **Disputed** · Both carried the 1 pm clock forward. |
| Rajasthan roads | NOT RUN | NOT RUN | The issuer timed out before upload. Neither slot has a grade. |

**7 of 12 replies matched every field.** Four of the five misses involve two [disputed labels](docs/HOSTED-IRYS.md#label-review). For example, West Bengal’s table says the cutoff did not change. Both modes kept the original time. The frozen key expected `REVIEW`. We kept the scores and published the conflicting evidence.

On the Ministry case, Quick swapped the dates. The prompt also asked for a review seven days before submission. That puts the review a day late too. Three missed fields here do not mean three separate failures.

[All replies and source rows](docs/HOSTED-IRYS.md#matched-pdf-runs) · [Live scoreboard](https://parthkharat20.github.io/IRYS---MarkUp/#hosted-scoreboard) · [Prompts and hashes](docs/HOSTED-PROMPTS.md)

<details>
<summary>Earlier chats, other assistants and what remains unknown</summary>

In an [earlier Quick chat](benchmarks/comparison/hosted-sequence-mhi.json), the original notice passed all three checks. The amendment and repeat each scored 0/3. Quick gave the opening date for submission and requested review for opening. Two other fresh attachment chats also scored 0/3. Those earlier uploads lacked pre-send hash verification.

In a [separate URL test](docs/HOSTED-IRYS.md#matched-fresh-issuer-url-runs), Irys Thorough, ChatGPT, Claude and Gemini each scored 3/3. Gemini’s displayed model changed between sending and completion. We cannot verify which bytes the providers fetched.

The [suite](benchmarks/hosted-suite/README.md) has eight case IDs from nine distinct issuer PDFs. Seven IDs have a hosted observation, including the original Ministry notice. The cases were known during development. Independent labels and an outside workflow export remain open. The results cannot estimate a general failure rate.

</details>

## Same files and prompts in ChatGPT, Claude and Gemini

We repeated the six Irys cases with PDF attachments in fresh chats. On the Ministry pair, ChatGPT and Claude matched all three fields. Gemini returned an error, then matched all three fields in a fresh retry. Both Irys results stayed as recorded. Quick scored 0/3 and Thorough scored 3/3.

Across the three baselines, 11 replies passed all fields, six missed at least one field, one reply failed the JSON format requirement and one attempt returned a provider error. The West Bengal cutoff and IIT clock labels are still under review. Gemini's model selector displayed Neon before the initial sends and Auto after the replies. These six cases do not establish a general ranking.

[All 19 attempts, screenshots and exact replies](benchmarks/matched-pdf/README.md) · [Live scoreboard](https://parthkharat20.github.io/IRYS---MarkUp/#hosted-scoreboard)

## What the answer alone missed

### A correct date can still cause an unnecessary write

We ran a separate local importer against a disposable **Todoman** task list. The importer read the Ministry PDFs. After each step we exported the list and read the saved calendar files separately. The three due times were correct after the amendment in both runs.

Then we sent the amendment again.

| Importer behaviour | Correct deadlines | Files changed on repeat |
|---|---:|---:|
| [Always send an edit](benchmarks/lab/always-edit.json) | 3/3 | **3 of 3** |
| [Check the current time before editing](benchmarks/lab/skip-unchanged.json) | 3/3 | **0 of 3** |

The same task IDs survived both runs. The first importer advanced every task’s revision even though the dates were already right. The second left the files byte-for-byte unchanged. This was a maintainer-run storage test. The hosted Irys chats had no task export.

### Two thin lines changed the extraction

On the original addendum, plain text left both cancelled dates unmarked. A reader that checks for strikes passed both revised rows. Removing just the two strike lines made that reader fail both rows, even though the characters stayed in the same positions. The unchanged release date passed in every version.

[Compare the four PDF versions and rerun both experiments](benchmarks/lab/README.md). This isolates a local reader behaviour. It does not establish why Quick picked 11 November.

### A separate check on Irys Blackboard

[Recorded local agents](docs/COMPARISON.md) updated a real disposable Blackboard. A deliberately faulty comparison client appended every delivery, leaving three active entries, then six, then nine. [Replay the difference](https://parthkharat20.github.io/IRYS---MarkUp/#evidence). The duplicate entries came from the scripted client.

## Reproduce in a clean clone

With Python 3.12, Node 24 and Make, run this in the repository or the extracted replay kit.

```sh
make replay
```

This regrades saved replies, checks the local board observations and reconciles the Todoman exports. It works offline. The recorded misses and deliberate controls print failures during a successful replay. To repeat the actual Blackboard calls locally, run `make blackboard` with npm and network access.

The hosted grader passes a reply only when **every** required value matches. `REVIEW` passes when the key asks for it. The [task contract](contracts/README.md) requires a concrete time and treats review as unresolved.

## Installation and integration

| Surface | Use it for | Get started |
| --- | --- | --- |
| **Web** | PDF inspection, answer grading and state evidence | [Public app](https://parthkharat20.github.io/IRYS---MarkUp/) |
| **Chrome** | Open the on-device inspector from the extensions menu | [Extension ZIP](https://parthkharat20.github.io/IRYS---MarkUp/markflip-extension.zip) · [Load unpacked](docs/INSTALL.md#chrome-extension) |
| **Python SDK and CLI** | Automate task snapshot comparisons in a script or CI | [Wheel](https://parthkharat20.github.io/IRYS---MarkUp/markflip-0.1.0-py3-none-any.whl) · [Install and SDK example](docs/INSTALL.md#python-sdk-and-cli) |
| **Node CLI and module** | Grade hosted answers or capture and check PDF fields | [Hosted answer command](benchmarks/hosted-suite/README.md) · [Field and TypeScript guide](docs/PROBE.md) |
| **Local task workspace** | Load a case and its snapshots through a loopback UI | [Local API](apps/api/README.md) · [Review workflow](docs/REVIEW.md) |

To see the task check fail on purpose, run the simulated ESIC case from the repository root.

```sh
uv sync --locked --python 3.12
case_dir=benchmarks/public/esic
.venv/bin/markflip evaluate --case "$case_dir" \
  --answers "$case_dir/answers.csv" --register "$case_dir/register.csv" \
  --origin simulated
```

Expect exit 1. All three answers are right, but the physical deposit task still has its old deadline. Compare the [report](contracts/examples/esic-stale.json) with the [corrected simulated register](benchmarks/demo/esic-corrected-register.csv).

## Architecture

![The source field, assistant reply and stored state are checked separately](assets/readme/deadline-checks.svg)

[Editable diagram](assets/readme/deadline-checks.excalidraw) · [Evaluation protocol](docs/EVALUATION.md) · [Local experiment code](examples/lab/)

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

## Development

[Set up and test a checkout](docs/DEVELOPMENT.md) · [Contributing](CONTRIBUTING.md) · [CI history](https://github.com/parthkharat20/IRYS---MarkUp/actions) · [Current limitations](NEXT.md)

MarkFlip is an independent [IRYS Prove & Build submission](docs/SUBMISSION.md). The repository retains its original name, IRYS---MarkUp. Original code is [MIT licensed](LICENSE). Issuer documents retain their own terms.
