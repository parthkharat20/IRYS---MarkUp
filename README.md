# MarkFlip

**The AI got the deadline right. The task was still a day late.**

Even when Claude gets a deadline right, the task tracker can still hold the old date. MarkFlip compares a reviewed deadline, the assistant’s reply, and a separate task export to catch that gap.

**Python SDK output from a simulated reply and task export**

```text
simulated | 3/3 answers correct | 2/3 tasks fully correct
physical_deposit  STALE_TASK
  Answer: 2026-01-06T17:00:00+05:30
  Saved:  2026-01-07T17:00:00+05:30
```

[Run the stale-task example](#run-the-replay) · [See the full task report](contracts/examples/esic-stale.json)

| Use MarkFlip in… | What you can do | Get it |
| --- | --- | --- |
| **Web app** | Compare the PDF with its extracted text, or [paste an AI reply for grading](https://parthkharat20.github.io/IRYS---MarkUp/#hosted-runner). | [Open MarkFlip](https://parthkharat20.github.io/IRYS---MarkUp/) |
| **Chrome** | Keep the PDF inspector one click away. It processes files locally and requests no extension permissions. | [Download ZIP](https://parthkharat20.github.io/IRYS---MarkUp/markflip-extension.zip) · [Load unpacked](docs/INSTALL.md#chrome-extension) |
| **Python or CI** | Compare a reviewed deadline, an assistant answer and a separate task export. Use the SDK from Python or the CLI in a build. | [Download wheel](https://parthkharat20.github.io/IRYS---MarkUp/markflip-0.1.0-py3-none-any.whl) · [SDK and CLI guide](docs/INSTALL.md#python-sdk-and-cli) |

[Get v0.1.0 with SHA-256 checksums](https://github.com/parthkharat20/IRYS---MarkUp/releases/tag/v0.1.0)

## How MarkFlip catches a stale task

The SDK reads the saved date from a separate export. An assistant saying “updated” is never proof that the task changed.

[![Simulated replay. The reviewed date and reply both say 6 January. The exported task says 7 January. MarkFlip checks the task ID and flags the stale date.](assets/readme/task-replay.svg)](docs/ARCHITECTURE.md)

## What stayed in the local Irys Blackboard?

[Replay the amendment](https://parthkharat20.github.io/IRYS---MarkUp/#evidence) and select **Repeat**. The recorded agent kept three deadlines active. Switch to **Scripted append control**. The same three answers are correct, but nine entries are active. We deliberately introduced that bug in the test client.

Run `make blackboard` in the extracted [replay kit](https://parthkharat20.github.io/IRYS---MarkUp/markflip-replay.zip). MarkFlip replays recorded operations against [Irys Stateful Swarms’ Blackboard MCP](examples/blackboard/package.json) and checks the server’s saved JSON after each step. No model key required. [Method and raw events](docs/COMPARISON.md#2-a-real-amendment-persisted-across-processes)

## Irys Workbench · One tender, two dates

India’s Ministry of Heavy Industries moved a bid deadline to **10 November**. The next row said **11 November**, the day bids would be opened. Irys Quick gave 11 November as the submission deadline. Irys Thorough gave 10 November with the same two PDFs and prompt.

[![MarkFlip compares the original Ministry table with Irys Quick and Thorough replies. Quick puts bid submission on 11 November. Thorough puts it on 10 November.](assets/readme/ministry-comparison.jpg)](https://parthkharat20.github.io/IRYS---MarkUp/#hosted)

[Open the comparison](https://parthkharat20.github.io/IRYS---MarkUp/#hosted) · [Watch the 92-second demo](https://youtu.be/PGDrySKGW6E)

## Same PDFs, same prompt

We used the same attachments and prompt for each case across five settings. Each cell counts matching fields in a single reply. These chats tested answers only.

[![Six-case results. Only Irys Quick missed the Ministry deadline. All five passed BARC. The table links to the original replies, the Gemini retry and both disputed keys.](assets/readme/matched-pdfs.svg)](benchmarks/matched-pdf/README.md)

[Scores and screenshots](benchmarks/matched-pdf/README.md) · [Disputed labels](docs/HOSTED-IRYS.md#label-review)

- **An edit changed the Quick result.** Quick scored 0/3 on the issuer PDF, a visually identical re-export and a strike-only edit. It scored 3/3 when both old date strings and their strikes were removed. Thorough scored 3/3 each time. [Eight Workbench runs](benchmarks/irys-controls/README.md)
- **Correct dates can still be rewritten.** In our local Todoman test, sending the same amendment again rewrote three already-correct tasks. Checking the saved deadline first reduced that to zero. [Task exports and PDF controls](benchmarks/lab/README.md)

The hosted studies used known cases. The Todoman export came from our own test. An independent workflow export is still open. [Evaluation protocol](docs/EVALUATION.md)

## Chrome extension in use

**Chrome extension.** We opened the Ministry addendum in the installed extension. It flagged the cancelled date when the extracted cell carried it without the strike. The same check passed when the extraction preserved the mark.

![Installed MarkFlip Chrome extension showing the Ministry PDF and flagging the unmarked cancelled date as OLD_UNMARKED](assets/readme/chrome-extension-in-use.png)

## Run the replay

Run `make replay` in a clone or the extracted [replay kit](https://parthkharat20.github.io/IRYS---MarkUp/markflip-replay.zip) with Python 3.12, Node 24 and Make. It checks saved replies and local task observations offline. [Matched attachment replay](benchmarks/matched-pdf/README.md)

<details>
<summary>Run the Python SDK on a sample with one stale task</summary>

Install the released wheel with Python 3.12 or newer, then run this from the repository root.

```sh
python -m pip install https://parthkharat20.github.io/IRYS---MarkUp/markflip-0.1.0-py3-none-any.whl
python examples/sdk_replay.py benchmarks/public/esic \
  --answers benchmarks/public/esic/answers.csv \
  --register benchmarks/public/esic/register.csv \
  --origin simulated
```

The example script prints `simulated: 2/3 fully correct` and exits with code 1.

</details>

[Architecture](docs/ARCHITECTURE.md) · [Development](docs/DEVELOPMENT.md) · [CI checks](https://github.com/parthkharat20/IRYS---MarkUp/actions/workflows/foundation.yml) · [MIT license](LICENSE)
