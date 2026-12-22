# MarkFlip hackathon demo

MarkFlip checks whether an assistant's updated answer agrees with the task a team actually has scheduled after a document changes. It uses a reviewed key, a separate answer export and a separate register export to produce a repeatable release check.

## Walkthrough · under three minutes

| Time | Show | Say |
|---|---|---|
| 0:00–0:25 | Start the local workspace with `make app` or open the prebuilt offline viewer. Select **ESIC · Amendment**. | A historical ESIC correction moved the physical deposit from 7 January to 6 January 2026 at 17:00 IST. These answer and register inputs are simulated. |
| 0:25–0:55 | Point to **3/3 Answers correct** and **2/3 Answers and tasks correct**. Open **Physical deposit**. | The assistant gave the new date, but the active snapshot still has the old date. Stable IDs preserve the bid opening and online bid even where dates coincide. |
| 0:55–1:25 | Select **Compare corrected snapshot**. Show 2/3 → 3/3, then open **ESIC · Corrected snapshot**. | This is a replay against a separately supplied corrected simulated snapshot. The answers and reviewed key stayed fixed. The deposit is the only active time that changed. |
| 1:25–1:55 | In the local app, choose **Run replay** and select the four files from `benchmarks/public/esic`. Choose simulated origin. Click **Evaluate files**, then **Export JSON**. | The browser and CLI use the same evaluator. The report records the result and source references, and can be reviewed offline. |
| 1:55–2:20 | Show the repository quick start and its runnable tests. | The public controls establish the check's behavior. A consented workflow and separate destination export are still needed to make a claim about a real assistant. |

## Try it

Run the [application quick start](../README.md), or download the single HTML viewer from the browser CI artifact. For a real comparison, follow the [capture protocol](EVALUATION.md) and keep the key out of workflow inputs. Report the two denominators separately and keep the artefacts for any published claim.

The [submission checklist](SUBMISSION.md) covers external feedback, video publication and the signed-in entry.
