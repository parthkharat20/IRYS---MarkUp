# PDF inspector · measured results

22 December 2026 · [Public inspector](https://markflip.suregiraffe512.chatgpt.site/#inspector) · [Reproduction guide](PROBE.md)

## Public deployment check

An unauthenticated HTTPS request returned 200. All five Playwright tests passed in fresh Chromium contexts against the deployed URL with no local web server. The suite covered sample fail/pass and CLI parity, keyboard authoring and download/reload, the 375-pixel challenge layout, uncertain manual selection and the two public notices below.

The public-site run generated fresh table captures locally from the verified Ministry PDF and imported all six observations into the live app. All six downloaded results contained the digest of the exact observation supplied. Both revised fields failed on plain text and passed on marked text. The fixed field passed both ways. The Rajasthan PDF rendered on page four and required review. During the document checks the browser allowed only same-origin static asset reads after initial page load. It observed no unexpected HTTP requests. No issuer PDFs or raw captures were included in the deployment.

## Public PDFs

I used two previously inspected issuer documents. The assertions were authored from the public pages and frozen for the comparison. The conversion subprocess received the source and a neutral page, row, column and field ID. It received no expected dates. Both modes ran separately. I used the same assertion bytes for both outputs, with `--ci` and the Node API agreeing.

| Document and reference | Plain table extraction | With vector deletion marks | Meaning |
|---|---|---|---|
| [MHI addendum 1](https://www.heavyindustries.gov.in/sites/default/files/2026-10/addendum_1_extension_of_bid_submission_date.pdf#page=1) p. 1 row 5, [bid due](../benchmarks/field/mhi-bid.json) | 10-11-2026 and 13-10-2026 · FAIL (1) | 10-11-2026 and `~~13-10-2026~~` · PASS (0) | The obsolete date was still unmarked in plain text. |
| Same p. 1 row 6, [opening](../benchmarks/field/mhi-opening.json) | 11-11-2026 and 14-10-2026 · FAIL (1) | 11-11-2026 and `~~14-10-2026~~` · PASS (0) | The revised date survived in both modes. |
| Same p. 1 row 1, [RFP release](../benchmarks/field/mhi-fixed.json) | 15-07-2026 · PASS (0) | 15-07-2026 · PASS (0) | This unchanged control stayed intact. |
| [Rajasthan State Highways Authority](https://diprfile.rajasthan.gov.in/nitRelease/4979/2026/131-Corrigendum.pdf#page=4) p. 4 | No text layer | No automatic decision | The populated image remained visible in Chromium. The reader returned no text and the inspector requested review. |

Of three scored fields on a single MHI notice, both revised fields changed from fail to pass. The fixed field passed twice. The second document contributed one page-level review and zero scored fields. The browser identified eight date overlays and two potential strikes on MHI. PDF.js 6.5.438 and the pdfplumber 0.11.9 adapter operate independently.

These are known development documents. The geometry heuristic was informed by inspecting the first one. No blind accuracy, user adoption, model accuracy or savings estimate is supported. The hosted test verifies MarkFlip's workflow. No third-party assistant was evaluated. An independently labelled holdout, external workflow owner and real task export remain outstanding.

## Reproduce

Install the locked [inspector and field dependencies](PROBE.md). Save the two linked public files in an ignored private folder under the neutral local names `addendum.pdf` and `rsha.pdf`. The comparison stops on an unfamiliar revision. [Source digests and earlier reader measurements](strategy/EVIDENCE.md) are available separately. No issuer files are committed.

```sh
node examples/field/reproduce.mjs .local/public
MARKFLIP_LIVE_URL="https://markflip.suregiraffe512.chatgpt.site/" \
  MARKFLIP_PUBLIC_PDFS="$PWD/.local/public" npm --prefix apps/web run probe:live
```

The first command compares the CLI and SDK. The second starts a separate fresh capture and uses a signed-out browser against the live URL. Use only the trusted MarkFlip origin. Omit `MARKFLIP_PUBLIC_PDFS` to run just the four sample workflows. Standard CI runs locally against the original fictional notice and scan after dependency installation. It checks the plain and marked captures against the shipped sample, tests exact CLI and browser parity, and verifies that a manual pass cannot satisfy the CI gate.

## Trial log for the next release

Use one private record per attempt. Record anonymized operator, consent, build and exact source revision, field ID, label reviewer, previous exposure, stage, settings, whether the field could be mapped, before and after result, baseline method, elapsed review time, repeat use and publication permission. Keep incomplete, unsupported and negative outcomes in the count.

No external participants or provider accounts were used here. Follow the [prospective evaluation plan](strategy/BUILD_PLAN.md) for new labels. The [independent task protocol](EVALUATION.md) remains a separate experiment.
