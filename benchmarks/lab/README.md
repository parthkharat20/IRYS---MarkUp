# What changed when we sent the same amendment twice?

On 30 December 2026 we ran two small experiments using the Ministry of Heavy Industries [notice](https://www.heavyindustries.gov.in/sites/default/files/2026-07/nit.pdf) and [addendum](https://www.heavyindustries.gov.in/sites/default/files/2026-10/addendum_1_extension_of_bid_submission_date.pdf). Both use a known public case. We checked the input bytes against the [source manifest](../hosted-suite/cases.json) before parsing. Neither experiment called a hosted assistant.

## Saved tasks

A [rule-based importer](../../examples/lab/destination.py) reads the two rows, keeps the clocks from the original notice and schedules an internal review seven calendar days before submission. It writes only to a new, disposable Todoman 4.7.0 task list with no sync or reminders. The importer has no answer key. MarkFlip reads the results afterwards.

We tried two ways to update tasks. The first importer sent an edit for every task. The second checked the current due time and skipped identical edits.

| What we observed | [Always edit](always-edit.json) | [Skip unchanged](skip-unchanged.json) |
|---|---:|---:|
| Both PDFs together, new list | 3/3 correct | 3/3 correct |
| Notice alone, another new list | 3/3 correct | 3/3 correct |
| Addendum applied to that list | 3/3 correct | 3/3 correct |
| Same addendum applied again | 3/3 correct | 3/3 correct |
| Task identities replaced on repeat | 0 | 0 |
| Files changed on repeat | **3 of 3** | **0 of 3** |
| Native revision numbers, initial → update → repeat | 1 → 2 → 3 | 1 → 2 → 2 |

**The dates alone would have hidden the repeat writes.** The first importer issued unnecessary edits. Todoman recorded them. There were no duplicate tasks or wrong deadlines in either run. We did not observe a downstream notification or measure a production impact.

Each file contains the importer’s output, the time of observation, a fresh `todo --porcelain list` export and a separate read of each native iCalendar VTODO. The native UID includes a hostname, so the public record uses its SHA-256 digest. The raw files stay private. Compare the same UID within one list across stages. The fresh and sequential lists have different IDs by design.

The [replay](../../examples/lab/replay.py) checks that the two reads agree on the instant, converts UTC to Asia/Kolkata, and joins on stable task names. It rejects a changed UID or an incomplete set. A deadline counts only if the importer and the saved task both match the [reviewed key](../public/mhi/key.csv). The notice-only stage uses the original column. The SDK’s `independent` flag describes a separate storage read. The same maintainer operated both runs. This is neither an external trial nor a read of Irys tasks.

Run from the repository root or inside the extracted [replay kit](https://parthkharat20.github.io/IRYS---MarkUp/markflip-replay.zip) with Python 3.12. This reads the published exports without installing Todoman.

```sh
PYTHONPATH=packages/core/src python3 -m examples.lab.replay
```

## Which marks affected the PDF reader?

These are [24 local checks](pdf.json) on three fields from one addendum, with two extraction settings and four versions of the page. Rows 5 and 6 changed. The release date in row 1 stayed fixed. We kept the same reviewed dates and grading rule throughout. The plain reader returns the text of the selected table cell. The other reader also marks words crossed by thin horizontal lines.

| Input | Plain text, revised rows | With strike detection, revised rows | Fixed row, both readers |
|---|---:|---:|---:|
| Issuer PDF | 0/2 | 2/2 | 2/2 |
| Re-export with no content edit | 0/2 | 2/2 | 2/2 |
| Only the two strike lines removed | 0/2 | 0/2 | 2/2 |
| Old date text and both strikes removed | 2/2 | 2/2 | 2/2 |

**Issuer page 1.** The re-export rendered identically.

![Ministry schedule with the two old dates crossed out](issuer.png)

**Experimental copy with only the lines removed.** Both old dates now look active to the reader. The extracted characters and positions stayed identical.

![Experimental copy retaining both obsolete dates without strikes](without-lines.png)

**Experimental copy with both old dates removed.** Only the replacements remain.

![Experimental copy showing only the replacement dates](without-old.png)

The [experiment](../../examples/lab/pdf.py) edits drawing commands on the pinned revision. It checks page geometry, glyph positions and rendered pixels at 144 dpi. Any difference outside the two old date regions stops the run. The crops above are separate 180 dpi renders. The only change to each private assertion is the source digest for the file being tested. No derivative is distributed as an issuer PDF.

The strike-aware reader lost both revised fields when only the lines disappeared. That explains a local extraction result. The [Irys Quick answer](../comparison/hosted-matter-mhi-amended-quick.json) chose a neighbouring November date, not a cancelled October date. The edited files have **NOT RUN** in Workbench.

## Repeat from the issuer files

Use a full clone, Python 3.12, uv and Node 24. Save the two linked PDFs under `.local/issuer/` as `notice.pdf` and `addendum.pdf`. Use new output directories on every run. The first two calls create disposable local task files. The third creates the experimental PDFs, captures and private test copies.

```sh
uv sync --locked --group lab --group field
npm --prefix apps/web ci
npm --prefix apps/web run probe:compile
.venv/bin/python -m examples.lab.destination .local/issuer .local/edits
.venv/bin/python -m examples.lab.destination .local/issuer .local/guard --skip-unchanged
.venv/bin/python -m examples.lab.pdf .local/issuer .local/pages
.venv/bin/python -m examples.lab.replay .local/edits/destination.json .local/guard/destination.json
```

Compare task counts, relative revisions and changes within each run. Fresh timestamps, UIDs and native file hashes will vary. For the PDF experiment compare cells, verdicts and changed regions with [the original run](pdf.json). Rendering libraries can vary by platform.
