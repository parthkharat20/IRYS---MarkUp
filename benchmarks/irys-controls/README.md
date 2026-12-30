# What happened when we removed the cancelled dates?

On 30 December we sent the Ministry deadline question eight times in Irys Workbench. Each reply came from a new private Matter on one account. Each mode received the same original notice and each of four versions of the addendum. We kept the exact [Ministry prompt](../../docs/HOSTED-PROMPTS.md#mhi-amended), filenames and attachment order. We checked file hashes before uploading. The screenshots show the files, reply and selected mode. Select any score to inspect the run.

| Addendum | Quick | Thorough |
|---|---|---|
| Issuer PDF | [0/3 FAIL](quick-issuer.jpg) | [3/3 PASS](thorough-issuer.jpg) |
| Re-export, page unchanged | [0/3 FAIL](quick-reexport.jpg) | [3/3 PASS](thorough-reexport.jpg) |
| Two strike lines removed, old dates left in place | [0/3 FAIL](quick-without-lines.jpg) | [3/3 PASS](thorough-without-lines.jpg) |
| Two old dates and their strike lines removed | [3/3 PASS](quick-without-old.jpg) | [3/3 PASS](thorough-without-old.jpg) |

Quick returned **11 November** for submission in the first three conditions and **10 November** after both old date strings were removed. Quick marked technical opening as `REVIEW` on the issuer and re-exported pages. After the strike-only edit it returned the cancelled October opening date. Thorough returned the same correct values in all four conditions.

The [PDF editing experiment](../lab/README.md#which-marks-affected-the-pdf-reader) documents the re-export and verifies where pixels and text changed. The strike-only edit changed the opening answer in this run but did not correct bid submission. The combined edit changed the result. With one reply per setting and version, the result shows a difference on this case and leaves the service's internal cause open.

[Verbatim answers, timestamps and file hashes](runs.json) use the same frozen key as the [matched PDF comparison](../matched-pdf/README.md). The shared grader records presentation normalization for curly quotes and explicit IST suffixes. These tests observed answers. The PDF derivatives are experimental files, and provider-side bytes were unverified. Full screenshots stay local. The published crops omit unrelated workspace UI.
