# A two-minute MarkFlip walkthrough

**Pitch** — MarkFlip helps document AI developers catch deadlines that lose their deletion marks during PDF conversion. Review a field once, then rerun the test every time the pipeline changes.

Open the [live inspector](https://markflip.suregiraffe512.chatgpt.site/#inspector) and have the two [public document controls](PROBE-RESULTS.md) ready. Use the built-in sample for a no-setup demo. For the developer walkthrough below, run a fresh local comparison before recording. Use only approved public material. Keep the fictional badges in frame.

| Time | Show and say |
|---|---|
| 0–15 s | Open the blind challenge. Ask which number remains in force. Reveal the three fictional pages. Different answers can produce the same text. |
| 15–40 s | Open the public Ministry amendment. Point to the legend and the bid row. The crossed date and its replacement are both ordinary text in the preview. Searching for the correct date would pass. |
| 40–65 s | Use **Load test** and the reviewed bid assertion. Show the two source crops. Save it. Explain that the parser saw the PDF and a neutral row selector. |
| 65–95 s | Import the freshly captured plain and marked observations. Point to the same test failing and passing. Run the local reproduction command and show the unchanged release field as a control. |
| 95–110 s | Open the highways notice, page four. Show why a scan goes to review. State that two known public documents cannot measure general reliability. |
| 110–120 s | Show the GitHub quick start. Invite a developer to try a public document with their own pipeline and report a counterexample. |

If the issuer is unavailable, demonstrate the fully local fictional sample and explicitly identify the recorded captures. Skip any unavailable live steps. Record the exact release and publish only with authorization.

## Upstream reproducer draft

The [recommended open-source reader](https://github.com/dl1683/irys-stateful-swarms/blob/df4904836f9132288ecc110192798d59ab00f943/src/ingestion/pdf.py#L8-L25) appends table cells to page text. The [original test PDF](../benchmarks/field/amendment.pdf) has an obsolete date crossed out and a separate unchanged row. Run `node examples/field/reproduce.mjs` after setup to compare two local representations. The [scan control](../benchmarks/field/scan.pdf) has page content with no usable text layer.

A useful maintainer question is whether page-level empty-text diagnostics and optional deletion markup would be welcome while keeping the current return shape. Verify the actual upstream checkout and downstream behavior before proposing a patch. This draft has not been sent.
