# MarkFlip · Did the deadline survive the PDF parser?

Research and recommendation for IRYS Prove & Build, Challenge 02 · 22 December 2026 · Proposed change of direction

[Measurements and reproduction](EVIDENCE.md) · [System design](ARCHITECTURE.md) · [Build tickets and launch gates](BUILD_PLAN.md) · [Current release](../../NEXT.md)

## The decision

**Build a local PDF review page for Chrome that turns one lost document mark into a repeatable test of the text an AI pipeline actually receives.** Start with a crossed-out bid deadline. Give the developer a small test they can keep in their repository and run on every parser change. Use the browser to win the first minute and the CLI to earn the second visit.

This is what happened when I extracted the bid deadline from a [real Ministry of Heavy Industries amendment](https://www.heavyindustries.gov.in/sites/default/files/2026-10/addendum_1_extension_of_bid_submission_date.pdf#page=1). The first column below recreates the marks in Markdown. The second shows the two lines of the actual pdfplumber date cell.

| Human sees | Plain table output | Would a search for the new date pass? |
|---|---|---|
| **10-11-2026**<br>~~13-10-2026~~ | `10-11-2026`<br>`13-10-2026` | Yes, while the obsolete date still looks active. |

If a developer indexes that text, both dates enter search as ordinary values. A document-wide check that every page has text also passes. The ambiguity is still there. After a parser upgrade the developer needs to know whether that ambiguity came back.

MarkFlip should show the source row next to the exact extracted text. The reviewer confirms what the marks mean once. On the next build MarkFlip checks whether the obsolete value has reappeared as active text, the current date has disappeared, or the evidence has become ambiguous. A failure points to the exact page, row and observed text. Engineers can try a different parser or preserve the deletion in their conversion and rerun the same test.

**The product promise** is “Show me what my AI lost, then keep this mistake out of the next release.” The first measurable success is an outside engineer catching or ruling out a failure on their own output and keeping the test.

## Honest assessment of the current app

The [existing application](../DEMO.md) has a useful downstream check. An assistant can say all three dates correctly while one stored task remains stale. It has a working Python SDK, CLI, CI, browser viewer and offline file. Those are legitimate engineering assets.

The current first-time user has to prepare the reviewed key, assistant answer, task export and case metadata before seeing value. Both published examples use authored answers and task snapshots. [Zero independent task captures](../../NEXT.md) means the current demo shows that the checker can score an example. It leaves buyer demand, live failure frequency and adoption unanswered. I would not lead a competitive entry with that demo alone.

The new entry point moves the first useful result earlier. A developer needs only a PDF to inspect a named local extraction, then their pipeline output to test their own system. No external task account is involved. Preserve the existing evaluator as a later check on actions. A parser failure, wrong answer and stale task remain three separate observations.

## Why this direction fits IRYS

The [official Challenge 02 brief](https://hack2skill.com/event/irys_hackathon/?trk=organization_guest_main-feed-card-text) allows independent projects and suggests Stateful Swarms. It asks for product sense, engineering and distribution. Treat all three as release requirements. Public registration information alone does not settle the submission cutoff. Follow the [owner checklist](../SUBMISSION.md) and verify the signed-in rules before filing.

| What judges can challenge | What to show live | What would weaken the entry |
|---|---|---|
| Who needs this? | A developer’s actual amendment workflow, last manual check, time and why a simple search failed. One public document the judge can inspect. | A market-size slide built from the value of all tenders. |
| What did you discover? | One page with two surviving dates, one populated page that vanishes, and a controlled pair that loses the only distinguishing mark. | Treating every missing mark as a wrong model answer. |
| What did you build? | Drop a fresh file, inspect evidence, freeze a field, run the same test against two real pipeline outputs, show a negative control. | A hardcoded detector for known pages or a manually written passing output presented as a fix. |
| Why here? | Reproduce the PDF path from the recommended repository, publish a tiny upstream-compatible regression case and show the alternative output. | Claiming to have benchmarked the hosted IRYS product. |
| Will anyone use it? | An unaided outside run on a different document, an exported test and a repeat after a real change. Show the denominator and any negative feedback. | Stars or impressions presented as retained developers. |

The [recommended repository’s PDF reader](https://github.com/dl1683/irys-stateful-swarms/blob/df4904836f9132288ecc110192798d59ab00f943/src/ingestion/pdf.py#L8-L25) is an unusually good fit. A local reproduction of its extraction steps returned all eight dates three times on one public amendment and only whitespace on the key page of another. [Inspect the exact measurements and limitations](EVIDENCE.md). That is already a credible reason for a regression case. It does not establish a wrong answer by a named assistant.

## Who might adopt it

**First user** — the engineer who changes a document loader, OCR provider, Markdown cleaner or chunking step for a bid, regulatory or compliance assistant. Their immediate decision is whether to merge a change. The reviewer is the analyst who understands what the document says. The potential buyer is the engineering lead responsible for reliability.

**First workflow** — Indian public tender amendments. Public evidence, clear document references and dates that can be checked by a human give us a short demonstration. Avoid becoming responsible for tender discovery, legal interpretation or scheduling. After repeat use, test redlined policy clauses and checked form options with different reviewer groups. Do not generalize the Indian date format.

There are public signs of pain. A developer asked [LiteParse to retain regulatory revision markings](https://github.com/run-llama/liteparse/issues/337). An [Azure Document Intelligence user asked about struck words](https://learn.microsoft.com/en-us/answers/questions/2224459/how-to-identify-strikethrough-word-in-a-pdf-using). These are problem reports. They establish neither demand for our interface nor willingness to pay.

The [January 2026 CPPP newsletter](https://gepnic.gov.in/admin/WriteReadData/File/1770368127.pdf#page=1) reports roughly 207,000 tenders that month. That is context for document volume only. The fraction with amendments, visual-only changes, automated ingestion and consequential downstream reliance is unknown. Multiplying that total by an invented failure rate would mislead.

**Size the reachable market from the bottom up.** Build a named list of public ingestion projects and tender tooling teams. Deduplicate by organization. Count those with a text path, relevant documents, an active maintainer and a way to run tests. Then track qualified teams → first real test → retained test → repeat run. For a prospective customer, estimate monthly hours as releases × fields manually checked per release × measured minutes per field ÷ 60. Subtract setup, maintenance and review time after adoption. For illustration only, four releases × 30 checks × three minutes is six hours of checking per month. If integration or false alarms cost that much, the value proposition fails.

## What is already on the market

This is a targeted comparison of public product descriptions and open research. We have not run a head-to-head vendor evaluation. Feature coverage changes. A blank in a product page is insufficient grounds to claim exclusivity.

| Category and examples | Existing capability | Implication for MarkFlip |
|---|---|---|
| Tender and bid tools, [Tender247](https://www.tender247.com/blog/ai-tender-automation-government-bidding) and [Continua](https://askcontinua.com/ai-rfp-analysis) | Track amendments and deadlines or reconcile changed requirements with citations. | These teams could consume our developer test. A new general bid assistant would enter an established workflow with little evidence of switching demand. |
| Document comparison, [Adobe Acrobat](https://www.adobe.com/acrobat/features/compare-pdfs.html) and [Draftable](https://api.draftable.com/introduction) | Find differences between two document versions. | Our comparison starts with one source and what survived its conversion. A perfect redline can disappear at the next text transformation. |
| Extraction and visual marks, [Reducto](https://docs.reducto.ai/configs/parse/additional-document-data), [Textract](https://docs.aws.amazon.com/textract/latest/dg/how-it-works-selectables.html) and [pdf-strikethrough-detect](https://github.com/niles-liu/pdf-strikethrough-detect) | Formatting, selection elements or local strike detection for digital pages and scans. | Strike detection already exists. Integrate or benchmark capable extractors. A cleaner later in the pipeline can still remove their markup. |
| Extraction audits, [pdfmux](https://github.com/NameetP/pdfmux) | Verifies other extractors’ outputs, including silently dropped pages. Closest direct alternative. | Empty pages are a useful warning. The harder differentiator is a populated row with all the right words and the wrong meaning. Test this exact case against pdfmux before claiming an advantage. |
| Parser benchmarks, [ParseBench](https://github.com/run-llama/ParseBench) and [RealDoc-Bench](https://github.com/extend-hq/realdoc-bench) | Score parsing quality, formatting or downstream field answers on labelled material. | Offer a new assertion on one team’s own pipeline, runnable without a model judge. A leaderboard alone is weak differentiation. |
| General eval tooling, [Promptfoo](https://www.promptfoo.dev/docs/configuration/expected-outputs/python/) and [LangSmith](https://docs.langchain.com/langsmith/evaluation-types) | Bring custom checks and datasets to evaluations. | A competent engineer can script our check. Win on time from opening the PDF to a trustworthy test, then export to their existing tools. |
| Agent benchmarks and browser utilities, [τ-bench](https://arxiv.org/abs/2406.12045) and [Page2Task](https://chromewebstore.google.com/detail/page2task/ceidkihpjbnbekklighmhcpabpbcjlff) | Evaluate final state or turn dates into tasks. | Neither a task button nor checking final state alone is a new category. Keep our existing read-only task check as an optional downstream diagnostic. |
| Multimodal document inputs, [OpenAI file inputs](https://developers.openai.com/api/docs/guides/file-inputs) | Some model paths receive page images alongside text. | Ask which payload actually reached inference. Exclude text-only claims when the user sends the rendered page too. This could eliminate the need for our check in some workflows. |

**The difficult counterargument.** [Zhao and colleagues](https://arxiv.org/abs/2610.30026) already study lost formatting in document ingestion. Highlight and colour accounted for much of the effect in their policy task. Strikethrough had little aggregate effect there. Our focus is deliberately conditional on documents that assign business meaning to deletion marks. If developers rarely encounter these, keep the field-level testing workflow and change the first field after fresh research. The research idea alone cannot carry the product.

## Options considered

Qualitative product judgment given the current repository and deadline. “Evidence now” means what we can honestly demonstrate with the access already available.

| Direction | First user value | Evidence now | Biggest obstacle | Decision |
|---|---|---|---|---|
| More task replay fixtures | Shows a stale task to an evaluator | Reproducible simulation | The user still prepares every input | Maintain |
| Chrome extension that watches assistants or writes reminders | Convenient in an existing workflow | No observed workflow | Permissions, fragile site integrations, unclear demand and review time | Defer |
| Complete AI tender assistant | Helps a bid team find and manage work | Two example notices | Existing vendors, reliability burden, customer access | Decline for this event |
| New PDF parser or visual diff | Displays lost details | Real input available | Strong incumbents, large format surface | Use existing readers |
| Public blind challenge alone | Makes lost information memorable in seconds | Controlled pairs available | Weak repeat use | Use for discovery |
| **Local visual review → saved field test → CI** | One file explains the problem, a reusable test guards the next change | Two real extractions plus controlled collisions | Must prove that writing and maintaining a test is easier than scripting one | **Primary bet** |

A browser page runs in Chrome without installation. A CLI tests local builds. The SDK comes from the same tested functions after another project imports them. Consider a Manifest V3 [side panel](https://developer.chrome.com/docs/extensions/reference/api/sidePanel) only after several users repeatedly open tenders in the browser and identify downloading as their main obstacle. Package all executable resources locally per [Chrome policy](https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code), use explicit file selection first, and budget for [store review](https://developer.chrome.com/docs/webstore/review-process). Store approval should have no bearing on the demo.

## Where originality could survive competition

1. **Proof the audience can challenge.** Give a visitor two neutral examples and identical text, then reveal the rendered pages. In the fictional controls, each of four string extraction paths collapsed every answer-changing pair. Let them substitute their own output. When their parser preserves the distinction, celebrate that result.
2. **A test tied to the affected field.** A reviewer marks the obsolete and current value directly on the source. The export binds the assertion to the original file and field, with an explicit policy for deletion. It can fail even when the right answer string is present and the document is nonempty.
3. **Diagnostic value across steps.** Run on extractor output and then on the actual text passed to the model. If the first preserves the mark and the second loses it, investigate the transformations between them. If both preserve it and the answer is wrong, investigate elsewhere. Only a separate export can establish a task mismatch.
4. **An accumulating asset.** With permission, publish small original examples, adapters, confirmed failures and clean controls that teams can keep as regression tests. The collection and adoption are potential defensibility. There is no established moat today.

A decisive comparison is to hand a developer the same unseen amendment, pdfmux, a short custom assertion and MarkFlip. Can they find the right field, explain the risk, reproduce it after a change, and avoid a false alarm on an unchanged neighbor faster? Publish the actual result, including a loss.

## Distribution and decision gates

**Start outreach as soon as a public reproduction exists.** The owner can invite maintainers of document loaders, developers of tender tools and document-AI builders. Use relevant channels with permission. Offer a useful reproducer or patch to maintainers. Avoid unsolicited mass posts. Do not publish a private document, testimonial or upstream issue without approval.

| Experiment | Planned sample and measurement | Decision |
|---|---|---|
| Problem interviews | Ask five engineers about the last formatting incident, input to the model, existing test and time spent. Ask for a public example before showing the demo. | Two concrete incidents or recurring manual checks justify a focused first release. Otherwise reassess the field choice. |
| Usability | Ask three people to try an unfamiliar file without coaching. Record failures, elapsed time to correct interpretation, export and a rerun. Alternate whether the manual method or MarkFlip goes first on comparable files. | Aim for two independent successful exports and one rerun on a changed build. If everyone needs help, simplify authoring before adding features. |
| Public distribution | Short captioned clip with the two dates, live page, pinned reproduction, one command and a request for a counterexample. Offer a local-only feedback template. | Count attempts, users importing their own output, tests saved, reruns, contributed cases and accepted changes separately. Record the observation window. |
| Product viability | Ask an adopter to keep the test in their build. Ask who maintains it and what they would remove to use it. | A retained test is a stronger signal than praise. If nobody keeps it, present a useful open-source diagnostic and report limited demand. |

These targets have yet to be tested. Use consented observation or volunteered receipts, with no document telemetry. Report “unknown” when unobserved. A free local CLI and open fixtures are the distribution strategy. Consider a paid shared regression history only if teams ask for collaboration and can share redacted data.

**The ideal demo lets a judge supply a file.** They spot a dangerous ambiguity, download a test, see it catch a real conversion, then watch the same test pass after an independent fix. If the fix or outside trial is missing, narrow the claim to the measured result. No plan guarantees a prize.
