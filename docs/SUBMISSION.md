# IRYS Prove & Build · Challenge 02

[Blind test](https://markflip.suregiraffe512.chatgpt.site/#challenge) · [Evidence](https://markflip.suregiraffe512.chatgpt.site/#evidence) · [Video](https://markflip.suregiraffe512.chatgpt.site/walkthrough.mp4) · [Two-page empirical brief](MarkFlip-evidence.pdf) · [Source](https://github.com/parthkharat20/IRYS---MarkUp) · [Reproduction guide](COMPARISON.md)

## Submission pitch

**MarkFlip checks whether a document agent retired the old deadline.** A bid coordinator reviews the amendment once. An engineer can then catch lost strike marks, grade the answer and check saved memory separately before a workflow change reaches the team.

On a real Ministry amendment the plain table output retained both cancelled dates without their strike marks. Both AI readers still answered correctly. In the local Irys Blackboard trial, the agent replaced three entries and avoided duplicates on replay. A deliberately faulty client reused the same answers and left six active entries, then nine. MarkFlip caught both conflicts. Try the blind test, download the recorded traces or check your own board locally.

## Where we stand

The [event](https://hack2skill.com/event/irys_hackathon/) and supplied judging screenshots identify three criteria. Their numeric weights are unconfirmed. The [Irys research methodology](https://www.irys.ai/research) informs our strict scoring. Its benchmark results do not apply to this project.

| Criterion | Evidence today | Remaining risk |
|---|---|---|
| Product sense | A release check for teams turning bid amendments into tasks. One reviewed value, one agent answer and every active entry can be inspected together. | No observed customer workflow or willingness to pay. Count eligible revisions per team and time per check before sizing the opportunity. |
| Engineering | Eight model sessions across two models. Both passed the five-step Indian tender and US filing sequence. The browser and CLI check separate exports, including repeat deliveries. The scripted client failed twice. | A small, author-labelled set. Hosted revision replacement, production task actions, automatic OCR and cost savings remain untested. |
| Distribution | Public GitHub repository, direct trial and case links in the app, no-login demo, captioned recording and one-command replay. | Zero confirmed outside runs, independently reproduced regressions or repeat users. This is the biggest competitive gap. |

**Defensible difference.** Existing tools already detect strike marks, alert on tenders or measure extraction coverage. The useful check is whether a specific obsolete value survives conversion or still competes with its replacement in memory, even when the final answer looks right. See the [market review](strategy/PRODUCT_BET.md) and [pdfmux comparison](COMPARISON.md). Avoid a novelty claim about PDF parsing alone.

## Judge walkthrough

1. In the first 15 seconds, choose **Can’t tell**. Three fictional pages have identical text. Moving a strike changes the answer. A cosmetic edit leaves it unchanged.
2. Open **Evidence**. Compare Original and Amendment. The November bid and the separate team review moved together. Switch to **Scripted append control**. Three answers are still correct but six entries remain active.
3. Choose **Repeat**. Compare nine active entries with three under **Recorded agent**. Save the trace. Explain that this checks memory on a local open-source package. A calendar write would need an independent task export.
4. Show the older India notice arriving after the US extension. Both models kept four active entries. Switch models and save the delivery trace.
5. Show the public PDF checks. The Ministry text answer passed despite lost marks. The scan had zero text. Run `make blackboard` from the clone or follow the [method](COMPARISON.md). The [BARC example](TENDER-AUDIT.md) is a separate simulated register.

## Distribution test

Invite a bid-automation engineer and a coordinator to use a public revision without coaching. Measure attempts, completions, elapsed time, disputed fields, confirmed regressions and repeat use after a change. Ask which manual check this replaced. Retain outcomes only with consent through the [trial form](https://github.com/parthkharat20/IRYS---MarkUp/issues/new?template=trial.md). Identify repeated reports from the same participant and distinguish demo plays from attempts with outside files. Share no private traces. Use the [independent protocol](EVALUATION.md) before counting an external task run.

**[Published X recruitment post](https://x.com/ParthK70372/status/2135591495097098302)**

The post opens with “3 correct answers. 6 active deadlines.” It identifies the deliberate fault in the local replay and invites readers to try the three-minute pilot. A post view does not count as a trial.

**Hack2skill community invitation draft**

The Hack2skill Discord server requires membership screening and staff permission for self-promotion. Ask where an event pilot invitation is allowed before posting.

I’m testing MarkFlip with bid coordinators and people building document-to-task workflows. The three-minute exercise uses a real tender amendment and a simulated register. If you have a public amendment of your own, the same guide shows how to check it and share an outcome. I’d like to know what you completed, what needed review, and where you got stuck. Please keep private documents and task details out of the feedback. [Try the pilot](PILOT.md) #ProveItWithIRYS

## Before filing

- Keep Challenge 02 as the primary build entry. The supplied dashboard indicated 1 January 2027 at 11:59 PM IST. Confirm the signed-in deadline and deliverables before filing.
- The MIT-licensed repository, method and issues returned HTTP 200 signed out. The [standalone replay](https://markflip.suregiraffe512.chatgpt.site/markflip-replay.zip) allows signed-out evaluation independently of GitHub. Verify the required video platform. The site-hosted MP4 has not been posted to YouTube or LinkedIn.
- [Hosted Workbench](HOSTED-IRYS.md#observed-hosted-result) got all values right in the public-URL diagnostic. The fresh attached-PDF run scored 0/3. In the separate sequential chat, the original passed 3/3 and the amendment and identical repeat question each scored 0/3. These runs cannot diagnose the cause. File redelivery, in-place replacement and independent task export remain unverified. Developer runs do not count toward external adoption.
- The X pilot invitation is public. Formal submission remains open. Record the entry URL, commit and confirmation privately once filed.
- Challenge 01 would require a separate check of its empirical report, size and public-post requirements. No dual entry is assumed.
