# Try MarkFlip on your own public PDF

[**Check a public PDF**](https://parthkharat20.github.io/IRYS---MarkUp/#inspector) · [**Join the volunteer thread**](https://github.com/parthkharat20/IRYS---MarkUp/issues/1) · [**Offer a task export**](https://github.com/parthkharat20/IRYS---MarkUp/issues/new?template=task-export.md)

Can you tell whether a date that was crossed out survived extraction? Pick a public notice you found yourself. A tender amendment with the old and new dates in one table works well. Please skip private documents and bundled examples for this pilot.

## Check one deadline

1. In the [inspector](https://parthkharat20.github.io/IRYS---MarkUp/#inspector), choose **Open PDF** to replace the sample. Find a row with two numeric dates in day-month-year order. Check the printed notice first. If you can’t tell which date applies, choose **I’m unsure**.
2. Under **Review a deadline**, name the field and select the current and cancelled dates. If either is missing, use **Mark a region**, draw around that date, type it as printed and select **Add date**. Choose **Confirm dates**. Under **Paste a field manually**, paste the corresponding extracted cell from your PDF reader or assistant, exactly as it came out. Choose **Check pasted field**. A time, a full sentence or a scan may need human review. A mismatch is just as useful as a match.
3. Under **Share anonymized result**, opt in only if you want to publish the redacted receipt. If you chose the PDF yourself, tick the optional confirmation. Open the pre-filled GitHub issue, add one sentence about what worked or got in the way, and submit it. For another attempt, set **Run #** and mention the earlier issue.

The app reads the PDF locally. GitHub displays your account alongside your public issue. Do not post files, filenames, raw answers, credentials or task exports. A downloaded receipt stays on your device. If you hit a blocker, [tell us where you stopped](https://github.com/parthkharat20/IRYS---MarkUp/issues/new?template=trial.md). We record blockers separately from [completed trials](TRIALS.md).

## Contribute an independent task read-back

If you own a workflow that writes deadlines to a task tracker or Irys Blackboard, open a [task export offer](https://github.com/parthkharat20/IRYS---MarkUp/issues/new?template=task-export.md) to coordinate a sandbox run. Share the tracker type and supported export format, such as CSV or JSON. You can use a public source pair you choose.

1. Use a disposable workspace with notifications off and ask another reviewer to label and freeze the public original and amendment before the workflow runs. Keep that key out of the workflow inputs.
2. In one empty workspace, run both files together and export the result. In another, capture the workflow’s original reply, then read the actual destination through its export UI, a separate reader or the saved state file. Capture the revision and timestamp. Repeat the read-back after applying the amendment and after delivering it again. A chat response describing what it saved cannot serve as the state observation.
3. Check a local Blackboard export in [Evidence](https://parthkharat20.github.io/IRYS---MarkUp/#evidence) using the reviewed key, answer and actual state as three distinct inputs. For another tracker, map the answer and separate export into the [replay contract](../contracts/README.md) without editing the original capture.
4. Retain the raw evidence privately. Agree on what can be reviewed and published before sharing a redacted summary. A standalone receipt shows that a local check ran. To substantiate an independent export, the reviewer also needs evidence of where the state came from and when it was read. [Capture protocol](EVALUATION.md)

## See a worked example

The [BARC tender demo](https://parthkharat20.github.io/IRYS---MarkUp/#tender-audit) uses a public notice and simulated task snapshots. Compare **Original snapshot** and **Corrected snapshot** to see how the physical-deposit deadline is reconciled. [92-second walkthrough](https://youtu.be/PGDrySKGW6E)
