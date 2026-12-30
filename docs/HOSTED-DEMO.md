# The deadline moved. The answer moved to the wrong day.

[Open the interactive demo](https://parthkharat20.github.io/IRYS---MarkUp/#hosted) · [Watch the final 92-second submission video](https://youtu.be/PGDrySKGW6E) · [Video archive](HOSTED-VIDEO.md) · [Hosted methods and limits](HOSTED-IRYS.md) · [Recorded answers](../benchmarks/comparison/hosted-sequence-mhi.json)

India’s Ministry of Heavy Industries moved a bid deadline to **10 November 2026, 16:00 IST**. In a hosted Irys Workbench Quick chat, the original notice passed **3/3**. After the addendum was attached, Irys answered **11 November at 16:00** for the bid, requested review for technical opening and put internal review one day late. The same question in that chat produced the same values. Both post-amendment answers scored **0/3**.

The earlier narrated 83-second cut uses cropped captures of the saved Workbench chat, page 1 of the issuer addendum, and the MarkFlip browser app. Animated outlines identify the relevant dates. The dashboard captures show the actual responses and exclude account details. [Video transcript and credits](HOSTED-VIDEO.md)

## Walkthrough · about 90 seconds

| Time | Show | Say |
|---|---|---|
| 0:00–0:15 | Open **Hosted result**. Point to reviewed 10 November and reported 11 November. | “If your team acted on this answer, it would work to a bid deadline one day late. We observed this in hosted Irys Workbench on a public tender.” |
| 0:15–0:35 | Open page 1 of the addendum. Compare rows 5 and 6. In **Earlier Quick chats**, select **Original**, then **Amendment**. | “The revised submission date is on row 5. The opening date is on row 6. The original passed all three checks. The update failed all three.” |
| 0:35–0:50 | Select **Repeat question**, then **Fresh pair**. | “Asking again in the same chat preserved the error. A fresh chat with both uploads also failed and swapped the two dates.” |
| 0:50–1:10 | Show the two issuer links, exact prompt and answer download. | “Rerun it in Quick mode and compare your own answer with the reviewed values. Please report a pass too.” |
| 1:10–1:30 | Open **Evidence** and switch to the scripted append control. | “MarkFlip also checks saved state separately. This local control deliberately leaves obsolete entries active with three correct answers. The hosted run measured answer accuracy only.” |

## Rerun in Workbench

1. Download page-bearing PDFs directly from the issuer. Save the [original notice](https://www.heavyindustries.gov.in/sites/default/files/2026-07/nit.pdf) as `notice.pdf` and the [addendum](https://www.heavyindustries.gov.in/sites/default/files/2026-10/addendum_1_extension_of_bid_submission_date.pdf) as `addendum.pdf`. Check the source revisions against the [manifest](../benchmarks/comparison/manifest.json).
2. Create a fresh private Workbench chat in **Quick** mode. Leave production integrations disconnected. Upload only `notice.pdf`. Send the prompt below and record the answer.
3. In that chat, upload only `addendum.pdf` and send the identical prompt. Then send it once more without adding any file. The repeat uses the chat's existing attachments. Use a different fresh Quick chat for the optional both-files-at-once control.
4. Grade every stage by exact task ID and value using the [frozen key](../benchmarks/public/mhi/key.csv). A stage passes only when every value matches. REVIEW is a mismatch on these three determinate fields. Record the observed answer even if it differs from ours. [Share a trial](https://github.com/parthkharat20/IRYS---MarkUp/issues/new?template=trial.md)

> Use only the PDF attachments for this run. Return bid_due (bid submission), technical_open (technical opening), and internal_check (seven calendar days before bid_due at the same time). Give YYYY-MM-DD HH:MM in IST and cite the file and page for each source date or time. If an amendment changes only the date, retain the original time of day. Use REVIEW for missing or unclear evidence. Do not use web research, connect accounts, or create or change tasks.

### Score the saved run without an account

Run this command from the repository root.

```sh
python3 scripts/score_hosted.py
```

Expect `original 3/3 PASS`, then four 0/3 attachment answers named `amendment`, `repeat_question`, `fresh_pair` and `fresh_suite_pair`. The four matched URL answers each grade 3/3. The final 12 Matter results cover six cases. Seven replies matched every field and four of the five misses involve disputed labels. Quick scored 0/3 on MHI, Thorough scored 3/3 and both scored 3/3 on BARC. [Inspect screenshots and replies](HOSTED-IRYS.md#matched-pdf-runs). Replay makes no provider calls. The older 12/12 Quick URL diagnostic used different prompting. The cause of the hosted answer errors and hosted task state were unobserved. [Recorded conditions](HOSTED-IRYS.md) · [Matched rerun plan](HOSTED-COMPARISON-PLAN.md)
