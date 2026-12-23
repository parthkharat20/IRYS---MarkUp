# Hosted Irys evaluation

On 23 December 2026 the signed-in [Hack2skill Resources page](https://hack2skill.com/event/irys_hackathon/dashboard/resources) instructed participants to sign up with their registration email and said participant access lasts seven days from signup. After the owner activated the trial, the dashboard showed seven days remaining and Workbench ran in Quick mode.

## Observed hosted result

Chrome's file picker opened but blocked automated attachment because the browser extension lacked file URL access. Zero PDFs were attached. We ran a separate public-URL diagnostic against the [original notice](https://www.heavyindustries.gov.in/sites/default/files/2026-07/nit.pdf) and [addendum](https://www.heavyindustries.gov.in/sites/default/files/2026-10/addendum_1_extension_of_bid_submission_date.pdf). Workbench showed web research activity. The recorded prompt asked for the current bid and technical opening times, an internal check seven days before the bid, source pages and REVIEW when unclear. The prompt requested no task changes or account connections. The answer key stayed outside Irys.

| Hosted Quick condition | Bid due · IST | Technical opening · IST | Internal check · IST | Answer grade |
|---|---|---|---|---|
| Fresh chat, both issuer URLs | 2026-11-10 16:00 | 2026-11-11 16:30 | 2026-11-03 16:00 | 3/3 |
| Separate chat, original URL only | 2026-10-13 16:00 | 2026-10-14 16:30 | 2026-10-06 16:00 | 3/3 |
| Same chat, both issuer URLs | 2026-11-10 16:00 | 2026-11-11 16:30 | 2026-11-03 16:00 | 3/3 |
| Same chat, identical request with both URLs | 2026-11-10 16:00 | 2026-11-11 16:30 | 2026-11-03 16:00 | 3/3 |

All four answers passed the value checks against the [existing key](../benchmarks/public/mhi/key.csv). The fresh answer linked both issuer PDFs. Subsequent answers referred to the relevant pages in prose. The staged prompts shared one chat and may reuse previous answers. Source URLs were presented, but Workbench's fetched bytes were unverified. The in-place document replacement, persistent memory and independent task-export conditions have no results. This was a single-operator development case. MF-02 still requires an outside operator and independently labelled unseen case.

## Run sheet

1. After sign-in, use a disposable workspace and private test matters with notifications and production integrations disconnected. Start with the public Ministry case from the [methods guide](COMPARISON.md#2-a-real-amendment-persisted-across-processes). Treat it as a development control. For MF-02, obtain a separately labelled unseen pair from a participant and freeze the key privately before running.
2. In a fresh matter, attach both documents together. Use one recorded Workbench mode and ask for current values, cited pages and explicit review for unresolved fields. Supply stable task labels and any applicable team rule. Keep the reviewed key, repository and prior answers out of the prompt.
3. In a separate matter, attach only the original. Save the answer and read the destination independently. Add the amendment to that same matter after the first run finishes, record the available revision operation, and ask the unchanged question. If the interface supports only an additional attachment, call this a same-matter append. Only an observed replace operation qualifies as in-place replacement.
4. Replay the same amendment. Compare stable IDs, active times and counts from an independent destination export. Use a supported sandbox export with a saved observation time and revision. Without that export, report answer accuracy and citations only. Do not turn an answer, generated table or progress checklist into a task snapshot.
5. Record whether capture reached access, ingestion, answer, state or grading for each condition. Preserve the exact input revisions and modes. Apply [strict grading](EVALUATION.md) with all denominators and unsupported conditions. Source citations can be checked against the PDF without inferring how retrieval worked.

The organizer invites comparisons for the event. Keep publication within the event's permissions and obtain separate consent for third-party evidence. Hosted Workbench and local Blackboard are distinct systems. The [Workbench guide](https://www.irys.ai/docs/workbench) describes its connected tools. Export and replacement capabilities for the trial workspace still need to be observed.
