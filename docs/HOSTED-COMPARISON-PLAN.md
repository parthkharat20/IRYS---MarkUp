# Matched hosted comparison · owner run sheet

**[Open the answer-free prompt sheet and private capture template](HOSTED-PROMPTS.md)**

The earlier 23 December evidence covers one hosted tender. Fractions count matching fields in each reply. Quick has one original answer at 3/3 and four post-amendment answers at 0/3, across three attachment chats. The separate suite URL condition has four 3/3 responses. The older Quick URL diagnostic used different prompts. Keep all three sets of evidence intact. [Recorded results](HOSTED-IRYS.md)

## Matched PDF study

The [completed ChatGPT, Claude and Gemini baseline runs](../benchmarks/matched-pdf/README.md) cover all six cases with matched Irys captures. The table below records the state of the original Irys study before those baselines ran.

Twelve fresh Matter runs completed in Chrome on 29 December. Rajasthan was blocked before upload by an issuer timeout. West Bengal and IIT scores are [disputed](HOSTED-IRYS.md#label-review). [Inspect the screenshots and exact answers](HOSTED-IRYS.md#matched-pdf-runs). Each scored cell is one private Matter. Historical chats and URL trials are separate.

| Case ID and input order | Fields | Quick in a new Matter | Thorough in a new Matter | ChatGPT fresh | Claude fresh |
|---|---:|---|---|---|---|
| `mhi-amended` · notice then addendum together | 3 | FAIL 0/3 | PASS 3/3 | NOT RUN | NOT RUN |
| `barc` · Corrigendum 3 | 3 | PASS 3/3 | PASS 3/3 | NOT RUN | NOT RUN |
| `mhi-original` · notice only | 3 | NOT RUN | NOT RUN | NOT RUN | NOT RUN |
| `bmc` · Corrigendum II | 4 | PASS 4/4 | PASS 4/4 | NOT RUN | NOT RUN |
| `wb` · proposal revision | 4 | FAIL 3/4 † | FAIL 3/4 † | NOT RUN | NOT RUN |
| `rajasthan` · roads scan, page 4 | 2 | BLOCKED | BLOCKED | NOT RUN | NOT RUN |
| `fcc` · original then extension together | 6 | PASS 6/6 | PASS 6/6 | NOT RUN | NOT RUN |
| `embassy` · IIT Dhanbad corrigendum | 1 | FAIL 0/1 † | FAIL 0/1 † | NOT RUN | NOT RUN |
| MHI controlled pair A · unchanged content re-export | 3 | FAIL 0/3 | PASS 3/3 | NOT RUN | NOT RUN |
| MHI controlled pair B · struck values removed | 3 | PASS 3/3 | PASS 3/3 | NOT RUN | NOT RUN |

† Frozen score under label review.

### Run in this order

1. Set the attempt and cost limit before starting. Try Rajasthan only with a hash-matched PDF. Use new sessions for original-only and the MHI controls. Use ChatGPT and Claude for the same files and prompts. Gemini is optional and needs its own column. If repeating, preselect the number of fresh starts and retain every attempt.
2. Use [the manifest](../benchmarks/hosted-suite/cases.json) in listed source order. Download once, check each local digest in [the grader](https://parthkharat20.github.io/IRYS---MarkUp/#hosted), and reuse the same neutral filenames, files and order. Keep mismatched revisions out. Send **Copy exact prompt** from **Grade your own assistant run** unchanged. **Show exact prompt** under the recorded replay is a different historical question requesting citations. Keep keys, previous responses and expected review counts out of provider inputs.
3. Create a separate empty private Matter for each Irys cell and repeat. Verify the visible Matter context, mode and attached sources before sending. Wait for ingestion. If the mode or Matter cannot be confirmed, mark the context UNVERIFIED and keep it out of the matched comparison. A standalone Workbench chat gets a separate log. Use clean contexts on other tools. Disable memory, web search, notifications and production integrations where possible and record unavoidable differences. Never substitute links for attachments.
4. Save the exact prompt, response, screenshots showing mode and files, start and end modes, time in UTC, local file hashes and any warnings privately. Use one copy of the [run log](../benchmarks/hosted-suite/run-log.template.json) plus a note for Matter context, filename order, prompt digest, control arm and mode changes. The provider’s internal copy remains UNVERIFIED. Use a fresh attempt ID after any block. Keep the full reply unchanged.
5. Grade each valid reply under the selected ID. Record `PASS k/n` or `FAIL k/n`, field findings, review count, formatting changes and private log ID. Use `NOT RUN` until attempted, `BLOCKED` for an access or ingestion failure and `INVALID` for an ungradeable reply. Keep those outcomes visible and separate from graded replies. Report attempted, blocked, invalid, graded and all-pass counts by case, mode, delivery and arm. Never convert a missing reply to zero correct fields.
6. To test the original failure pattern, start another Matter per mode. Send only the original, then append the addendum, then ask again without an upload. Use the same suite prompt at each turn. Grade the first with `mhi-original`, the next two with `mhi-amended`. Log all turns under one session. Keep fresh, append, repeated question, redelivery and replacement separate. An answer-only attempt has no task observation.

| Additional sequence | Original | Append | Repeat question |
|---|---|---|---|
| Quick in a new Matter | NOT RUN | NOT RUN | NOT RUN |
| Thorough in a new Matter | NOT RUN | NOT RUN | NOT RUN |

### Control for the struck values

The [local extraction experiment](../benchmarks/lab/README.md) now includes unchanged re-export, strike-only removal and complete removal of obsolete dates. The [hosted controls](../benchmarks/irys-controls/README.md) then ran all four versions in fresh Quick and Thorough Matters. The local reader results remain separate.

Use private working copies. Preserve the issuer files and their hashes. Use the unchanged original notice in both arms. From the same addendum, export A with all content intact and B with only the cancelled date tokens and their strike marks removed in rows 5 and 6. Use the same export settings. Preserve the replacement dates, positions, clocks, neighbouring rows and page geometry. Verify both the rendered differences and extracted text. Covering old values with white boxes can leave extractable text. If other content changes, log the confound and stop the controlled comparison.

Label both derivatives as experimental in the private log. Record their own hashes, editing method and reviewed differences. Use neutral filenames in separate sessions. Do not label derivatives as hash-verified issuer files. Alternate A/B order across repeats. Use the unchanged `mhi-amended` prompt and key for both arms. Compare the issuer baseline to A for re-export effects, then A to B within the same mode. If a reviewer cannot confirm a clean edit, mark the comparison UNVERIFIED. Count changed, unchanged and worse answers. A change supports sensitivity to removing the obsolete text and marks together. It cannot identify a hidden parsing step or isolate the strike alone. An unchanged answer is worth reporting too.

## Optional follow-up

If access permits, add a separate Gemini attachment column. For a URL comparison use the same suite prompt followed by the identical ordered issuer URLs across tools. Never pool these results with the PDF cells. Log a switch in displayed mode separately. Even matching URLs cannot verify bytes retrieved by providers.

For an independent holdout, use the [holdout kit](../benchmarks/holdout/README.md) with a new document pair and a second reviewer. The eight public cases are development cases. A repeated attempt does not increase the number of distinct cases.

## Capture and consent

Verify account availability before starting. Use public sources in a disposable workspace. Keep raw screenshots and transcripts private until authorized. A recruitment invitation or view never counts as a completed trial. Use the [pilot guide](PILOT.md) for consented receipts and the [capture protocol](EVALUATION.md) for a separately observed task export.
