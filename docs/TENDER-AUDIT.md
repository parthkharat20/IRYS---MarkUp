# Tender amendment audit

MarkFlip checks whether dates in a reviewed tender amendment agree with both a document pipeline’s output and the bid team's working task list. A bid coordinator can see which deadline still needs attention, open its source and send the audit report to the task owner. [Try the 90-second tender demo](https://markflip.suregiraffe512.chatgpt.site/#tender-audit).

The [current lead demo](COMPARISON.md) checks recorded agent memory. This supplementary demo checks simulated task snapshots. The browser now previews pages 1–20 of longer documents including the 31-page notice below. Its Python extraction result remains unscored.

## Judge walkthrough

| Time | Show | Say |
|---|---|---|
| 0:00–0:20 | Open the tender demo and the BARC issuer PDF. Find row 2 in the table on page 1. | “This is a real corrigendum. The physical bid security moves to 27 February at 14:00. Online submission and technical opening have different deadlines.” |
| 0:20–0:45 | Show the original snapshot. Three dates are correct in the extraction. Point to the two dates in the physical deposit row. | “The extraction got the answer right. The simulated task list still has 20 February. MarkFlip checks the date the team is working from.” |
| 0:45–1:00 | Choose **Corrected snapshot**. Download the new audit report. | “The same PDF and extraction now match three out of three tasks. Only the physical-deposit entry changed in this replay.” |
| 1:00–1:20 | Open the PDF inspector and use the fictional reviewed test. Select **Plain text**, then **Preserve marks**. | “There is also an upstream failure. The old date survives plain-text conversion as ordinary text. The same reviewed test passes when the cancellation survives.” |
| 1:20–1:30 | Open the reproduction guide. | “You can rerun the checks on the issuer files, including a merged cell that requires review and a 31-page document with an ambiguous clock.” |

## Results from new sources

The four files were new to the repository’s development suite. The same operator selected the sources, visually transcribed the key and ran the tests. No independent labelling, customer use, vendor evaluation or live task changes occurred. Extraction ran on the pinned issuer bytes with only the page, row label, column and task ID. The simulation uses separate register CSVs. Dates are historical and used for this replay only.

