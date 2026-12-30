# MarkFlip evidence audit

**Basis** · [Public revision 10257bd](https://github.com/parthkharat20/IRYS---MarkUp/tree/10257bd3a19fc5fbc94446d008136317b7270754). This is a review of saved observations and local checks. A successful replay verifies the arithmetic on the inputs supplied. It cannot authenticate the original session or predict a fresh answer.

## Findings against the initial review

| Finding | Verdict | What the evidence supports |
|---|---|---|
| 1. One hosted case and one operator | **Confirmed in scope** | One tender, two [suite IDs](../benchmarks/hosted-suite/cases.json). The [scoreboard](../benchmarks/hosted-suite/scoreboard.json) attributes every hosted row to owner transcription. Individual operator identity is UNVERIFIED. |
| 2. Only Quick, no other assistants | **Wrong** | [Four matched URL replies](HOSTED-IRYS.md#matched-fresh-issuer-url-runs) passed. A matched PDF run in Thorough inside a Matter is NOT RUN. One earlier Thorough attempt stopped before send. The fresh Quick suite record explicitly says local hashes were unchecked. |
| 3. Losing strikethrough caused the wrong date | **Unclear** | [Extraction](../benchmarks/comparison/fields.json) lost cancellation marks in plain text. Quick gave the adjacent *new opening* date, not the struck October bid date. The hosted input representation is unknown. Row confusion, lost formatting and other explanations remain hypotheses. |
| 4. Independent trials and labels missing | **Confirmed** | [Ledger](../benchmarks/trials/ledger.json) has zero accepted receipts. [Holdout](../benchmarks/holdout/README.md) has instructions and a blank key. No independent downstream export is documented. Absence of receipts cannot establish zero visitors. |
| 5. No prior art | **Wrong in part** | [Strategy](strategy/PRODUCT_BET.md) already cites a strike detector and document ingestion work. The revised [related work](strategy/PRODUCT_BET.md) covers document versions and stale evidence. The identity of “Inkflip” as relevant prior art is UNVERIFIED. The [same-name browser project](https://github.com/RoderickQiu/inkflip) describes dark-mode images. TIDE here means the [evolving document benchmark](https://arxiv.org/abs/2608.08512). |
| 6. Too many ways in | **Unclear** | The [installation guide](INSTALL.md) and [development guide](DEVELOPMENT.md) cover the available entry points. The primary action now opens the answer replay. There is no abandonment or user-research evidence to justify removing any surface. |
| 7. Brand, fractions and screenshot | **Confirmed in part** | MarkFlip is the product, IRYS---MarkUp the existing repository slug. Each Quick fraction grades three fields in one answer. [Replay screenshot](../assets/readme/hosted-result.png) shows an earlier interface. [Answer crop](../assets/readme/irys-answer.jpg) is consistent with the amendment and repeat. Its exact turn is UNVERIFIED from the crop alone. |

## README number check

These counts describe the README at the time of the audit. Current scores live in the [matched PDF report](../benchmarks/matched-pdf/README.md) and the [Workbench report](HOSTED-IRYS.md).

| Number or claim in the reviewed README | Check and source |
|---|---|
| 10 vs 11 November 2026, 16:00 vs 16:30 IST, page 1 rows 5 and 6 | [Task key](../benchmarks/public/mhi/key.csv), [bid field](../benchmarks/field/mhi-bid.json), [opening field](../benchmarks/field/mhi-opening.json), [source references](PROBE-RESULTS.md#public-pdfs). The date comes from the amended row and the clock from the notice. The internal check is seven calendar days before submission. The reply retained the original submission clock. The seven-day check comes from a [fictional team rule](../benchmarks/SOURCES.md#ministry-of-heavy-industries--2026_dfin_910329_1). |
| Five Quick answers across three PDF chats | [Sequence](../benchmarks/comparison/hosted-sequence-mhi.json) 3/3, 0/3, 0/3. [Fresh pair](../benchmarks/comparison/hosted-attachments-mhi.json) 0/3. [Fresh suite pair](../benchmarks/comparison/hosted-same-prompt-quick.json) 0/3. The last uses a JSON prompt. The earlier prompt requested citations. These are four failed replies after amendment, with two in the same chat. |
| Four fresh URL replies, 3/3 fields each | [Thorough](../benchmarks/comparison/hosted-url-irys-thorough.json), [ChatGPT](../benchmarks/comparison/hosted-url-chatgpt.json), [Claude](../benchmarks/comparison/hosted-url-claude.json), [Gemini](../benchmarks/comparison/hosted-url-gemini.json). All four prompt strings match including URL order. Gemini displayed Neon then Helium High. Served bytes are UNVERIFIED. The four older Quick URL passes are [documented separately](HOSTED-IRYS.md#public-url-diagnostic) with different wording, outside these nine grades. |
| Eight cases, nine PDFs | Counted eight IDs, ten source references and nine unique hashes in [cases.json](../benchmarks/hosted-suite/cases.json). The original MHI notice appears twice. The [log](../benchmarks/hosted-suite/run-log.template.json) is a template. |
| 18 public checks and 10 inspected PDFs | [Historical report](TEST-EVIDENCE.md#coverage-and-results) only. The [live configuration](../apps/web/probe/live.config.ts) and optional file groups allow checks to vary. No complete, committed raw run log. Historical execution totals UNVERIFIED from raw artifacts. The README now links the report without asserting those totals. |
| Nagapattinam p. 2 and AIC BARC p. 3, 9 to 16 September | [Pinned sources](../benchmarks/browser-evidence/sources.json), [scan screenshot](../assets/readme/nagapattinam-review.png), [prose](../benchmarks/browser-evidence/aic-barc-prose.json), [stale](../benchmarks/browser-evidence/aic-barc-stale.json), [revised](../benchmarks/browser-evidence/aic-barc-revised.json). Rechecked locally with both saved PDFs. The scan has no score. The three manual previews returned REVIEW, FAIL and PASS respectively. |
| 10/11 timestamps and a separate 31-page clock case | Regraded the operator’s locally retained answer CSVs against the [task fixtures](../benchmarks/tender-audit/). BARC 3/3, BMC 4/4, West Bengal 3/4. Only BARC has a committed scored register report among those three. Rebuilding the other two needs the issuer files. [Reproduction procedure](TENDER-AUDIT.md#reproduce-the-real-pdf-results). The separate [clock extraction](../benchmarks/tender-audit/embassy-observation.json) has no task score. Page count is an [optional browser assertion](../apps/web/probe/e2e/workflow.spec.ts), UNVERIFIED in this rerun. |
| Two revised fields and one fixed field | [Six observations](../benchmarks/comparison/fields.json) show FAIL then PASS for each revision and PASS twice for the fixed field. The [Rajasthan scan](PROBE-RESULTS.md#public-pdfs) is a separate browser review. |
| Three correct answers, six then nine active entries | [Answers](../benchmarks/comparison/sequence.json), [recorded board](../benchmarks/comparison/sequence-events.json), [deliberate append](../benchmarks/comparison/control-events.json). Recorded board passes with three active after update and repeat. The scripted fault fails both stages. |
| Two matters, two models, five stages each, four active at end | [Plan](../benchmarks/comparison/stream-plan.json), [Sol](../benchmarks/comparison/stream-sol-events.json), [Terra](../benchmarks/comparison/stream-terra-events.json). Both replayed successfully. [Method](COMPARISON.md#5-two-matters-on-one-board) records retrospective answers with per-stage disk reads. |
| Simulated ESIC 3/3 answers and 2/3 tasks, MHI 3/3 | Replayed [ESIC](../contracts/examples/esic-stale.json) and [MHI](../contracts/examples/mhi-clean.json). Exits 1 and 0 respectively. Invalid input and internal error codes 2 and 3 are defined in [cli.py](../packages/core/src/markflip/cli.py). |
| 92-second video and Challenge 02 | The private local cut measured 91.50 seconds. Public upload identity UNVERIFIED here. [Submission](SUBMISSION.md) records the entrant’s confirmation. Neither an official score nor weights are independently established. |
| 8 MiB, 200 pages, preview 1–20, tools and ports | [Reader](../apps/web/probe/browser/reader.ts), [Python and wheel version](../pyproject.toml), [Node 24](../.nvmrc), [web scripts](../apps/web/package.json) for port 4178, [local API](../apps/api/serve.py) for 8765. SHA-256 describes the digest algorithm. These are configuration values. |

## What remains unknown

- **Does Thorough fail in a Matter or do other assistants fail on the same files?** NOT RUN under those conditions. A URL pass cannot answer either question.
- **What about the other seven IDs?** MHI original passed in the original stage. BARC, BMC, West Bengal, Rajasthan, FCC and IIT Dhanbad have no hosted grades. Development extraction or reader checks for them belong to different experiments. See the [blank matrix](HOSTED-COMPARISON-PLAN.md#new-matched-pdf-study).
- **Who checked the keys?** The [public case notes](../benchmarks/SOURCES.md), [tender audit](TENDER-AUDIT.md) and [comparison methods](COMPARISON.md) describe operator review. A second reviewer for each label is UNVERIFIED. Pin a new unseen set with the [holdout procedure](../benchmarks/holdout/README.md).
- **Why use MarkFlip alongside a strike detector?** A detector can identify deleted text. Testing whether a conversion preserves that deletion, whether the reply reports the current value and whether a separate store retains an obsolete task requires different observations. The last check remains local or simulated here.

## Engineering follow-up

The table describes the risks at the audited revision. The following changes address them without editing archived inputs.

- [Replay and receipt validation](https://github.com/parthkharat20/IRYS---MarkUp/commit/77f1d550ddbb1cdf901f26e2436c05775aafc76d) rejects duplicate tasks, out-of-order stages and contradictory field receipts. [Regression tests](../tests/test_hosted_replay.py) exercise the script in the extracted ZIP.
- [Scoreboard and grader](https://github.com/parthkharat20/IRYS---MarkUp/commit/cd043c96ad76358de3507b0fa97960d4d9320d3d) separate input type from provenance, show the capture context and withhold expected review counts until grading. [Artifact checks](../apps/web/probe/tests/scoreboard.test.mjs) compare saved rows, verbatim replies, case keys and prompt/source order.
- [Deployment checks](https://github.com/parthkharat20/IRYS---MarkUp/commit/4b09e232f75293a2253a4a4e49f1b37bca62db4b) verify the built ZIP and gate publication on foundation, Python and browser jobs. Default CI uses controlled fixtures. Public issuer tests still require their pinned inputs.
- [Operator packet](HOSTED-PROMPTS.md) provides source and prompt digests and a private companion log for mode changes and Matter context. Share only that sheet with operators. The full replay archive contains answer keys.


| Priority | Risk at 10257bd | Recommended check |
|---|---|---|
| High | [Saved replay](../scripts/score_hosted.py) converts answer rows to a dictionary before checking IDs. Duplicate IDs can collapse silently. Sequence key selection depends on list position. The script prints FAIL but returns success on ordinary mismatches by design. | Reject duplicate IDs before conversion. Validate stage names and order. Assert the expected historical outcomes in CI while keeping the report command separate from the grade exit code. |
| High | [Scoreboard](../apps/web/probe/browser/Scoreboard.tsx) assigns every owner non-URL row to Quick. Any URL row enters the fresh group. Fixed notes and counts will drift. A future verified URL could also enter the local group. | Use explicit provider, mode, medium and context. Test a second provider upload and a verified URL. Assert each row appears exactly once. Current scores agree. |
| High | [Scoreboard test](../apps/web/probe/tests/trial.test.mjs) checks fractions, permits a subset of rows and does not verify provider, prompt, source or unique row identity. [Replay UI](../apps/web/probe/browser/Hosted.tsx), [suite](../benchmarks/hosted-suite/keys.json) and Python use different copies of the MHI key. | Assert cross-key equality, exact capture coverage, tool attribution, source order and verbatim normalization for all available replies. All five available verbatim strings agreed in this audit. |
| Medium | [Trial validation](../scripts/ingest_trial.py) checks field counts individually. A field receipt can report PASS with one review. An issue with both API and browser URLs uses the API URL first and fails the browser URL check. | Require mutually consistent field status and review count. Test the documented CLI shape and a REST export with both URLs, retaining origin and repository checks. |
| Medium | [CI](../.github/workflows/foundation.yml) tests synthetic controls by default. Optional [issuer checks](../apps/web/probe/e2e/workflow.spec.ts) need file directories. [Pages](../.github/workflows/pages.yml) can publish separately from the tests and omits some replay ZIP inputs such as `scripts/score_hosted.py` from its paths. | Verify the extracted ZIP against saved grades, trigger on packaged inputs and require green checks before publication. Include a per-test report and digest manifest for consented public runs. |
| Medium | [Grader](../apps/web/probe/browser/SuiteGrader.tsx) shows how many fields expect review before the operator sends the prompt. [Log template](../benchmarks/hosted-suite/run-log.template.json) lacks separate fields for Matter context, prompt hash and start/end modes. | Use an answer-free operator packet and companion log. Never call the public grader blind. |

## Naming and wording register

| Location | Use consistently |
|---|---|
| Repository slug, imports and README | **MarkFlip** for the product, **IRYS---MarkUp** only for existing repository paths. Keep stable URLs. Use **IRYS Prove & Build** for the event and **Irys Workbench** for the hosted tool. |
| [Product brief](PRODUCT.md), [pitch](SUBMISSION.md) | Bid coordinator reviews the deadline. Automation engineer runs regression tests. Describe intended users without implying adoption. Use Product Sense, Engineering and Go-to-Market. Weights UNVERIFIED. |
| [Scoreboard](../benchmarks/hosted-suite/scoreboard.json), [trial options](../benchmarks/trials/options.json) | Display **Irys Thorough** when observed. Keep **Deep/Research** as the existing category. A selector screenshot proves availability only. Distinguish hosted Matter, standalone chat and local Blackboard. |
| [Hosted replay](../apps/web/probe/browser/Hosted.tsx), [historical guide](HOSTED-DEMO.md), [suite](../benchmarks/hosted-suite/README.md) | Historical citation prompt vs suite JSON prompt. Label each fresh pair by prompt. The replay download covers the original fresh pair and sequence only. The scoreboard includes the newer pair and URLs. Repeat question, file redelivery and in-place replacement are separate operations. |
| [MHI fields](../benchmarks/public/mhi/key.csv), [PDF results](PROBE-RESULTS.md) | Say **bid submission**, **technical opening**, **internal check**. Explain that internal review is a derived team rule. Use **0 of 3 fields in one reply**. “Bid closed” implies actual closure, so use “bid was due”. |
| [Task key](../benchmarks/tender-audit/wb/key.csv), [hosted key](../benchmarks/hosted-suite/keys.json) | West Bengal’s task fixture has a human-read unchanged cutoff. The hosted key expects REVIEW for the merged row. The given prompt alone does not settle that interpretation. Request independent adjudication before generalizing. Preserve both keys. IIT Dhanbad is `embassy` in the manifest. Its task observation is unscored while its hosted key expects REVIEW. |
| [Suite](../benchmarks/hosted-suite/cases.json), [browser evidence](TEST-EVIDENCE.md) | Distinguish BARC Corrigendum 3 from AIC BARC compliance. Use Rajasthan roads for RSHA. FCC is the US Federal Register pair. “Eight cases” includes two MHI stages. |
| [Trial counter](../apps/web/probe/browser/Trial.tsx), [ledger](TRIALS.md) | Say **accepted community reports**. Maintainer review of a consented receipt is distinct from independent reproduction or unique users. Use NOT RUN for new attempts, UNVERIFIED for missing proof and BLOCKED for access failures. |
| [Handoff](../NEXT.md), [roadmap](ROADMAP.md), [comparison](COMPARISON.md), [archive](HOSTED-VIDEO.md) | Date historical status statements. GitHub Pages is primary, ChatGPT Sites is the original deployment. The 92-second YouTube cut is the submission link. The 83-, 68- and 50-second cuts are archives. The 90-second judge script is a timing guide. The dashboard capture and older replay screens do not prove another test. |

## Follow-up verification on 29 December

The [browser report](verification/2026-12-29.json) is a privacy-filtered extract of two Playwright JSON reports. It retains test names, outcomes, elapsed milliseconds, targets, input hashes and original report digests. Private paths and environment details are omitted. Both runs used the tender, filing and browser-evidence file groups. The Rajasthan issuer timed out, so neither run set `MARKFLIP_PUBLIC_PDFS`. No real assistant or outside tester was involved.

For reproduction, use the [issuer setup](TEST-EVIDENCE.md#reproduce-the-two-new-cases), set the three directories below and build with Node 24. These example paths refer to the local files you supply. Run from the repository root.

```sh
npm --prefix apps/web ci
npm --prefix apps/web exec -- playwright install chromium
npm --prefix apps/web run probe:build
export MARKFLIP_TENDER_PDFS="$PWD/.local/tender-pdfs"
export MARKFLIP_FILING_PDFS="$PWD/.local/filing-pdfs"
export MARKFLIP_EVIDENCE_PDFS="$PWD/.local/evidence-pdfs"
unset MARKFLIP_PUBLIC_PDFS
npm --prefix apps/web run probe:browser
MARKFLIP_LIVE_URL="https://parthkharat20.github.io/IRYS---MarkUp/" npm --prefix apps/web run probe:live
```

The [tender audit](TENDER-AUDIT.md#reproduce-the-real-pdf-results) was also repeated from the four hash-matched issuer PDFs. BARC, BMC and West Bengal yielded 3, 4 and 3 matching timestamps respectively. The merged cutoff required review and the IIT clock stayed unscored. Separately, the unpacked Chrome extension rendered both hash-verified Ministry PDFs. Plain bid extraction failed with OLD_UNMARKED and the strike-preserving observation passed with PRESERVED.

## Original audit checks at 10257bd

On the clean revision, the foundation check passed separately. Python 3.12 passed 102 tests plus Ruff and mypy. Node 24 passed 21 tests and the probe production build. Local Chromium passed 20 checks with the AIC BARC and Nagapattinam file directory enabled. Node 22.16 initially rejected a TypeScript import. The project specifies Node 24. These counts describe this local audit only.

`python3 scripts/score_hosted.py` reproduced all nine grades. `make evidence` reproduced both passes and expected control failures. The synthetic text reader passed zero complete pairs, while the rendered-page reader passed all 30 pairs. Both readers passed the separate FCC control. No live provider calls, hosted task writes, outside trials, submission edits or posts were performed.
