# Evaluation material

## Recorded evidence

- [Irys PDF controls](irys-controls/README.md) compare Quick and Thorough across the issuer page, a re-export and two targeted edits.
- [Hosted suite](hosted-suite/README.md) contains public source hashes, prompts and frozen keys. The [Workbench study](../docs/HOSTED-IRYS.md) links screenshots and answers under `comparison/`.
- [Local experiments](lab/README.md) show actual Todoman exports, native task revisions and controlled changes to a Ministry PDF. Use `make replay` in the repository root to check the saved deadlines.
- [Browser tests](../docs/TEST-EVIDENCE.md) cover public issuer documents. The [trial ledger](trials/ledger.json) counts external receipts separately.

## Task consistency

[ESIC](public/esic/case.json) and [MHI](public/mhi/case.json) are historical cases based on [public sources](SOURCES.md). The assistant responses and task exports in these directories are deliberately authored controls. They are not measurements of a service.

| Case | Question | Expected sample result |
|---|---|---|
| ESIC | Can the system change one date without moving adjacent tasks? | Three correct answers, one stale active task. |
| MHI | Do explicit changes reach a dependent task? | All three answers and tasks correct. |

Each directory contains the reviewed key, metadata, simulated answers, simulated register and a two-step prompt for a separate experiment. The prompt asks for a **simulated** register. A genuine independent trial requires a separate export. Follow [the full protocol](../docs/EVALUATION.md).

## Visual changes

[30 pairs](visual/pairs.csv) use 42 original fictional one-page PDFs. There are 12 answer changes, 12 cosmetic controls and six ambiguous cases. Some pairs share an original. Treat `id` and `test` jointly as the comparison ID. Paths are relative to `visual/`. Each side has its own expected answer. Both answers must match. In this separate experiment `REVIEW` is correct for an ambiguous page.

The documents use drawn ticks, strikes and dividers. The earlier local demonstration compared text extraction with rendered differences. It did not measure any hosted model, general PDF accuracy or error prevalence. These files support future reader experiments. They are outside the primary deadline evaluator's input contract.

[Checksums](visual/SHA256SUMS) record the exact bytes of this visual set. The repository check verifies them. Intentionally changed material needs updated labels, a documented reason and independently reviewed checksums. Preserve prior published versions.

## Add a case

1. Assign a neutral ID. Keep a stable identifier for each distinct task. Obtain permission before reusing externally provided examples.
2. Record source date, issuing body, link, exact page or clause, interpretation and any explicit team rule. Label inferred values. Have another reviewer check the key.
3. Mirror a public case's metadata and CSV shapes. Keep the question and operator instructions separate from the answer key and observed output.
4. Record observations under an ignored local run directory. Commit only approved, redacted materials with accurate origin labels. Keep an unseen test set away from developers tuning prompts.
5. Run `python3 scripts/check_foundation.py`. For a new built-in case, add its source ID and acceptance example to the relevant checks and documentation.
