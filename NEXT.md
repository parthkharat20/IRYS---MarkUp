# Current handoff

## Current release · 22 December 2026 · Revision evidence

- **GitHub is private at the time of verification.** Signed-out access returned 404. The [standalone download](https://markflip.suregiraffe512.chatgpt.site/markflip-replay.zip) includes the evaluation code, licence, 42 fictional PDFs and recorded outputs without Git history. Extracted into a clean folder, `make blackboard` reproduced all seven MCP operations. The public repository requirement remains open until visibility is confirmed.
- [Blind challenge](https://markflip.suregiraffe512.chatgpt.site/#challenge), [agent replay and file checker](https://markflip.suregiraffe512.chatgpt.site/#evidence), [walkthrough](docs/walkthrough.mp4) and [methods and raw results](docs/COMPARISON.md). Start with the blind test and replay. BARC and ESIC are simulated register examples.
- Six isolated GPT-6.2-sol sessions. The text reader reviewed every fictional file. The page reader passed 30/30 pairs. Both passed the Ministry case and the separate US filing control. Only page images resolved the roads scan. The two pdfmux manifests and separate field results are public.
- The local Irys Blackboard MCP agent succeeded fresh, sequentially and on repeated delivery. Three entries stayed active. A deliberately faulty append client produced six and then nine. The checker failed both controls. No hosted provider failure is claimed.
- A clean Node 24 checkout ran `make blackboard` with locked packages and matched all recorded operations. The browser can inspect the first 20 pages of documents up to 200 pages. The 31-page tender and 44-page FCC proposal both rendered. The Python adapter’s document limit is unchanged.
- Release checks passed 90 Python tests, Ruff, strict mypy, nine Node tests and 14 local Chromium tests. The repository foundation check passed separately. Eight issuer PDFs were exercised in the browser, with different checks per document.
- [Public release](https://markflip.suregiraffe512.chatgpt.site/#evidence) verified signed out. First run 9/10, one timeout before the PDF file input appeared. That test passed alone, then all 10 passed together on the same deployment. Cause of the first timeout is unknown. The [public recording](https://markflip.suregiraffe512.chatgpt.site/walkthrough.mp4) returned HTTP 200 with 68.08 seconds of video. It shows the replay in Chromium with captions.
- Hosted Workbench redirected to sign-in. No hosted fresh or in-place attempt reached ingestion. MF-02 still needs an independent operator, an unseen reviewed pair and a separate task export. Public evidence of external use, repeat trials and real regressions caught remains zero. See the [trial form](.github/ISSUE_TEMPLATE/trial.md) and [submission gates](docs/SUBMISSION.md).

## Earlier releases

## Hackathon submission package · Tender amendment audit

- [Judge demo](https://markflip.suregiraffe512.chatgpt.site/#tender-audit) and [90-second walkthrough, results and pilot workflow](docs/TENDER-AUDIT.md). The demo uses real BARC extraction and two explicitly simulated task snapshots. One task is stale in the first snapshot. Only that task changes in the second.
- Newly tested three issuers with 11 selected task fields. Ten extracted dates matched the visual key and one merged-cell case requested review. A fourth issuer PDF reached the 20-page limit and produced no score. An additional issuer link returned 404 before capture. These were single-operator tests.
- Six signed-out Chromium workflows passed on the public release, including the judge demo, report download, three fresh issuer PDFs and the page-limit rejection. Two local runs produced byte-identical BARC demo reports. The local Chromium suite passed ten tests including the four-document run.
- The replay can be run against separate, read-only snapshots. Independent labelling, a consented customer run, video publication and the signed-in submission remain open.

**[Open public MarkFlip](https://markflip.suregiraffe512.chatgpt.site/)** in a browser without signing in or installing anything. Follow the [two-minute demo](docs/PROBE-DEMO.md) or [developer guide](docs/PROBE.md). For a local copy run `make probe` and open [the loopback inspector](http://127.0.0.1:4178/).

## Public deployment · 22 December 2026

The inspector is live as a static Sites deployment. Five signed-out Chromium workflows passed against the public URL, including the two [real documents](docs/PROBE-RESULTS.md). Six fresh Ministry results matched their observation digests and the scanned highways page required review. No unexpected HTTP requests were observed during the document checks. The Python capture adapter, CLI and task replay remain local tools. The GitHub build checks releases separately from publication.

## Field tests · 22 December 2026

- T1–T8 are implemented locally. The inspector shows source and extracted text, supports manual field review, saves a versioned assertion and compares separately captured evidence. The Node CLI, local SDK and browser share the same decision function. The optional Python adapter supports ordinary table extraction and a vector strike heuristic.
- The first negative test failed with `PRESERVED` instead of `OLD_UNMARKED` before the rule was implemented. It now passes. The [two public controls](docs/PROBE-RESULTS.md) produced two revised Ministry fields failing then passing with strike preservation. An unchanged field passed twice. Rajasthan highways page 4 had no extractable text and required review.
- The locked clean checkout passed `make probe-check`. Local checks passed 88 Python tests including four capture tests, Ruff, strict mypy, six Node test groups, eight inspector Chromium tests plus one opt-in public-PDF Chromium test, and six original task browser tests. The foundation check is separate.
- T9 remains open for blind evaluation, third-party trials and repeat usage. T10 includes a walkthrough, README, release checks and an upstream reproduction draft. No user adoption, hosted provider run, external publication of a video or hackathon submission is claimed.

## Original task workspace

Run `make app` and open [task replay](http://127.0.0.1:8765). Use `make serve` for a previously built checkout. See the [task walkthrough](docs/DEMO.md).

## Observed simulated results

| Replay | Correct answers | Fully correct | CLI exit |
|---|---:|---:|---:|
| ESIC amendment | 3/3 | 2/3 | 1 |
| ESIC with the corrected simulated register | 3/3 | 3/3 | 0 |
| MHI extension | 3/3 | 3/3 | 0 |

The physical deposit is ESIC's only finding. The corrected snapshot changes only its active time. The bundled result matches a fresh replay against the same key and answers. The browser file form gives the same ESIC report as the CLI. The report import, filters, evidence dialog, comparison and JSON export also work in the standalone HTML viewer.

## Verification

- Foundation check passed separately. The Python suite passed **84 tests** with the local app dependency group, including HTTP transport checks. Ruff, strict mypy and the locked builds passed.
- The production browser bundle passed **six Chromium tests** covering keyboard focus, import/export, matching case comparisons, local file replay, 375-pixel layout and opening the HTML file with its network blocked, and keeping file replay off on a hosted copy. The 1280-pixel desktop layout was also visually reviewed.
- The SDK wheel installed in a clean Python 3.12.13 environment outside the checkout. Its CLI and SDK example both exited 1 for stale ESIC and 0 for the corrected ESIC register. CI runs these gates and builds the standalone viewer.

## Evidence and submission gates

**MF-02 is blocked before independent task capture.** No consented workflow owner, disposable destination with a separately readable register, or independently reviewed unseen source pair is available to this evaluation. Zero independent runs, exports or scored tasks. Fresh, sequential and repeated delivery have only been measured on local memory. Resume using the [capture protocol](docs/EVALUATION.md) and the [run log](benchmarks/run-log.template.csv).

**MF-05 demonstrates a simulated before/after replay.** The app reads a second register snapshot and never writes a task. A real correction or repeat-delivery claim still requires the separate sandbox capture.

**MF-06 is ready for an external trial and owner submission.** The repository, local app, downloadable viewer and [demo script](docs/DEMO.md) are ready. External trial feedback, public video and the signed-in hackathon entry are still open. Follow the [submission checklist](docs/SUBMISSION.md).
