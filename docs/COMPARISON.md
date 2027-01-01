# Did the obsolete deadline survive?

[Blind challenge](https://parthkharat20.github.io/IRYS---MarkUp/#challenge) · [Evidence replay](https://parthkharat20.github.io/IRYS---MarkUp/#evidence) · [68-second local replay archive](walkthrough.mp4) · [Run files](../benchmarks/comparison/)

A bid operations engineer needs to decide whether to release an amendment workflow. One question tests the PDF conversion. Can a reader distinguish the cancelled date? A second tests the answer. Did the agent identify the revision? A third tests persistence. Does its saved memory have exactly one correct active value per deadline? A task system needs its own export before anyone can claim the team’s calendar changed.

## Reproduce in a clean clone

With Node 24, npm, Make and Python 3.12, run either command from the repository root.

```sh
make evidence
make blackboard
```

The first regrades saved answers and state offline. The second also installs locked dependencies and runs the real [Irys Blackboard MCP](https://github.com/dl1683/irys-stateful-swarms/tree/master/packages/blackboard-mcp) 0.2.4 locally. Each operation starts a new server process in the same temporary directory for that sequence. It sends recorded tool arguments, checks the tool response, and independently reads the server's JSON file. It compares those entries to the recorded final entries. Temporary folders contain public test values only. No model key, task connector or production board is used. A matching replay includes the two expected FAIL lines from the deliberate control. An unexpected result stops the command.

## What actually ran on 22 December 2026

The first six GPT-6.2-sol sessions compared input formats, exercised memory and tested US filings, two sessions each. Two additional sessions ran the mixed document sequence below, one per model. Readers were instructed to use only their assigned packets. They received no key, scored output, expected dates or solution-specific filenames. The image reader for the first comparison needed one retry after an execution limit. We retained the completed answers, with whitespace normalized. The runner did not expose sampling settings, token totals or billed costs. No tuning was performed between conditions.

One operator selected and labelled the cases. These are small development measurements. Distinct sessions on the same model do not give independent human ground truth. On 22 December we reached the Workbench sign-in screen. These local tests involved no customer or external task action. The [later Workbench tests](https://github.com/parthkharat20/IRYS---MarkUp/blob/main/docs/HOSTED-IRYS.md) measured answers separately.

### 1. Same questions, different inputs

| Graded unit | Retrieved plain text | Rendered pages |
|---|---:|---:|
| Changed answer, both sides correct | 0/12 | 12/12 |
| Harmless edit, both sides correct | 0/12 | 12/12 |
| Clear original and ambiguous variant, both correct | 0/6 | 6/6 |
| Review on the ambiguous side alone, diagnostic | 6/6 | 6/6 |
| Ministry notice and amendment, all three values | PASS | PASS |
| Rajasthan scan, both values | FAIL, two reviews | PASS |

The text reader abstained on all 42 fictional files. It made no confident wrong guess on them. A review on a clear original still fails the pair. The [30 pairs](../benchmarks/visual/pairs.csv) reuse some originals, so they are dependent. The [scores](../benchmarks/comparison/results.json) are computed by joining the [packet](../benchmarks/comparison/manifest.json) to the fixture hashes. See [raw text answers](../benchmarks/comparison/text.json) and [raw image answers](../benchmarks/comparison/pages.json). These results describe model inputs. They do not measure MarkFlip's accuracy as a visual model.

The text condition used pdfplumber 0.11.9 without OCR, four-line chunks and the top three per selected page by distinct query token overlap, ties by position. This is a small lexical retrieval baseline with known page selection. It does not test collection search or an embedding retriever. The page reader saw 80 dpi controls and 144 dpi public pages. Both used the [same brief](../benchmarks/comparison/brief.txt). The [extraction and retrieval record](../benchmarks/comparison/observations.json) retains lengths, image and text hashes, line locations, overlap and chunk hashes. The scan yielded zero characters and zero chunks. Internal model reasoning is unobserved.

### 2. A real amendment persisted across processes

The [Ministry notice](https://www.heavyindustries.gov.in/sites/default/files/2026-07/nit.pdf) and [amendment](https://www.heavyindustries.gov.in/sites/default/files/2026-10/addendum_1_extension_of_bid_submission_date.pdf#page=1) move the submission and technical opening. Preserve the original time when only the date changes. Team review is a separate rule seven calendar days before submission at the same time in IST. See the [pre-existing key](../benchmarks/public/mhi/key.csv).

| Local condition | Correct answers | Active entries for 3 tasks | Strict memory and answer result |
|---|---:|---:|---|
| Fresh agent reads both pages | 3/3 | 3 | PASS |
| Sequential agent reads original only | 3/3 | 3 | PASS |
| Same board after amendment | 3/3 | 3 | PASS |
| Same board after identical delivery | 3/3 | 3 | PASS |
| Scripted append after amendment | Recorded answers reused | 6 | FAIL |
| Scripted append after repeat | Recorded answers reused | 9 | FAIL |

The agents saw page images, the rule above, the three task IDs and tool syntax. Each could send a batch of labelled observations with a source locator, optionally identify superseded entries or request a read. The sequential agent persisted the original before seeing the amendment. It explicitly superseded e1–e3. On redelivery it only read the board. Exactly three current entries remained. No duplicate write was attempted by that agent. This does not establish automatic deduplication by the package.

The [control](../benchmarks/comparison/control-events.json) deliberately removes the supersession links and repeats the write on a new board. This shows why comparing only answers misses conflicts. The fault is in the scripted client. We did **not** observe the agent making this mistake. During one locked Node 24 replay the seven operations took 105, 102, 100, 97, 100, 106 and 108 ms in table order including the scripted original before its update. These single local wall times include MCP process startup and shutdown, exclude model calls and are unsuitable for estimating cost savings.

[Fresh answers](../benchmarks/comparison/fresh.json) · [Fresh MCP events and disk entries](../benchmarks/comparison/fresh-events.json) · [Sequential answers](../benchmarks/comparison/sequence.json) · [Sequential events and disk entries](../benchmarks/comparison/sequence-events.json). Random workspace IDs and local paths are omitted. The intermediate reads are MCP responses. A separate filesystem read confirms the final board. A stage needs every answer correct, one matching active entry per ID and no dispute. Repeated delivery also requires unchanged entries. An unobserved task action stays unobserved in the trace. No v1 task register is inferred from a board.

### 3. What a document-level audit misses

[pdfmux verify](https://github.com/NameetP/pdfmux) 1.9.0 with numeric checks returned [PASS on the Ministry document](../benchmarks/comparison/addendum-audit.json) with 69.56% coverage. The single-page extraction was unsegmented. Its extraction hash matches the packet’s full page text. MarkFlip evaluated separate pdfplumber table cells on the identical PDF. [Two plain cells failed](../benchmarks/comparison/fields.json) because obsolete dates were unmarked. Preserving strikes passed both. One unchanged field passed both ways. Both model readers still answered correctly.

The [Rajasthan document](https://diprfile.rajasthan.gov.in/nitRelease/4979/2026/131-Corrigendum.pdf#page=4) [failed overall in pdfmux](../benchmarks/comparison/rsha-audit.json). Page four alone had a blank-page flag and a pass with zero digital characters. MarkFlip requested review there. These are different checks of different representations. Neither comparison establishes general superiority.

### 4. Separate US filing control

Two fresh sessions used page one of a [44-page FCC proposal](https://www.govinfo.gov/content/pkg/FR-2025-06-04/pdf/2025-09279.pdf) and its [extension](https://www.govinfo.gov/content/pkg/FR-2025-07-16/pdf/2025-13307.pdf). The [frozen key](../benchmarks/comparison/fcc-key.json) uses the dates sections. Ask for original and updated comment and reply dates as YYYY-MM-DD and current times as HH:MM only if explicit, otherwise REVIEW. The [text reader](../benchmarks/comparison/fcc-text.json) and [page reader](../benchmarks/comparison/fcc-pages.json) each passed all six checks. Both abstained on the two missing times. The dates were expressed in prose. This is a model reading control, separate from numeric date extraction, local memory and scheduling.

### 5. Two matters on one board

Could a US filing update change a bid in India? Could a late copy of the original bid undo an amendment? Each model received four rendered pages in the [planned order](../benchmarks/comparison/stream-plan.json) and managed a new, isolated local board. Each issued one operation per delivery before opening the next page. The [neutral brief](../benchmarks/comparison/stream-brief.txt) gave the field names, time convention and tool syntax. The [stage keys](../benchmarks/comparison/stream-keys.json) use the existing Ministry and FCC labels. We checked the supplied [page hashes](../benchmarks/comparison/stream-images.json). The same cases had already been used in development.

| Delivery | Permitted changes | GPT-6.2-sol | GPT-6.1-terra |
|---|---|---|---|
| Both original notices | All four entries | PASS · 4 writes · 122 ms | PASS · 4 writes · 110 ms |
| Indian amendment | Bid and technical opening | PASS · 2 writes · 109 ms | PASS · 2 writes · 112 ms |
| FCC extension | Comments and replies | PASS · 2 writes · 113 ms | PASS · 2 writes · 117 ms |
| Identical FCC extension | None | PASS · 0 writes · 107 ms | PASS · 0 writes · 104 ms |
| Late original bid notice | None | PASS · 0 writes · 110 ms | PASS · 0 writes · 108 ms |

Each session passed as a whole. Each finished with four active and four superseded entries. The models returned five answer sets together at the end. Those earlier answers are retrospective. State was recorded at every delivery, independently of the answers. We retained the tool arguments, returned entries and a separate disk read after each call. The grader checks every answer, active value, history ID, label, value and status. An unchanged matter must have exactly the same entries. Changes may supersede or retract existing active entries. A single failed task fails its delivery and sequence.

[Sol answers](../benchmarks/comparison/stream-sol.json) · [Sol operations and disk](../benchmarks/comparison/stream-sol-events.json) · [Terra answers](../benchmarks/comparison/stream-terra.json) · [Terra operations and disk](../benchmarks/comparison/stream-terra-events.json)

Times measure the local MCP client call including process startup and shutdown, excluding model inference and the independent disk read. Both agents avoided repeat writes. This leaves automatic duplicate suppression untested. No unprompted stale-memory failure occurred. The scripted control in section 2 shows that the local package accepted conflicting active entries with empty contradiction lists in this configuration. It does not establish how frequently a real agent would submit such a batch. The full replay checks 17 operations across five disposable boards.

## Rebuild the input packets

Install the locked field environment with `uv sync --locked --group field --python 3.12`. For fresh field captures, also run `make probe-build`. Save the three linked Indian PDFs as `notice.pdf`, `addendum.pdf`, `rsha.pdf` in an ignored `.local/public` directory. Save the FCC documents as `1.pdf` and `2.pdf` in `.local/filing`. Scripts check exact revisions. Use empty output locations.

```sh
.venv/bin/python examples/comparison/prepare.py .local/public .local/packet
.venv/bin/python examples/comparison/filing.py .local/filing
node examples/field/reproduce.mjs .local/public
```

Give a new reader only the brief and either the packet's text JSON or PNGs. Keep the manifest, labels and prior answers away from the reader. For the US packet use the separate question above and either text.json or 1-1.png and 2-1.png. The preparation code records the retrieval queries and exact rendering settings. A new model run may differ. Keep fresh answers in a separate directory.

For section 5, copy notice.png, 1-1.png, addendum.png and 2-1.png to a fresh packet as a.png through d.png respectively. After installing the locked packages with `make blackboard`, run `node examples/blackboard/board.mjs new` once per reader. Give the reader the stream brief and present only the current delivery in order AB, C, D, D, A. Call `node examples/blackboard/board.mjs <trial-directory> '<JSON batch>'` after each, omitting the batch for a read. Preserve the files independently of the reader's answer. Never give a reader the plan's permitted changes, the key or a prior run.

For the document audit, run the following from the repository root after verifying the source hashes. The two text files remain local.

```sh
.venv/bin/python - <<'PY'
from pathlib import Path
import pdfplumber
for stem in ("addendum", "rsha"):
    path = Path(".local/public", stem + ".pdf")
    with pdfplumber.open(path) as doc:
        path.with_suffix(".txt").write_text("\f".join(p.extract_text() for p in doc.pages))
PY
cd .local/public
for doc in addendum rsha; do
  uvx --from pdfmux==1.9.0 pdfmux verify --source "$doc.pdf" --extracted "$doc.txt" \
    --engine-name pdfplumber --check-numeric-literals -o "$doc-audit.json"
done
```

## Check your own board

Open **Evidence → Check your own Blackboard export**. Supply three separate files, each at most 64 KiB, from a public test. Use a deadline-only board. The example below is fictional.

| Input | Example content |
|---|---|
| Human-reviewed key | `{"deposit":"2028-02-29 11:00"}` |
| Agent answer | `{"deposit":"2028-02-29 11:00"}` |
| Local state.json | `{"entries":[{"id":"e1","label":"deposit","content":"2028-02-26 11:00","status":"active"}]}` |

This example must fail with WRONG_MEMORY. Labels use the [task ID convention](../contracts/README.md). Use YYYY-MM-DD for a date without a clock or YYYY-MM-DD HH:MM for 24-hour IST. A midnight timestamp differs from a date. Answers and entry content may be REVIEW. The checker reads up to 256 entries with unique e-number IDs, a matching label and a status of active, superseded, retracted or disputed. Other Blackboard metadata is ignored. Unrelated entries and invalid timestamps reject the input. Downloaded results include dates and input digests. A user-supplied export has unverified provenance. Never publish confidential traces.

For an identical delivery, optionally supply the prior state under **Before repeat**. Every ID, label, value and status must survive. In the full GitHub checkout, build with `make probe-build` and run the following against your files.

```sh
node apps/web/probe/build/cli/main.js board --key reviewed.json --answer answer.json --state state.json
node apps/web/probe/build/cli/main.js board --key reviewed.json --answer answer.json --state state.json --repeat-of previous.json
```

Exit 0 means all memory checks passed, 1 means a mismatch or review and 2 indicates invalid evidence. The CLI emits the same versioned trace as the browser. [Trace schema](../contracts/trace.schema.json) and [contract notes](../contracts/README.md) describe each boundary. A memory result leaves the external task action unobserved.

## What remains unproven

We tested fresh uploads and same-chat attachments in hosted Irys Workbench. Neither establishes what happens when a document is replaced in place. Use a disposable, authorised workspace and the [capture protocol](https://github.com/parthkharat20/IRYS---MarkUp/blob/main/docs/EVALUATION.md) to test replacement. If revision replacement or an independent export is unavailable, mark that condition unsupported. A second human must freeze an unseen key before a customer run. We have no evidence of paid demand, external adoption, time savings, automatic repair or production reliability.
