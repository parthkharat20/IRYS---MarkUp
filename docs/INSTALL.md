# Install MarkFlip

## Python SDK and CLI

Download [the Python wheel](https://parthkharat20.github.io/IRYS---MarkUp/markflip-0.1.0-py3-none-any.whl). It requires Python 3.12 or newer and has no runtime dependencies.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install ./markflip-0.1.0-py3-none-any.whl
.venv/bin/markflip --help
```

On Windows use `.venv\Scripts\python.exe` and `.venv\Scripts\markflip.exe`. The [SDK example](../examples/sdk_replay.py) demonstrates reading a reviewed key, a separate answer file and an independent or explicitly simulated task snapshot. See the [input contract](../contracts/README.md). The SDK compares structured snapshots. PDF capture is a separate, optional developer workflow in the [inspector guide](PROBE.md).

```python
from pathlib import Path
from markflip import evaluate, load_answers, load_case, load_register

report = evaluate(
    load_case(Path("case")),
    load_answers(Path("answers.csv")),
    load_register(Path("register.csv")),
    origin="simulated",
)
print(report.summary.fully_correct, report.summary.total)
for task in report.tasks:
    print(task.task, task.findings)
```

Use `origin="independent"` only when the register is a separately observed sandbox export. The SDK does not create or change tasks.

## Chrome extension

1. [Download the extension ZIP](https://parthkharat20.github.io/IRYS---MarkUp/markflip-extension.zip) and extract it to a folder you will keep.
2. Open `chrome://extensions` in Chrome, enable **Developer mode**, select **Load unpacked**, and choose the extracted `markflip-extension` folder.
3. Open **MarkFlip PDF Inspector** from the extensions menu and select **Open PDF inspector**. Select a public PDF from your device. Pick a page and review the dates against the rendered document.
4. Save a reviewed test, then compare a separately captured observation or pasted cell. The [field guide](PROBE.md) explains the formats and limitations.

The extension is distributed as an unpacked development package and is not in the Chrome Web Store. It requests no extension or host permissions. PDF inspection runs locally in the extension tab. The extension does not automatically read the current website, import its PDF or connect to task apps.

## Build both downloads

Use Node 24, Python 3.12, npm and uv from the repository root.

```sh
npm --prefix apps/web ci
npm --prefix apps/web run probe:build
uv build --wheel
python3 scripts/package_downloads.py --wheel dist/markflip-0.1.0-py3-none-any.whl
```

The command places the wheel and extension ZIP in `apps/web/probe/dist` and prints their SHA-256 hashes. Public PDFs used in evaluation remain with their issuers.
