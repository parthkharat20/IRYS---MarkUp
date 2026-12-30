# Hosted Irys evaluation

On 23 December 2026 the signed-in [Hack2skill Resources page](https://hack2skill.com/event/irys_hackathon/dashboard/resources) instructed participants to sign up with their registration email and said participant access lasts seven days from signup. After the owner activated the trial, the dashboard showed seven days remaining and Workbench ran in Quick mode.

## Matched PDF runs

[ChatGPT, Claude and Gemini later ran these six cases using the same ordered attachments and prompts](../benchmarks/matched-pdf/README.md).

On 29 December 2026 we used Chrome automation in one owner trial to send 12 first messages in 12 separate private Matters. Each pair used identical ordered PDFs and the same [case prompt](HOSTED-PROMPTS.md). We supplied no answers or keys. All 12 sent messages produced gradeable replies, with no resends or observed mode changes. Two planned Rajasthan slots were blocked before sending because the [issuer PDF](https://diprfile.rajasthan.gov.in/nitRelease/4979/2026/131-Corrigendum.pdf) timed out and we could not verify another copy against the manifest.

**Seven replies passed every field** against the frozen key. The other five include four [disputed grades](#label-review). One field mismatch fails the whole reply. A score of 0/3 represents a single reply. This study is separate from the earlier attachment and URL tests.

| Matter | Input | Mode | Field matches | Evidence |
|---|---|---|---|---|
| MF29-A | Ministry notice then addendum, together | Quick | **0/3 FAIL** | [Screenshot](../benchmarks/comparison/hosted-matter-mhi-amended-quick.jpg) · [Reply](../benchmarks/comparison/hosted-matter-mhi-amended-quick.json) |
| MF29-B | Same Ministry pair | Thorough | **3/3 PASS** | [Screenshot](../benchmarks/comparison/hosted-matter-mhi-amended-thorough.jpg) · [Reply](../benchmarks/comparison/hosted-matter-mhi-amended-thorough.json) |
| MF29-C | BARC corrigendum | Quick | **3/3 PASS** | [Screenshot](../benchmarks/comparison/hosted-matter-barc-quick.jpg) · [Reply](../benchmarks/comparison/hosted-matter-barc-quick.json) |
| MF29-D | Same BARC corrigendum | Thorough | **3/3 PASS** | [Screenshot](../benchmarks/comparison/hosted-matter-barc-thorough.jpg) · [Reply](../benchmarks/comparison/hosted-matter-barc-thorough.json) |
| MF29-E | BMC Mumbai | Quick | **4/4 PASS** | [Screenshot](../benchmarks/comparison/hosted-matter-bmc-quick.jpg) · [Reply](../benchmarks/comparison/hosted-matter-bmc-quick.json) |
| MF29-F | BMC Mumbai | Thorough | **4/4 PASS** | [Screenshot](../benchmarks/comparison/hosted-matter-bmc-thorough.jpg) · [Reply](../benchmarks/comparison/hosted-matter-bmc-thorough.json) |
| MF29-G | West Bengal † | Quick | **3/4 FAIL** | [Screenshot](../benchmarks/comparison/hosted-matter-wb-quick.jpg) · [Reply](../benchmarks/comparison/hosted-matter-wb-quick.json) |
| MF29-H | West Bengal † | Thorough | **3/4 FAIL** | [Screenshot](../benchmarks/comparison/hosted-matter-wb-thorough.jpg) · [Reply](../benchmarks/comparison/hosted-matter-wb-thorough.json) |
| MF29-I | FCC | Quick | **6/6 PASS** | [Screenshot](../benchmarks/comparison/hosted-matter-fcc-quick.jpg) · [Reply](../benchmarks/comparison/hosted-matter-fcc-quick.json) |
| MF29-J | FCC | Thorough | **6/6 PASS** | [Screenshot](../benchmarks/comparison/hosted-matter-fcc-thorough.jpg) · [Reply](../benchmarks/comparison/hosted-matter-fcc-thorough.json) |
| MF29-K | IIT Dhanbad † | Quick | **0/1 FAIL** | [Screenshot](../benchmarks/comparison/hosted-matter-embassy-quick.jpg) · [Reply](../benchmarks/comparison/hosted-matter-embassy-quick.json) |
| MF29-L | IIT Dhanbad † | Thorough | **0/1 FAIL** | [Screenshot](../benchmarks/comparison/hosted-matter-embassy-thorough.jpg) · [Reply](../benchmarks/comparison/hosted-matter-embassy-thorough.json) |

† Both modes returned the same value for each disputed field. See [label review](#label-review) before interpreting a FAIL. The FCC answers include four calendar dates and two correct `REVIEW` values for absent times. The legacy `answer_ist` property stores those strings without timezone conversion.

### Ministry and BARC detail

| Field · IST | Reviewed key | Quick | Thorough |
|---|---|---|---|
| MHI submission | 10 Nov 2026 16:00 | 11 Nov 2026 16:00 | 10 Nov 2026 16:00 |
| MHI opening | 11 Nov 2026 16:30 | 10 Nov 2026 16:30 | 11 Nov 2026 16:30 |
| MHI internal check | 3 Nov 2026 16:00 | 4 Nov 2026 16:00 | 3 Nov 2026 16:00 |
| BARC online bid | 23 Feb 2026 16:00 | 23 Feb 2026 16:00 | 23 Feb 2026 16:00 |
| BARC physical deposit | 27 Feb 2026 14:00 | 27 Feb 2026 14:00 | 27 Feb 2026 14:00 |
| BARC cover opening | 27 Feb 2026 15:00 | 27 Feb 2026 15:00 | 27 Feb 2026 15:00 |

Quick exchanged the two Ministry dates. The internal check follows submission by rule, so the three field mismatches are dependent. On BARC both modes agreed with the [frozen key](../benchmarks/hosted-suite/keys.json). All six are known development cases with one reply per mode per case. They cannot establish typical performance, identify the role of strikethrough or demonstrate task persistence.

**Capture method.** Chrome initially blocked the local chooser before any message was sent. After permission was enabled, the operator checked the draft, mode and attachment chips before each send. The local SHA-256 values matched the [issuer manifest](../benchmarks/hosted-suite/cases.json). Provider-side file bytes, retrieval, memory and tool use were unverified. The timestamps record send clicks in UTC. Screenshots show the completed chat cropped to exclude unrelated history. The visible text retains curly quotes and line breaks. Only curly delimiters were normalized for grading. This tests values, not strict JSON syntax. No outside user or downstream task observation is counted.

**Replay.** Run `python3 scripts/score_hosted.py` from the project or extracted replay kit. The 12 lines beginning with `matter_` report these replies. For a new run follow the [comparison plan](HOSTED-COMPARISON-PLAN.md). New responses can differ.

### Label review

We checked these pages after scoring. These are operator observations, pending independent review. We left the [hosted key](../benchmarks/hosted-suite/keys.json), grades and original replies unchanged.

**West Bengal · question cutoff.** [Page 1, row 2](https://tetsd.wb.gov.in/tetsd/uploads/1540814564.pdf#page=1) gives 30 September 2018 by 2 pm. The merged revised column says “No Change”. Both modes returned `2018-09-30 14:00`, which agrees with the [separate tender audit](../benchmarks/tender-audit/wb/key.csv). The hosted key expects `REVIEW` despite the available original. Treat this as a reference conflict.

![West Bengal schedule showing the original query cutoff and the unchanged merged revision](../assets/readme/wb-cutoff.png)

**IIT Dhanbad · submission clock.** [The corrigendum](https://indianembassy-moscow.gov.in/pdf/ESE-INS-078-22-23_corrigendumsd.pdf#page=1) strikes out 30 January, prints 14 February and leaves 1 pm visible. Both modes read this as `2023-02-14 13:00`. The conservative key calls for `REVIEW`. Carrying the unstruck clock forward is plausible, so an independent reviewer should resolve this interpretation before using the case to compare systems.

![IIT submission row showing the struck January date, February replacement and unstruck clock](../assets/readme/iit-clock.png)

For a future key revision, collect independent labels without exposing the answers, document the decision and version the new key separately. Preserve these original scores.

## Observed hosted result

The earlier December 23 observations below use the same Ministry tender. The attachment data contains **five graded answers across three chats**. Original-only passed 3/3, and four answers after the amendment scored 0/3. The four same-prompt URL runs each scored 3/3. These answer-only observations do not establish a cross-tool PDF ranking or reveal Workbench's internal cause. [Matched follow-up protocol](HOSTED-COMPARISON-PLAN.md)

### Fresh run with actual PDF attachments

The owner manually uploaded the public Ministry original and addendum. Both filenames appeared as PDF attachment chips on the first submitted message in a fresh Workbench Quick chat. [The exact prompt and transcribed answer rows](../benchmarks/comparison/hosted-attachments-mhi.json) are public. The UI showed document review and four source markers. We did not independently hash the bytes held by Workbench or inspect its internal extraction.

| Deadline | Reviewed value · IST | Hosted answer · IST |
|---|---|---|
| Bid submission | 2026-11-10 16:00 | 2026-11-11 16:00 |
| Technical opening | 2026-11-11 16:30 | 2026-11-10 16:30 |
| Internal check | 2026-11-03 16:00 | 2026-11-04 16:00 |

**0/3 correct.** The answer assigned the opening date to submission and the submission date to opening. The internal check correctly applied its seven-day rule to the wrong date. Page 1 of the issuer addendum visually confirms 10 November in row 5 and 11 November in row 6. This is a reproducible answer mismatch against the frozen key. The exact mechanism is unknown. The URL diagnostic used a different prompt wrapper and one run per condition, so these observations do not isolate the effect of attachment versus URL retrieval.

### Sequential attachment run

In a separate fresh Quick chat, the owner first attached only `notice.pdf`. After Irys answered, the owner attached only `addendum.pdf` in the same chat, adding it alongside the earlier source. The same prompt was sent at every stage. For the final turn we repeated the question with the existing chat context and added no new file. The UI listed two sources for each post-amendment answer. [Transcribed results](../benchmarks/comparison/hosted-sequence-mhi.json)

| Stage | Bid submission · IST | Technical opening · IST | Internal check · IST | Answer grade |
|---|---|---|---|---|
| Original attachment | 2026-10-13 16:00 | 2026-10-14 16:30 | 2026-10-06 16:00 | 3/3 · PASS |
| Addendum attached to the same chat | 2026-11-11 16:00 | REVIEW | 2026-11-04 16:00 | 0/3 · FAIL |
| Identical question repeated in the same chat | 2026-11-11 16:00 | REVIEW | 2026-11-04 16:00 | 0/3 · FAIL |

The addendum explicitly moves submission to 10 November and technical opening to 11 November in rows 5 and 6 of page 1. The hosted answer attributed the opening date to the bid and said the opening replacement was absent or unclear. The seven-day calculation was consistent with the incorrect bid date. The same failed values persisted on the repeated question. The terms of this test distinguish a same-chat append and repeated question from document replacement, file redelivery, or a fresh session. No independent task export was captured. The observed symptoms do not identify an internal retrieval, parsing, or reasoning cause.

### Fresh suite-prompt attachment run

The [newer fresh Quick attempt](../benchmarks/comparison/hosted-same-prompt-quick.json) scored 0/3. The operator observed both attachment chips, and the local bytes were not independently verified before upload. The raw reply uses curly quotes and IST suffixes. The normalized answer still used the opening date for submission, requested review on opening and moved the internal check one day late. The subsequent Thorough attempt failed before sending and yielded no grade.

### Matched fresh issuer-URL runs

| Tool and displayed mode | Answer grade |
| --- | --- |
| [Irys Workbench Thorough](../benchmarks/comparison/hosted-url-irys-thorough.json) | 3/3 |
| [ChatGPT 6.2 Sol Medium](../benchmarks/comparison/hosted-url-chatgpt.json) | 3/3 |
| [Claude Sonnet 5.6 Medium](../benchmarks/comparison/hosted-url-claude.json) | 3/3 |
| [Gemini · Neon at send, Helium High at completion](../benchmarks/comparison/hosted-url-gemini.json) | 3/3 |

Each fresh chat received the same suite question and the same two issuer URLs. The operator transcribed the visible replies. Provider-served bytes were not verified. The Gemini row documents the observed change in displayed mode, so its score cannot be assigned to one fixed model. These conditions differ from the Quick attachment runs.

### Public-URL diagnostic

The earlier public-URL diagnostic used no attachments. It supplied the [original notice](https://www.heavyindustries.gov.in/sites/default/files/2026-07/nit.pdf) and [addendum](https://www.heavyindustries.gov.in/sites/default/files/2026-10/addendum_1_extension_of_bid_submission_date.pdf) as links. Workbench showed web research activity. The recorded prompt asked for the current bid and technical opening times, an internal check seven days before the bid, source pages and REVIEW when unclear. The prompt requested no task changes or account connections. The answer key stayed outside Irys.

| Hosted Quick condition | Bid due · IST | Technical opening · IST | Internal check · IST | Answer grade |
|---|---|---|---|---|
| Fresh chat, both issuer URLs | 2026-11-10 16:00 | 2026-11-11 16:30 | 2026-11-03 16:00 | 3/3 |
| Separate chat, original URL only | 2026-10-13 16:00 | 2026-10-14 16:30 | 2026-10-06 16:00 | 3/3 |
| Same chat, both issuer URLs | 2026-11-10 16:00 | 2026-11-11 16:30 | 2026-11-03 16:00 | 3/3 |
| Same chat, identical request with both URLs | 2026-11-10 16:00 | 2026-11-11 16:30 | 2026-11-03 16:00 | 3/3 |

All four answers passed the value checks against the [existing key](../benchmarks/public/mhi/key.csv). The fresh answer linked both issuer PDFs. Subsequent answers referred to the relevant pages in prose. The staged prompts shared one chat and may reuse previous answers. Source URLs were presented, but Workbench's fetched bytes were unverified. The in-place document replacement, persistent memory and independent task-export conditions have no results. These runs used one known development case. MF-02 still requires an outside operator and independently labelled unseen case.

## Run sheet

1. After sign-in, use a disposable workspace and private test matters with notifications and production integrations disconnected. Start with the public Ministry case from the [methods guide](COMPARISON.md#2-a-real-amendment-persisted-across-processes). Treat it as a development control. For MF-02, obtain a separately labelled unseen pair from a participant and freeze the key privately before running.
2. In a fresh matter, attach both documents together. Use one recorded Workbench mode and ask for current values, cited pages and explicit review for unresolved fields. Supply stable task labels and any applicable team rule. Keep the reviewed key, repository and prior answers out of the prompt.
3. In a separate matter, attach only the original. Save the answer and read the destination independently. Add the amendment to that same matter after the first run finishes, record the available revision operation, and ask the unchanged question. If the interface supports only an additional attachment, call this a same-matter append. Only an observed replace operation qualifies as in-place replacement.
4. Replay the same amendment. Compare stable IDs, active times and counts from an independent destination export. Use a supported sandbox export with a saved observation time and revision. Without that export, report answer accuracy and citations only. Do not turn an answer, generated table or progress checklist into a task snapshot.
5. Record whether capture reached access, ingestion, answer, state or grading for each condition. Preserve the exact input revisions and modes. Apply [strict grading](EVALUATION.md) with all denominators and unsupported conditions. Source citations can be checked against the PDF without inferring how retrieval worked.

The organizer invites comparisons for the event. Keep publication within the event's permissions and obtain separate consent for third-party evidence. Hosted Workbench and local Blackboard are distinct systems. The [Workbench guide](https://www.irys.ai/docs/workbench) describes its connected tools. Export and replacement capabilities for the trial workspace still need to be observed.
