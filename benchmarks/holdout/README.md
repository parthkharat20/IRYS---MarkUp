# Independent holdout

Select five to ten public PDFs the development team has not used. A second person reviews the original pages and fills the private key. Assign neutral case IDs. Use a known benign control and a mix of clear and ambiguous examples. A row with insufficient evidence is REVIEW.

Copy the [blank key](key.template.csv) and [capture form](../hosted-suite/run-log.template.json) to a private local folder. Make a separate operator packet containing only public source PDFs and questions. Keep reviewed values, labels and this development repository out of the operator packet. Use neutral filenames that preserve neither the answer nor the expected difficulty.

Run `python3 scripts/freeze_holdout.py .local/holdout/key.csv .local/holdout/frozen.json` before running assistants. Keep both outputs with the labeler. The tool validates completed rows and records the key hash and UTC freeze time. It does not certify that a reviewer is independent. Verify the key hash again when scoring. No independent holdout results are currently recorded.
