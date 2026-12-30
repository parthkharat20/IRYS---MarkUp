# MarkFlip · IRYS Prove & Build · Challenge 02

[Replay the bid deadline](https://parthkharat20.github.io/IRYS---MarkUp/#hosted) · [Watch the 92-second walkthrough](https://youtu.be/PGDrySKGW6E) · [Inspect the original replies](HOSTED-IRYS.md) · [Download the offline replay](https://parthkharat20.github.io/IRYS---MarkUp/markflip-replay.zip)

## Submission pitch

The bid was due on 10 November. Irys Quick said 11 November. Both dates were in the amendment. The second one was when the Ministry would open the bids.

That’s why I built MarkFlip. If I’m the person putting a deadline in the team calendar, I want to see the row that changed, the answer we relied on and the date that actually got saved. MarkFlip checks each of those separately. If I can’t get a task export, the last question stays open.

## What happened when I checked again

In the [original chat](HOSTED-IRYS.md#observed-hosted-result), Quick got all three dates right before the amendment. After the new PDF arrived, the submission date was a day late. Asking again gave the same answer. In that earlier experiment, four replies after the amendment across three attachment chats each missed all three fields. One of those fields was an internal reminder calculated from the submission date, so the errors were related.

I wanted to know whether the same thing happened in Thorough. On 29 December I ran both modes in separate private Matters with identical files and prompts for each case. On the Ministry pair, [Quick swapped the dates](../benchmarks/comparison/hosted-matter-mhi-amended-quick.jpg) and [Thorough got all three fields right](../benchmarks/comparison/hosted-matter-mhi-amended-thorough.jpg). Both modes matched every field on BARC, Mumbai and the FCC notices.

**The most useful surprise was a problem with my own test.** In West Bengal’s table, the revised column says “No Change”. Both modes kept the original cutoff. My hosted key expected `REVIEW`. The IIT notice also leaves room for disagreement about whether the clock carries forward. I kept the [source rows and original grades](HOSTED-IRYS.md#label-review) together so another reviewer can check my call.

Seven of the 12 replies passed every field against the original labels. Four of the five misses involve those two disputed labels. Rajasthan’s issuer timed out before upload. One account and one reply per mode per case tell us what happened on those files. They don’t tell us how often it happens.

## What I checked after submission

I tested the same Ministry files with a local task importer. When I sent the amendment twice, the dates stayed right but every task picked up a new revision. Checking the due time before sending an edit kept all three files unchanged. The [task exports and controlled PDF copies](../benchmarks/lab/README.md) are separate from the Irys replies. They are newer than the video.

## Judge walkthrough

1. Compare the two Ministry replies at the top, then scroll to **Earlier Quick chats** in the [hosted replay](https://parthkharat20.github.io/IRYS---MarkUp/#hosted). Switch from **Original** to **Amendment**, then **Repeat question**. Check rows 5 and 6 on page 1 of the [issuer addendum](https://www.heavyindustries.gov.in/sites/default/files/2026-10/addendum_1_extension_of_bid_submission_date.pdf#page=1).
2. Choose **See all results**. Compare the two Ministry screenshots, then open the FCC replies. Both modes declined to invent missing times. The [earlier URL tests](HOSTED-IRYS.md#matched-fresh-issuer-url-runs) used links. Irys Thorough, ChatGPT, Claude and Gemini all matched three fields there. Gemini’s displayed mode changed mid-run. Those results can’t settle a comparison on uploaded PDFs.
3. Open [Evidence](https://parthkharat20.github.io/IRYS---MarkUp/#evidence). In a separate **scripted local control**, a deliberately faulty client kept adding correct answers to Irys Blackboard. Six entries stayed active, then nine. That demonstrates why the saved list needs its own check. I didn’t observe a hosted task write.

[Step-by-step rerun](HOSTED-DEMO.md) · [Prompt sheet](HOSTED-PROMPTS.md) · [Public PDF screenshots and traces](TEST-EVIDENCE.md) · [Local comparison methods](COMPARISON.md) · [Market assumptions](MARKET-SIZING.md)

## Distribution test

I’m asking five people to choose a public PDF I didn’t pick and check a deadline without coaching. If someone stops halfway through, I want to know which step lost them. I’m also looking for a workflow owner who can export the saved tasks from a disposable workspace. [Try either check](PILOT.md).

The [PDF invitation](https://x.com/ParthK70372/status/2137931285675040855) and [task export request](https://x.com/ParthK70372/status/2137931414607909095) are public. As of the 29 December check, I had **no confirmed outside completions and no independent task export**. The [trial ledger](TRIALS.md) counts reviewed receipts separately from invitations, demo runs and repeat users. I haven’t measured time savings or willingness to pay.

## Submission status and evidence limits

This is the repository brief, updated after the owner confirmed filing Challenge 02. The filed Hack2skill entry is unchanged. The judging categories are product sense, engineering and go-to-market. Numerical weights are unverified. The [Irys research methodology](https://www.irys.ai/research) informed the all-pass rule. MarkFlip’s results come from its own [published artifacts](../benchmarks/hosted-suite/scoreboard.json).

## Owner run sheet

[Matched comparison plan](HOSTED-COMPARISON-PLAN.md) · [Independent capture protocol](EVALUATION.md) · [Prior work and product scope](strategy/PRODUCT_BET.md)
