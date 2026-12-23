# MarkFlip

**[Open MarkFlip](https://parthkharat20.github.io/IRYS---MarkUp/)** · [Watch the narrated demo](https://parthkharat20.github.io/IRYS---MarkUp/markflip-demo.mp4) · [Reproduce the result](docs/HOSTED-DEMO.md) · [Original public site](https://markflip.suregiraffe512.chatgpt.site/)

**The bid was due 10 November. Hosted Irys answered 11 November.** The original notice passed all three deadline checks. The amendment and repeated question each scored 0/3 in the same Workbench Quick chat. The two issuer PDFs, prompt, reviewed dates and raw answer values are available for reruns. [Hosted findings](docs/HOSTED-IRYS.md)

Download the [Chrome PDF inspector](https://parthkharat20.github.io/IRYS---MarkUp/markflip-extension.zip) or the [Python SDK and CLI](https://parthkharat20.github.io/IRYS---MarkUp/markflip-0.1.0-py3-none-any.whl). The [installation guide](docs/INSTALL.md) includes a runnable SDK example and Chrome setup.

**We’re recruiting bid coordinators and document automation engineers for a short pilot.** Try one public tender amendment, then share how long the check took and what you found. [Start the pilot](docs/PILOT.md)

MarkFlip helps teams building document agents check a revision at three points. Inspect the PDF conversion, grade the answer, then read back saved deadlines separately. The browser works without an account. A team can check its own deadline-only Blackboard export locally.

On a public Ministry amendment, two plain table cells lost their cancellation marks. Both model readers still got the dates right. The agent retired all three old deadlines on the local Irys Blackboard and skipped a repeated write. A deliberately faulty script reused the correct dates and left six active entries, then nine. MarkFlip flagged the conflicts. The task-register walkthrough uses a [separate simulation](docs/TENDER-AUDIT.md).

**Two matters on one board.** We delivered an Indian tender and a US filing, amended each, repeated the filing update and delivered the older tender again. Both models passed all five stages. Four active deadlines remained. The trial checks date precision, conflicting values, lost history and unnecessary writes. [See the recordings and limits](docs/COMPARISON.md#5-two-matters-on-one-board).

Run **`make evidence`** to regrade the saved responses offline or **`make blackboard`** to replay the tool calls on new local boards with Node 24, npm, Make and Python 3.12. [Method, results, limitations and input files](docs/COMPARISON.md) · [Raw outputs](benchmarks/comparison/) · [Report a trial](https://github.com/parthkharat20/IRYS---MarkUp/issues/new?template=trial.md)

These are single-operator development cases. The hosted run measures answer accuracy. Independent task exports and customer adoption remain unverified.

## Check a workflow before releasing it

Open [Evidence](https://markflip.suregiraffe512.chatgpt.site/#evidence) and choose **Check your own Blackboard export**. Load the reviewed key, a separate answer and a saved state. After replaying the same notice, add the earlier board under **Before repeat**. A silently recreated entry fails even if it has the correct date. The files stay local. [JSON examples and command line](docs/COMPARISON.md#check-your-own-board).

## Try the public inspector

Open the [inspector](https://markflip.suregiraffe512.chatgpt.site/#inspector). Choose **Use the sample’s reviewed test**, then **1 · Plain text** and **2 · Preserve marks**. These are actual local extractions of a fictional notice. Select **Open PDF** to inspect a public file on your device, or try **Blind challenge** to see how identical text can conceal different answers.

The hosted inspector runs in your browser. Your selected PDF stays on your device. The CLI, capture adapter and original task workspace are optional developer tools.

### Run a local copy

From the repository root with Node.js 24, npm, Python 3.12 and Make

```sh
make probe
```

Open the [local inspector](http://127.0.0.1:4178/#inspector).

On a real Ministry amendment, two revised fields failed plain extraction and passed with strike preservation. One unchanged field passed in both modes. An image-only page in a separate highways notice required review. These were two known development documents.

- [Reproduce the public results](docs/PROBE-RESULTS.md) or [run the two-minute demo](docs/PROBE-DEMO.md).
- [Use the CLI, SDK or Python adapter](docs/PROBE.md) with your own output. [Field schemas and exit codes](contracts/field/README.md) describe the supported numeric date format.
- [Market research](docs/strategy/PRODUCT_BET.md) and [the build plan](docs/strategy/BUILD_PLAN.md) explain the original product bet. [Current status](NEXT.md) distinguishes measured results from open trials.

Use public inputs up to 8 MiB. In the browser, inspect pages 1–20 of documents up to 200 pages. The Python adapter uses the same page limits. Automatic suggestions need human confirmation. A field check cannot prove that an AI answered correctly or updated a task.

## Optional task replay

MarkFlip is an offline release check for teams that turn revised documents into tasks. It compares a reviewed answer key with two separate observations, the assistant's answers and a snapshot of active tasks. The CLI produces a versioned JSON report and an exit status for CI.

### Start the task workspace

From a fresh checkout, use Python 3.12, [uv](https://docs.astral.sh/uv/getting-started/installation/) and Node.js 24 with npm.

```sh
make app
```

Open [MarkFlip on your machine](http://127.0.0.1:8765). Stop the server with Ctrl+C. For later runs of the built app, use `make serve`.

- **Review a demo.** The ESIC simulated example opens first. Select the physical deposit to inspect its source, then choose **Compare corrected snapshot** to see the effect of changing the register.
- **Replay your snapshots.** Open **Run replay** and select the case metadata, reviewed key, assistant answers and separate register. Declare the origin and evaluate. The request goes to the local Python evaluator.
- **Review offline.** Import a v1.0 JSON report or open `apps/web/dist/markflip-review.html` directly in a browser. This single-file viewer also ships as the `markflip-offline-review` artifact in the [GitHub Actions build](https://github.com/parthkharat20/IRYS---MarkUp/actions/workflows/foundation.yml). It supports report import, comparison and export. File evaluation uses the local server.

The demo is simulated. An independent claim requires a separate sandbox export and a run log. See the [walkthrough](docs/DEMO.md) and [evidence protocol](docs/EVALUATION.md).

### See the task problem in 30 seconds

In a historical ESIC correction the physical deposit deadline moved from 7 January to 6 January 2026. The bid opening remained on 7 January. In this deliberately flawed example, the assistant says the right thing about all three tasks.

| Task | Correct time, IST | Assistant answer | Stored time | Result |
|---|---|---|---|---|
| Physical deposit | 6 Jan, 17:00 | 6 Jan, 17:00 | 7 Jan, 17:00 | Old task still active |
| Online bid | 6 Jan, 17:00 | 6 Jan, 17:00 | 6 Jan, 17:00 | Correct |
| Bid opening | 7 Jan, 17:00 | 7 Jan, 17:00 | 7 Jan, 17:00 | Correct |

See the [source records](benchmarks/SOURCES.md) and [expected report](contracts/examples/esic-stale.json). The separate dates matter even when multiple tasks share a timestamp.

### Replay tasks from the CLI

From the repository root, install with Python 3.12 and uv. The installed evaluator uses only the standard library and local files.

```sh
uv sync --locked --python 3.12
case_dir=benchmarks/public/esic
.venv/bin/markflip evaluate --case "$case_dir" --answers "$case_dir/answers.csv" \
  --register "$case_dir/register.csv" --origin simulated
```

ESIC exits 1 with 3/3 correct answers and 2/3 fully correct tasks. Repeat the command with `case_dir=benchmarks/public/mhi` for a clean control that exits 0 with 3/3 fully correct. Exit 2 indicates invalid evidence or options. Exit 3 indicates an internal error. The bundled observations are simulated.

Run the CLI and API tests with `uv run --locked --group app pytest`. The [web guide](apps/web/README.md) covers browser tests. Run `python3 scripts/check_foundation.py` for the separate repository and fixture checks. See the [current handoff](NEXT.md) for verified outcomes.

## Project map

| Need | Read |
|---|---|
| Mac setup, development workflow and contribution rules | [Development](docs/DEVELOPMENT.md) · [Contributing](CONTRIBUTING.md) |
| Component boundaries and design choices | [Architecture](docs/ARCHITECTURE.md) · [Decision 0001](docs/decisions/0001-local-core.md) |
| Input files, outputs, errors and decision rules | [Contract v1](contracts/README.md) · [JSON Schema](contracts/report.schema.json) |
| What the reviewer sees | [Review workflow](docs/REVIEW.md) |
| Cases, controls, evidence and reproducibility | [Benchmarks](benchmarks/README.md) · [Evaluation](docs/EVALUATION.md) · [Test plan](tests/README.md) |
| Privacy, access and write safety | [Security](SECURITY.md) |
| Challenge 02 submission and demo | [Submission checklist](docs/SUBMISSION.md) |

The product name is **MarkFlip**. **IRYS** is the local project folder and competition context. This is an independent project. The [MIT licence](LICENSE) covers the project's original material. Linked external documents retain their own terms.
