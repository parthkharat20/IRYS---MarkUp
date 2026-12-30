# MarkFlip

**The tender closed on 10 November. Irys Quick said 11 November.**

Both dates were printed in the Ministry of Heavy Industries amendment. The second was when bids would be opened. If a team copied that answer into its task list, it would be working to a deadline a day late.

MarkFlip is a test kit for people building document assistants. Give it a revised PDF, the assistant’s answer, or an export from your task tracker. It checks each against a reviewed reference, so you can see where the dates stopped agreeing.

[**Open the live comparison**](https://parthkharat20.github.io/IRYS---MarkUp/#hosted) · [Watch the 92-second demo](https://youtu.be/PGDrySKGW6E) · [Download the offline replay](https://parthkharat20.github.io/IRYS---MarkUp/markflip-replay.zip)

[![Ministry addendum. Row 5 shows 10 November for bid submission. Row 6 shows 11 November for technical opening.](benchmarks/lab/issuer.png)](https://www.heavyindustries.gov.in/sites/default/files/2026-10/addendum_1_extension_of_bid_submission_date.pdf#page=1)

## Try it on a deadline

Open the [PDF inspector](https://parthkharat20.github.io/IRYS---MarkUp/#inspector), load a public amendment, mark the current and cancelled dates, and paste the date cell your parser extracted. MarkFlip shows whether the cancelled value survived as ordinary text. The PDF stays in your browser.

If you’re checking an assistant, [choose a case and paste its reply](https://parthkharat20.github.io/IRYS---MarkUp/#hosted-runner). If it writes to a task tracker, pass a separately exported snapshot to the [Python CLI](docs/INSTALL.md#python-sdk-and-cli). A correct reply can still leave an old deadline active.

## What we found

| Check | What happened | Proof |
|---|---|---|
| **Assistant reply** | With the same two Ministry PDFs and the same prompt, Irys Quick gave 11 November. Irys Thorough, ChatGPT, Claude, and Gemini on a fresh retry gave 10 November. | [Six matched cases, exact replies and screenshots](benchmarks/matched-pdf/README.md) |
| **PDF extraction** | Plain text dropped the cancellation marks on two revised dates. The strike-aware reader kept them. In Irys, removing the old dates and both strike lines took Quick from 0/3 to 3/3 on this case. | [Eight Irys control runs](benchmarks/irys-controls/README.md) · [Local PDF checks](benchmarks/lab/README.md#which-marks-affected-the-pdf-reader) |
| **Saved tasks** | Our local importer saved the right deadlines in Todoman. Sending the same amendment again still rewrote all three tasks. Checking the saved time before editing reduced that to zero. | [Two task exports and replay steps](benchmarks/lab/README.md#saved-tasks) |

The hosted comparison covers six development cases. Two labels are disputed. The local PDF experiment isolates what happened in our reader. The hosted runs recorded replies, and the task exports came from our own local test. An independently reviewed case with a separate workflow export is still open. [Evaluation methods](docs/EVALUATION.md) · [Disputed labels](docs/HOSTED-IRYS.md#label-review)

## Reproduce the evidence

From a clean clone or the extracted replay kit, use Python 3.12, Node 24 and Make.

```sh
make replay
```

This regrades the saved Irys replies and checks the recorded Blackboard and Todoman state. It needs no provider account. The [matched attachment replay](benchmarks/matched-pdf/README.md) also checks the published ChatGPT, Claude and Gemini captures.

## In the repository

| Path | What’s there |
|---|---|
| [`apps/web/probe`](apps/web/probe/) | Browser inspector, answer grading and evidence viewer |
| [`packages/core`](packages/core/) | Python evaluator for a reviewed key, assistant reply and saved task snapshot |
| [`benchmarks`](benchmarks/) | Source hashes, reviewed keys, recorded replies and task exports |
| [`examples`](examples/) | Local PDF, Blackboard and task-store experiments |

[Install the CLI or Chrome extension](docs/INSTALL.md) · [Architecture](docs/ARCHITECTURE.md) · [Development and tests](docs/DEVELOPMENT.md) · [MIT license](LICENSE)
