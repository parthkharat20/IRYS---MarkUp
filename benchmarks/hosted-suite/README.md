# Hosted answer evaluation

Eight development cases cover nine issuer PDFs across procurement and US rulemaking. The recorded Ministry Workbench runs are documented separately. A case in this pack is a runnable protocol, and its presence conveys no provider result.

1. Choose a case in the [browser grader](https://parthkharat20.github.io/IRYS---MarkUp/#hosted). Download the named issuer PDFs and verify each SHA-256 against [the manifest](cases.json). Keep [the keys](keys.json) out of assistant inputs.
2. In a fresh private session, provide the same case prompt and exact source bytes. For attachment versus URL, use an identical prompt that says to use the provided sources. Vary only the delivery method. Keep model and mode fixed across a comparison. Repeat the Ministry condition in three independent fresh chats if access permits.
3. Save verbatim answers and normalize values to the requested JSON format without correcting them. Use the [run log template](run-log.template.json) for the provider, mode, UTC timestamp, source hashes and delivery condition. Keep screenshots or transcripts private unless approved for sharing. Record tokens or cost only when observable. If an operation is unavailable, log it as unsupported.
4. Paste or load the reply in the grader. It reports any presentation-only changes it applies, including a single code fence, curly JSON delimiters and an explicit IST suffix on IST timestamps. Every field must match. A correct REVIEW is a pass for a field marked ambiguous. Grades report answer evidence only. Use an independent destination export for any claim about task state.
5. Report the denominator per condition, including how many runs were attempted, graded or blocked. Record fresh, same-chat append, repeat question, file redelivery and confirmed replacement as distinct conditions.

## Local run and public scoreboard

Use **Copy exact prompt** to keep wording stable across providers and delivery modes. Choose **Verify PDF locally** to check a downloaded file against the pinned SHA-256. The tool reads bytes only in the tab. Within a case, **Compare two runs** pins the first grade while you test a second reply. Grade normalized raw JSON without repairing values. Put the complete original screenshot and verbatim reply in your private run folder.

The [scoreboard](scoreboard.json) labels 12 fresh Matter replies across six cases as **Browser capture**, with screenshots and locally verified input hashes. It records the earlier Ministry Workbench attachment runs and four same-prompt URL runs as **Owner-transcribed** and the two local document-agent runs as **Verified artifact**. Local entries grade only submission and opening from the mixed-matter rendered-page experiment. Hosted entries grade one to six fields. West Bengal and IIT have [disputed labels](../../docs/HOSTED-IRYS.md#label-review). Rajasthan was blocked before upload. Local and hosted inputs and prompts differ. Missing case, tool and delivery combinations display **Not yet run**. The separate historical URL diagnostic used different prompting, so it stays in the [hosted report](../../docs/HOSTED-IRYS.md). The [external ledger](../../docs/TRIALS.md) counts consented outside reports separately.

Compile the project with `npm --prefix apps/web run probe:compile`. Then run `node scripts/grade-hosted.mjs mhi-amended answer.json` from the repo root. Exit 0 means all fields matched, 1 means a mismatch and 2 means invalid input.

The existing [blind visual challenge](https://parthkharat20.github.io/IRYS---MarkUp/#challenge) supplies a separate fictional benign-edit control. Independent document labelling and a real downstream export remain part of [MF-02](../../docs/ROADMAP.md).

For a quick check with no PDF or account, extract the [public replay ZIP](https://parthkharat20.github.io/IRYS---MarkUp/markflip-replay.zip) and run `python3 MarkFlip/scripts/score_hosted.py` from its parent folder. This grades 12 fresh Matter answers, five earlier attachment answers and the four matched URL answers. It makes no provider calls. [Matched follow-up plan](../../docs/HOSTED-COMPARISON-PLAN.md)
