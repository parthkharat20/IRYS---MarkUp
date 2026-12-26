# MarkFlip verification evidence

**26 December 2026 · Signed-out Chromium · GitHub Pages**

The public browser suite ran the live MarkFlip site with 10 issuer PDFs in the inspector. Two of those documents were new to the development suite. This report records what each check measured and links to the evidence it produced. [Open the tests on MarkFlip](https://parthkharat20.github.io/IRYS---MarkUp/#pdf-tests)

## Two new issuer PDFs

| Source | What was tested | Observed result |
| --- | --- | --- |
| [Nagapattinam seed-processing tender, p. 2](https://cdn.s3waas.gov.in/s3c203d8a151612acf12457e4d67635a95/uploads/2026/08/17864267124405.pdf#page=2) | Image-only corrigendum. Receipt and opening share 17 August 2026, with separate 14:00 and 16:00 clocks. | The page rendered with **Review required** and **No text layer found**. There was no confirmation control and no field grade. [Screenshot](../assets/readme/nagapattinam-review.png) |
| [AIC BARC compliance management tender, p. 3](https://www.barc.gov.in/technologies/advtcompliance_agency_sept2025.pdf#page=3) | Text layer with an extension from 9 to 16 September 2025 and a 17:00 clock. A reviewer manually mapped both dates. The app checked the extracted revised sentence and two operator-prepared date-only controls. | The extracted sentence returned [**REVIEW · UNSUPPORTED**](../benchmarks/browser-evidence/aic-barc-prose.json). Retaining both dates returned [**FAIL · OLD_UNMARKED**](../benchmarks/browser-evidence/aic-barc-stale.json). The revised date alone returned [**PASS · PRESERVED**](../benchmarks/browser-evidence/aic-barc-revised.json). [Screenshot](../assets/readme/aic-barc-review.png) |

The AIC BARC checks grade the calendar date only. The controls are manual preview observations and are ineligible for CI. The Nagapattinam result checks how the browser handles a missing text layer. The same operator selected the documents, reviewed their pages and ran the checks. No blind adjudication, new hosted assistant calls or independent workflow exports were part of this run. [Source manifest and full SHA-256 digests](../benchmarks/browser-evidence/sources.json)

## Coverage and results

| Risk | What the rerun established | Evidence |
| --- | --- | --- |
| A crossed-out deadline looks active in a text extraction | On the pinned Ministry addendum, two revised fields returned `OLD_UNMARKED` with plain extraction and passed when cancellation survived. The unchanged field passed in both modes. | [Field results](PROBE-RESULTS.md) |
| A table merges a cell across rows or puts the clock outside the date cell | BMC matched 4/4 timestamp values, including a year boundary. West Bengal matched 3/4 and routed the merged query-cutoff row to review. IIT Dhanbad's 31-page notice rendered and its ambiguously placed clock remained unscored. | [Issuer files, selectors and replay](TENDER-AUDIT.md) |
| Submission and opening are both plausible answers | The saved Ministry Quick attachment grades reproduced as 3/3 original, 0/3 same-chat amendment, 0/3 repeat and 0/3 for the original fresh-pair replay. The separate later suite-prompt fresh pair also regrades to 0/3. A separate fresh-URL setup yielded 3/3 per tool for four tools. | [Hosted answers and conditions](HOSTED-IRYS.md) |
| An answer is correct while a working task stays stale | BARC had 3/3 extracted answers and 2/3 matching tasks with the stale simulated register. The corrected simulation passed 3/3. The separate scripted Blackboard fault left six, then nine, active entries. | [BARC audit](TENDER-AUDIT.md) · [Blackboard traces](COMPARISON.md) |
| Repeated or out-of-order delivery changes the wrong obligation | Both recorded two-matter sequences passed five stages each when replayed in fresh local MCP boards. The repeated and older notices triggered zero writes in both sequences. | [Two-matter replay](COMPARISON.md#5-two-matters-on-one-board) |
| An input is malformed, unavailable or over the reader limit | Local Chromium covered invalid and oversized files, cancellation, timeout recovery, rotation and strike/underline discrimination. The public suite checked wrong-file digest rejection, a scanned page, unsupported prose and mobile grading. | [Browser tests](../apps/web/probe/e2e/) |
| Browser grading exposes a selected PDF or private answer in a receipt | The live Ministry/RSHA test intercepted requests during local inspection and found zero outside its bundled-asset allowlist. Receipt tests at 375 and 1320 pixels checked that only allowed result fields survived. | [Privacy assertions](../apps/web/probe/e2e/workflow.spec.ts) |

| Gate | Actual result |
| --- | --- |
| Python evaluator, transport and supporting fixtures | 100 passed. Ruff and strict mypy passed. |
| TypeScript and Node tests | Production build succeeded. 19 Node tests passed. |
| Local Chromium | 22 probe checks and 6 task workspace checks passed. |
| Public Chromium | 18 checks passed, including both new issuer cases. |
| Evidence replays | Hosted answer regrade, local Blackboard replay and Python issuer audit reproduced the documented outcomes. |

These are test-suite counts and case-specific outcomes. They describe different boundaries and have no shared accuracy denominator. The external ledger remains empty. An independently exported downstream task list and reviewer-labelled holdout remain open. [Trial ledger](TRIALS.md) · [Independent capture protocol](EVALUATION.md)

## Reproduce the two new cases

Use Node.js 24, npm and Python 3.12. From the repository root, download the two issuer PDFs under `.local/evidence-pdfs/` as `nagapattinam.pdf` and `aic-barc.pdf`. The test checks both complete SHA-256 digests before opening the files.

```sh
npm --prefix apps/web ci
npm --prefix apps/web exec -- playwright install chromium
MARKFLIP_LIVE_URL="https://parthkharat20.github.io/IRYS---MarkUp/" \
  MARKFLIP_EVIDENCE_PDFS="$PWD/.local/evidence-pdfs" \
  npm --prefix apps/web run probe:live -- public-evidence
```

The browser writes screenshots and original JSON trace downloads to `apps/web/test-results/`. To run locally, build with `npm --prefix apps/web run probe:build`, set the same PDF directory and run `npm --prefix apps/web run probe:browser -- public-evidence`.

To include the earlier issuer coverage, also set `MARKFLIP_TENDER_PDFS` to the four files from the [tender audit](TENDER-AUDIT.md#reproduce-the-real-pdf-results), `MARKFLIP_PUBLIC_PDFS` to the Ministry `notice.pdf`, `addendum.pdf` and `rsha.pdf` from the [input packet guide](COMPARISON.md#rebuild-the-input-packets), and `MARKFLIP_FILING_PDFS` to the two FCC PDFs named `1.pdf` and `2.pdf` in the [filing reproduction](COMPARISON.md#4-separate-us-filing-control). Compile with `npm --prefix apps/web run probe:compile` first, then run the public command without the final `-- public-evidence` filter.