| Issuer and layout | Observed result |
|---|---|
| [BARC, Corrigendum 3, p. 1](https://www.barc.gov.in/tenders/tender396c.pdf#page=1), separate prior and revised dates | 3/3 extraction answers correct. 2/3 tasks matched with the stale simulated register. 3/3 matched with the corrected register. Bid submission and technical opening already matched. |
| [Brihanmumbai Municipal Corporation, Corrigendum II, p. 1](https://mcgm.gov.in/irj/go/km/docs/documents/Tenders/HE/HE_8000102640_Corri_8000101362_311225.pdf#page=1), dotted dates and clocks | 4/4 extraction answers and simulated tasks matched. Two dates crossed the year boundary. |
| [West Bengal Directorate of Industrial Training, p. 1](https://tetsd.wb.gov.in/tetsd/uploads/1540814564.pdf#page=1), row-level clocks and a merged “No Change” cell | 3/4 extraction answers and simulated tasks matched. The unchanged query cutoff was visible to a human and the merged row could not be mapped automatically. The tool reported `ANSWER_REVIEW` and the simulated register stayed unchanged. |
| [IIT (ISM) Dhanbad notice, p. 1](https://indianembassy-moscow.gov.in/pdf/ESE-INS-078-22-23_corrigendumsd.pdf#page=1), struck dates, 31 pages | The [captured cell](../benchmarks/tender-audit/embassy-observation.json) reads `14.02.2023 ~~30.01.2023~~ at 1:00 P.M.`. The earlier 20-page limit blocked the first run. The new run found one row and preserved the strike. REVIEW because the clock may belong to the cancelled date. No reviewed timestamp or task score. |

Ten of the 11 fields with reviewed timestamps matched the operator’s extraction key, with one explicit review. The BARC snapshot comparison reuses the same three extractions. The historical Ministry strike-through test remains a separate [development control](PROBE-RESULTS.md). The West Bengal notice also changes an HR evidence requirement, outside the date audit’s current scope.

A fifth candidate, the Ministry of Rural Development’s EOI, returned HTTP 404 from the issuer and was excluded before capture. BARC’s indexed preview showed an older revision than the downloaded PDF. The replay deliberately scores Corrigendum 3 and rejects changed bytes.

## Reproduce the real PDF results

Python 3.12 and uv are sufficient for the task replay. From the repository root, install the locked field dependencies. Download the PDFs using the issuer links above and name them `barc.pdf`, `bmc.pdf`, `wb.pdf` and `embassy.pdf` in `.local/tender-pdfs/`. The [manifest](../benchmarks/tender-audit/sources.json) records the exact hashes and selectors. If an issuer has replaced a file, record that as a source change and review a new case revision before scoring it.

```sh
uv sync --locked --group field --python 3.12
.venv/bin/python examples/reproduce_tender_audit.py .local/tender-pdfs .local/tender-audit-run
```

Use a new directory for each run. The reproducer validates document hashes before extracting dates, then runs the same evaluator used by the CLI. It checks each task finding and exit code. It folds whitespace in whole row labels, preserves supported strike marks and saves individual observations, fresh answers and JSON reports to the run directory. `barc-register.json` and `barc-register-reviewed.json` match the judge demo’s downloadable reports. The source PDFs stay with their issuers.

For a signed-out browser rerun against the public app, install the [locked browser dependencies](PROBE.md#verification-and-limits), then run

```sh
MARKFLIP_LIVE_URL="https://markflip.suregiraffe512.chatgpt.site/" \
  MARKFLIP_TENDER_PDFS="$PWD/.local/tender-pdfs" npm --prefix apps/web run probe:live
```

## Pilot with a bid team

The first user is the bid coordinator at an Indian contractor or bid consultancy with several active tenders and a shared spreadsheet or task tracker. CPPP publishes amendments, and services such as TenderTiger and TenderHelp ship alerts. MarkFlip fits after that alert, when the coordinator needs to confirm that the amendment reached each working deadline. [CPPP ePublishing FAQ](https://eprocure.gov.in/epublish/app?component=%24DirectLink&page=FAQFrontEnd&service=direct&sp=Sm9bEVFI0eMA5SMNQmx9jrw%3D%3D) · [TenderTiger](https://www.tendertiger.co.in/) · [TenderHelp](https://www.tenderhelp.co/faq/bidm)

| Stage | What the team does |
|---|---|
| Confirm the revision | Identify the tender ID and applicable amendment. Keep the source page and record a hash. Route scans, conflicting amendments and unavailable documents to a reviewer. |
| Review obligations | Identify each task by stable ID. Confirm the active previous and revised deadline. Check physical obligations, separate bid openings, time of day and any “No Change” scope. Send non-date obligations to the appropriate owner. |
| Compare working state | Supply the reviewed key, candidate extraction, and a separately exported task CSV through the [replay contract](../contracts/README.md). Review findings and share only the information the owner needs. |
| Resolve and re-export | The task owner edits their tracker under the team’s own approval process. Export it again and rerun the same case. Check that changed tasks match and unaffected tasks stay fixed. |

Today a pilot can use public notices with the browser inspector and normalize a tracker export to the existing CSV contract for local review. This workflow requires an operator to map tasks and confirm dates. Portal monitoring, multi-amendment precedence, OCR, task connectors and automatic writes are outside the current release. Use a disposable tracker before a live rollout. Compare manual and assisted time on the same cases and log form coverage, review rate, stale tasks detected, false alerts and how many coordinators return for a second amendment. The [independent capture protocol](EVALUATION.md) defines the evidence to collect.
