# IRYS Prove & Build · Challenge 02

**Primary track** — Build & Contribute. The supplied Hack2skill dashboard shows a deadline of **1 January 2027, 11:59 PM IST**. Target 31 December. Verify the [event page](https://hack2skill.com/event/irys_hackathon/) and the signed-in dashboard before filing in case of changes. This file is a planning aid, not a submitted entry.

**Current lead demo** — the [live tender audit](https://markflip.suregiraffe512.chatgpt.site/#tender-audit), [90-second judge walkthrough and reproduction guide](TENDER-AUDIT.md), and [PDF inspector results](PROBE-RESULTS.md). The tender notice and parser output come from issuer PDFs. The task snapshots are explicitly simulated.

## Evidence for the three equally weighted criteria

| Criterion | What to prepare |
|---|---|
| Product sense | One developer's actual workflow, the cost of a manual check, a specific gap and a clear first user. Explain why comparing documents alone cannot prove what remains stored. |
| Engineering quality | A clean local install, one command, reproducible fail and pass examples, an independent export, tests and a documented limitation. |
| Go-to-market | A public explanation, a repeatable challenge others can try, external attempts and consented feedback. Count completed runs, repeat use and contributed cases separately from views. |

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
