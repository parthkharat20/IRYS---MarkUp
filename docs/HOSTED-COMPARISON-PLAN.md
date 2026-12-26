# Matched hosted comparison · owner run sheet

The existing evidence covers one hosted tender. Quick has one original answer at 3/3 and four post-amendment answers at 0/3, across three attachment chats. The separate suite URL condition has four 3/3 responses. The older Quick URL diagnostic used different prompts. Keep all three sets of evidence intact. [Recorded results](HOSTED-IRYS.md)

## Priority capture

| Priority | Cases and conditions | What the result can support |
|---|---|---|
| 1 | Fresh MHI amended, both verified issuer PDFs attached. Run Irys Quick, Irys Thorough if available, ChatGPT, Claude and Gemini. | Same-source, same-prompt cross-tool comparison. One attempt per available mode is a spot check. |
| 2 | Fresh BARC Corrigendum 3 in Irys Quick and Thorough if available, then West Bengal if time permits. Attach each verified PDF and use the case’s exact prompt. | A second hosted tender and, in West Bengal, a missing or merged field where the key expects REVIEW. Both are development cases. |
| 3 | Fresh MHI in each available mode, using the same issuer URLs across providers. Repeat the attachment and URL conditions in separate fresh chats, ideally three attempts per condition. | Comparable answers within each delivery method. A delivery comparison within one stable mode still depends on what was actually served to that provider. |
| 4 | Original-only, then same-chat addendum, then repeat question in the same mode. Log a true replace or file redelivery separately if the UI supports it. | An update sequence on one chat. Any downstream-state claim requires a separately read destination export. |

Every proposed new condition is **not yet run**. Six additional public development cases are prepared in the [hosted suite](../benchmarks/hosted-suite/README.md). For an independent holdout use a new pair and another reviewer. [Holdout kit](../benchmarks/holdout/README.md)

## Keep the comparison matched

1. Open [MarkFlip’s hosted grader](https://parthkharat20.github.io/IRYS---MarkUp/#hosted). Download the issuer PDFs and verify each local file using the grader’s SHA-256 check. Use those same files for every attachment run. If an issuer file changed, stop and record the changed revision before scoring.
2. Use **Copy exact prompt** and a new private chat with memory or integrations disabled where available. Send the question unchanged for attachments. For the URL condition add only the same ordered issuer URLs under a source list. Record whether the provider allowed the intended delivery and mode. Keep the key and prior replies out of the chat.
3. Capture each attempt privately using the [run log](../benchmarks/hosted-suite/run-log.template.json). Record displayed mode at send and completion. A switch goes in a separate condition. Distinguish locally verified source bytes from unobserved provider-served bytes. Save the whole reply and one screenshot of the attachment chips or links, mode and reply. Mark unsupported, blocked or missing captures explicitly.
4. Paste the reply in the grader, retain the raw response separately, record the grade and any formatting changes. Publish denominators for each mode, source delivery and case. Report successes, failures and blocked attempts. Keep owner-transcribed grades and results corroborated by independently reviewable artifacts distinct.

## Owner-only closeout

- Check the exact trial expiry in Irys now. The seven-day period started 23 December, so prioritize Irys uploads before about 30 December. The exact cutoff depends on the account.
- Use your signed-in provider accounts for real uploads and captures. Keep raw screenshots, transcripts and identifiers private. Approve any publication of new evidence separately.
- Ask five outside testers to try their own public PDFs. Use the [pilot](PILOT.md) for consented receipts and request one independent sandbox export using the [capture protocol](EVALUATION.md). An invitation, a demo play or a developer run does not count.
- Review X and YouTube personally, and use Discord only with moderator approval. The native X video remains pending. Use the [final 92-second walkthrough](https://youtu.be/PGDrySKGW6E) as the canonical video. LinkedIn is outside this plan.
- After approving deployment, open the repository, hosted app, both PDF tests, replay ZIP and YouTube in a signed-out window. Confirm the exact submission or edit cutoff and whether edits are allowed in the signed-in Hack2skill dashboard before touching the filed entry. The public page lists 1 January 2027 for registration. Treat 11:59 PM IST as your planning cutoff pending dashboard confirmation. [Event page](https://hack2skill.com/event/irys_hackathon)
