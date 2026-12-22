# IRYS Prove & Build · Challenge 02

**Primary track** — Build & Contribute. The supplied Hack2skill dashboard shows a deadline of **1 January 2027, 11:59 PM IST**. Target 31 December. Verify the [event page](https://hack2skill.com/event/irys_hackathon/) and the signed-in dashboard before filing in case of changes. This file is a planning aid, not a submitted entry.

**Current lead demo** — the [live tender audit](https://markflip.suregiraffe512.chatgpt.site/#tender-audit), [90-second judge walkthrough and reproduction guide](TENDER-AUDIT.md), and [PDF inspector results](PROBE-RESULTS.md). The tender notice and parser output come from issuer PDFs. The task snapshots are explicitly simulated.

## Evidence for the three equally weighted criteria

| Criterion | What to prepare |
|---|---|
| Product sense | A bid coordinator needs to reconcile each amendment with the working tracker. BARC's notice changes the online bid, physical deposit and opening independently. |
| Engineering quality | A pinned PDF replay extracts three correct BARC dates. The simulator’s first CSV still contains a stale deposit and its corrected CSV passes. West Bengal's merged cell requires review, and an over-limit PDF is rejected explicitly. |
| Go-to-market | The no-setup demo and CSV-based pilot fit after an existing tender alert. The intended first customer is a contractor or bid consultancy using a spreadsheet or tracker. External feedback and repeat use are open validation goals. |

IRYS use and the suggested repositories are optional in the supplied instructions. If using the seven-day trial, have the cases and capture process ready first. Do not claim an IRYS integration or benchmark unless it actually ran. Do not assume dual submission is permitted. For Challenge 01, separately verify the research, public post and `#ProveItWithIRYS` requirements.

## Walkthrough plan · 150 seconds

Use the [runnable walkthrough](DEMO.md) for the current browser app. The before/after demonstration uses two explicitly simulated snapshots from the same case revision.

- **0–20** — Show the ESIC amendment and ask which one of the three tasks must change.
- **20–50** — Show the answer and independent register side by side. If simulated, keep the label visible and say so aloud.
- **50–90** — Run the checker, point to the outdated task and show the two unchanged tasks.
- **90–120** — Compare the original and corrected simulated snapshots, then rerun the input files in the local app. Mention duplicate-delivery behaviour only after a trial checks it.
- **120–150** — Show an independently reproduced result if available, one limitation and where to try the release.

## Before publication

- [ ] The owner has approved publication, project name, licence and attribution. No private records, tool transcripts, credentials or unauthorised testimonials are present.
- [ ] README reflects real features and installation from a fresh clone. Public repository or pull request contains a licence and reproducible instructions.
- [ ] Walkthrough shows the product running live in three minutes or less. Public video on YouTube or LinkedIn. Repository, social post, video and any deployment open while signed out.
- [ ] One- or two-sentence pitch states what was built, who uses it and why. Distinguish working features from future work.
- [ ] All numeric claims trace to run records. No staged failures are attributed to a vendor.
- [ ] Record the release tag, exact commit, links, submitted time and confirmation privately. No automatic publication or submission.

**Submission pitch**

When a tender amendment lands, the bid coordinator needs to know whether each working deadline changed. MarkFlip compares the reviewed issuer notice, the extracted dates and a separate tracker export. The judge demo shows a correct extraction paired with a stale physical-deposit task, then verifies the corrected snapshot.

**Project title** — MarkFlip · Tender amendment audit

**Project description** — MarkFlip gives bid teams a read-only check between receiving a tender amendment and updating their tracker. It compares issuer-backed deadlines with extracted dates and an exported register, flags unresolved fields, and saves an audit report. On three new real issuer PDFs, 10 of 11 extracted fields agreed with the visual review and one needed human review. In the BARC replay, all three extracted values were correct, but the simulated register still listed the previous physical bid security deadline. The corrected snapshot passed. A fourth real PDF hit the current 20-page limit. The live demo takes about 90 seconds and the source-pinned replay is open source.

[Live judge demo](https://markflip.suregiraffe512.chatgpt.site/#tender-audit) · [Public source code](https://github.com/parthkharat20/IRYS---MarkUp) · [Reproduction and pilot guide](TENDER-AUDIT.md)
