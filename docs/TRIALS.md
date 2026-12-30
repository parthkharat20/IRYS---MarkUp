# External trial ledger

The [public ledger](../benchmarks/trials/ledger.json) has **zero verified external runs** as of the 29 December check. It counts completed, consented receipts from real outside testers after maintainer review. It does not count site visits, developer runs, demonstrations, distinct people or social views. A reviewed report remains **Community self-reported** unless separately corroborated. The counter measures admitted reports and does not certify reproduction of a vendor result.

## Five-person pilot

The [GitHub volunteer thread](https://github.com/parthkharat20/IRYS---MarkUp/issues/1) is a recruitment issue, excluded from the ledger. The [public invitation](https://x.com/ParthK70372/status/2137931285675040855) asks people to choose their own public notice. The [task export request](https://x.com/ParthK70372/status/2137931414607909095) is separate. An invitation, a volunteer offer and a completed check are three different events.

For the five-person target, review distinct outside contributors with a consented **field** receipt who confirm they chose their own public PDF. The optional statement in the GitHub draft is a self-report. The fallback case ID alone proves nothing about the document. Check repeats privately and count each person once. A REVIEW verdict can be a completed check. A blocker without a grade cannot. Exact copies of MarkFlip’s fictional PDF fixtures are flagged as simulated in the inspector, even under another filename.

For an independent export, verify the destination, time, revision and independent read-back under the [capture protocol](EVALUATION.md). A state receipt alone cannot establish those facts. Keep the original export private and obtain separate publication permission for a summary.

## Share a result

Run a case on the public website, inspect a public PDF, or check your own sandbox Blackboard export. After the local grade, select **Share anonymized result**, review the receipt and opt in. Copy it, save the JSON, or open the pre-filled issue. Only submitting the GitHub draft publishes a report. The receipt uses fixed categories and counts. It carries no PDF, filename, document hash, raw answer, task ID, source link or credentials. A simulated sample is labelled **Simulated** and is excluded from the ledger.

GitHub shows the account that submits a public issue. Keep full screenshots and verbatim answers private unless you have permission to share them. [Public test workflow](PILOT.md)

## Admit a report

1. Confirm the issue came from an outside tester and the workflow was completed. Check that the tester consented, the receipt matches the report, and the issue does not duplicate an earlier run. A repeat should have its own issue and run number.
2. Save the issue export locally and run the validation command. The flag records the maintainer's review. The script cannot verify a submitter's identity or whether they actually performed a run. It rejects duplicate issue IDs, missing consent, simulated trials, unknown fields, invalid counts and non-project URLs.
3. Review the ledger diff, commit it and let Pages publish. Counts are compiled from the committed ledger when the site builds.

```sh
gh issue view 42 --repo parthkharat20/IRYS---MarkUp --json number,body,url > /tmp/markflip-issue-42.json
python3 scripts/ingest_trial.py /tmp/markflip-issue-42.json --confirmed-external
git diff -- benchmarks/trials/ledger.json
```

An issue may include prose before or after its single fenced JSON receipt. LF and CRLF are accepted. Keep repeat attempts in distinct issues with their own run numbers. The ledger deduplicates by issue number. A reviewer confirms distinct people and repeat attempts from their reports.

The script retains only the issue number, provenance and the exact consented receipt. Issue text, usernames and contact details stay out of the ledger. Keep raw evidence and tester identities outside the repository.
